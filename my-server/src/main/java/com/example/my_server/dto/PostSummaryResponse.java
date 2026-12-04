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
    // 본문의 첫 그림 주소 — 분류 홈 목록의 썸네일로 쓴다(그림이 없으면 null).
    private static final Pattern FIRST_IMAGE = Pattern.compile("!\\[[^\\]]*\\]\\(([^)\\s]+)\\)");

    static String firstImage(String content) {
        if (content == null) return null;
        Matcher m = FIRST_IMAGE.matcher(content);
        return m.find() ? m.group(1) : null;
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
