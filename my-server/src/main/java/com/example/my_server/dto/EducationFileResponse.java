package com.example.my_server.dto;

import com.example.my_server.domain.EducationFile;

/** 교육 첨부 파일 하나 — 실제 파일은 /api/educations/{educationId}/files/{id} 에서 받는다. */
public record EducationFileResponse(
        Long id,
        String originalName,
        String contentType
) {
    public static EducationFileResponse from(EducationFile file) {
        return new EducationFileResponse(file.getId(), file.getOriginalName(), file.getContentType());
    }
}
