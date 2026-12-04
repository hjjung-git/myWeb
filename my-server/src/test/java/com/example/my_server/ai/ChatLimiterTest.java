package com.example.my_server.ai;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;

/** 방문자 AI 질문 한도: 전체 15 · 1인 3, 관리자 제외, 실패 시 되돌림, 자정(서울) 초기화 */
class ChatLimiterTest
{
    /** 테스트에서 시간을 옮길 수 있는 시계 */
    static class MovableClock extends Clock
    {
        Instant now;
        MovableClock(Instant now) { this.now = now; }
        @Override public ZoneId getZone() { return ZoneId.of("Asia/Seoul"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    }

    private static AiSettings settings(int total, int perIp)
    {
        AiSettings s = new AiSettings();
        ReflectionTestUtils.setField(s, "dailyLimitTotal", total);
        ReflectionTestUtils.setField(s, "dailyLimitPerIp", perIp);
        return s;
    }

    // 서울 2026-12-03 23:00 (UTC 14:00)
    private final MovableClock clock = new MovableClock(Instant.parse("2026-12-03T14:00:00Z"));
    private final ChatLimiter limiter = new ChatLimiter(settings(15, 3), clock);

    @Test
    void perVisitorLimitIsThree()
    {
        for (int i = 0; i < 3; i++) assertThat(limiter.tryAcquire("1.1.1.1", false)).isNull();
        assertThat(limiter.tryAcquire("1.1.1.1", false)).contains("3번");
        assertThat(limiter.tryAcquire("2.2.2.2", false)).isNull();   // 다른 사람은 따로 센다
        assertThat(limiter.remaining("1.1.1.1").mine()).isZero();
        assertThat(limiter.remaining("2.2.2.2").mine()).isEqualTo(2);
    }

    @Test
    void totalLimitIsFifteen()
    {
        for (int v = 0; v < 5; v++)
            for (int i = 0; i < 3; i++) assertThat(limiter.tryAcquire("10.0.0." + v, false)).isNull();
        assertThat(limiter.usedToday()).isEqualTo(15);
        assertThat(limiter.tryAcquire("10.0.0.99", false)).contains("15회");
        // 전체가 다 쓰였으면 처음 온 사람도 남은 횟수 0
        assertThat(limiter.remaining("10.0.0.99")).isEqualTo(new ChatLimiter.Remaining(0, 0, 15, 3));
    }

    @Test
    void adminIsNotCountedOrLimited()
    {
        for (int i = 0; i < 30; i++) assertThat(limiter.tryAcquire("9.9.9.9", true)).isNull();
        assertThat(limiter.usedToday()).isZero();
        assertThat(limiter.remaining("9.9.9.9").mine()).isEqualTo(3);
    }

    @Test
    void failedAnswerIsGivenBack()
    {
        limiter.tryAcquire("1.1.1.1", false);
        limiter.release("1.1.1.1", false);
        assertThat(limiter.usedToday()).isZero();
        assertThat(limiter.remaining("1.1.1.1").mine()).isEqualTo(3);
        limiter.release("1.1.1.1", false);                           // 더 되돌릴 것이 없으면 그대로
        assertThat(limiter.usedToday()).isZero();
    }

    @Test
    void resetsAtSeoulMidnight()
    {
        for (int i = 0; i < 3; i++) limiter.tryAcquire("1.1.1.1", false);
        clock.now = Instant.parse("2026-12-03T14:59:59Z");           // 서울 23:59:59 — 아직 오늘
        assertThat(limiter.tryAcquire("1.1.1.1", false)).isNotNull();
        clock.now = clock.now.atOffset(ZoneOffset.UTC).plusSeconds(1).toInstant(); // 서울 자정
        assertThat(limiter.tryAcquire("1.1.1.1", false)).isNull();
        assertThat(limiter.remaining("1.1.1.1")).isEqualTo(new ChatLimiter.Remaining(14, 2, 15, 3));
    }

    @Test
    void concurrentVisitorsNeverExceedTotal() throws Exception
    {
        Thread[] ts = new Thread[40];
        int[] ok = new int[1];
        for (int i = 0; i < ts.length; i++) {
            String ip = "172.16.0." + (i % 20);
            ts[i] = new Thread(() -> { if (limiter.tryAcquire(ip, false) == null) synchronized (ok) { ok[0]++; } });
        }
        for (Thread t : ts) t.start();
        for (Thread t : ts) t.join();
        assertThat(ok[0]).isEqualTo(15);
        assertThat(limiter.usedToday()).isEqualTo(15);
    }
}
