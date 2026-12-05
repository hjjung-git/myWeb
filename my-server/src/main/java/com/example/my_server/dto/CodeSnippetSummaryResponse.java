package com.example.my_server.dto;

import com.example.my_server.domain.CodeSnippet;
import com.example.my_server.domain.CodeSnippetVariant;

import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Codebase 목록용 — 본문(variants의 content)은 뺀다. languages는 이 글이 가진 언어들. */
public record CodeSnippetSummaryResponse(
        Long id,
        String title,
        List<String> languages,
        String category,
        String description,
        String relatedSkills,
        String relatedProjectIds,
        ZonedDateTime lastModifiedAt,
        String preview
) {
    // 분류 홈의 코드 썸네일 — 첫 언어 칸의 첫 코드 블록에서 import·빈 줄을 뺀 앞 몇 줄.
    static final int PREVIEW_LINES = 7;
    static final int PREVIEW_WIDTH = 44;
    private static final Pattern FENCE = Pattern.compile("```[^\\n]*\\n(.*?)```", Pattern.DOTALL);
    private static final Pattern SKIP = Pattern.compile("^\\s*(import |from \\S+ import |#include|using namespace|package )");

    static String preview(List<CodeSnippetVariant> variants) {
        if (variants == null || variants.isEmpty() || variants.get(0).getContent() == null) return null;
        Matcher m = FENCE.matcher(variants.get(0).getContent());
        if (!m.find()) return null;
        List<String> out = new ArrayList<>();
        for (String line : m.group(1).split("\\n")) {
            if (line.isBlank() && out.isEmpty()) continue;
            if (SKIP.matcher(line).find()) continue;
            out.add(line.length() > PREVIEW_WIDTH ? line.substring(0, PREVIEW_WIDTH) : line);
            if (out.size() == PREVIEW_LINES) break;
        }
        return out.isEmpty() ? null : String.join("\n", out);
    }

    public static CodeSnippetSummaryResponse from(CodeSnippet s) {
        return new CodeSnippetSummaryResponse(
                s.getId(), s.getTitle(),
                s.getVariants().stream().map(CodeSnippetVariant::getLanguage).toList(),
                s.getCategory(), s.getDescription(),
                s.getRelatedSkills(), s.getRelatedProjectIds(), s.getLastModifiedAt(),
                preview(s.getVariants()));
    }
}
