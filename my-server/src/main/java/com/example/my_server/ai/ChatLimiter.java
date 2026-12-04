package com.example.my_server.ai;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

/**
 * 방문자 AI 질문의 하루 한도(서버 메모리, 자정(서울)에 초기화) — 요금이 사용량만큼 나가므로 둔다.
 *  - 전체 한도: 방문자 모두 합쳐 하루 N번(기본 15)
 *  - 1인 한도: 같은 IP에서 하루 M번(기본 3)
 * 관리자는 한도에서 빠지고 세지도 않는다(시험하느라 방문자 몫을 쓰지 않게).
 * 답을 만들지 못한 질문은 release()로 되돌려 한도를 깎지 않는다.
 */
@Component
public class ChatLimiter
{
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    /** 남은 횟수: 전체(오늘), 이 방문자(오늘) */
    public record Remaining(int total, int mine, int limitTotal, int limitPerVisitor) {}

    private final AiSettings settings;
    private final Clock clock;
    private LocalDate day;
    private int total;
    private final Map<String, Integer> perIp = new HashMap<>();

    @Autowired   // 생성자가 둘이라 Spring이 쓸 쪽을 지정한다(시계를 받는 쪽은 테스트용)
    public ChatLimiter(AiSettings settings)
    {
        this(settings, Clock.system(SEOUL));
    }

    ChatLimiter(AiSettings settings, Clock clock)
    {
        this.settings = settings;
        this.clock = clock;
        this.day = LocalDate.now(clock);
    }

    /** 한도 안이면 하나 세고 null, 넘으면 이유. 관리자는 세지 않고 항상 통과. */
    public synchronized String tryAcquire(String ip, boolean admin)
    {
        if (admin) return null;
        rollOver();
        if (total >= settings.dailyLimitTotal())
            return "오늘 방문자 질문 " + settings.dailyLimitTotal() + "회를 모두 썼습니다. 내일(자정) 다시 열립니다.";
        int mine = perIp.getOrDefault(ip, 0);
        if (mine >= settings.dailyLimitPerIp())
            return "질문은 하루 " + settings.dailyLimitPerIp() + "번까지 할 수 있습니다. 내일 다시 이용해 주세요.";
        total++;
        perIp.put(ip, mine + 1);
        return null;
    }

    /** 답을 만들지 못했을 때 센 것을 되돌린다(같은 날일 때만). */
    public synchronized void release(String ip, boolean admin)
    {
        if (admin || !LocalDate.now(clock).equals(day)) return;
        Integer mine = perIp.get(ip);
        if (mine == null || mine == 0) return;
        if (mine == 1) perIp.remove(ip); else perIp.put(ip, mine - 1);
        total = Math.max(0, total - 1);
    }

    public synchronized Remaining remaining(String ip)
    {
        rollOver();
        int limitTotal = settings.dailyLimitTotal();
        int limitPer = settings.dailyLimitPerIp();
        int leftTotal = Math.max(0, limitTotal - total);
        int leftMine = Math.min(leftTotal, Math.max(0, limitPer - perIp.getOrDefault(ip, 0)));
        return new Remaining(leftTotal, leftMine, limitTotal, limitPer);
    }

    public synchronized int usedToday()
    {
        rollOver();
        return total;
    }

    private void rollOver()
    {
        LocalDate today = LocalDate.now(clock);
        if (!today.equals(day)) {
            day = today;
            total = 0;
            perIp.clear();
        }
    }
}
