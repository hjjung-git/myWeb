package com.example.my_server.dto;

import com.example.my_server.domain.Post;

import java.time.ZonedDateTime;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 게시글 목록용 응답 DTO.
 * 엔티티(Post)를 그대로 직렬화하지 않고 목록에 필요한 필드만 노출한다.
 */
public record PostSummaryResponse(
        Long id,
        String title,
        String username,
        ZonedDateTime lastModifiedAt,
        String category,
        String subcategory,
        String minorCategory,
        String relatedSkills,
        String relatedProjectIds,
        String thumbnail
) {
    // 분류 홈 목록의 썸네일 — 글 맨 위 '한 장 요약' 그림(대체 텍스트에 summary가 든 그림)을 먼저 쓰고,
    // 없으면 본문의 첫 그림, 그림이 없으면 null.
    private static final Pattern IMAGE = Pattern.compile("!\\[([^\\]]*)\\]\\(([^)\\s]+)\\)");

    static String firstImage(String content) {
        if (content == null) return null;
        Matcher m = IMAGE.matcher(content);
        String first = null;
        while (m.find()) {
            if (m.group(1).toLowerCase().contains("summary")) return m.group(2);
            if (first == null) first = m.group(2);
        }
        return first;
    }

    public static PostSummaryResponse from(Post post) {
        return new PostSummaryResponse(
                post.getId(),
                post.getTitle(),
                post.getUsername(),
                post.getLastModifiedAt(),
                post.getCategory(),
                post.getSubcategory(),
                post.getMinorCategory(),
                post.getRelatedSkills(),
                post.getRelatedProjectIds(),
                firstImage(post.getContent())
        );
    }
}
