package com.example.my_server.dto;

import com.example.my_server.domain.Education;
import com.example.my_server.domain.EducationFile;

import java.util.List;

public record EducationDetailResponse(
        Long id,
        String name,
        String institution,
        String periodText,
        String description,
        String projectUrl,
        boolean hasPoster,
        String posterOriginalName,
        Integer displayOrder,
        // 수료증 사진·PDF 여러 개 (올린 순서)
        List<EducationFileResponse> files
) {
    public static EducationDetailResponse from(Education education, List<EducationFile> files) {
        return new EducationDetailResponse(
                education.getId(),
                education.getName(),
                education.getInstitution(),
                education.getPeriodText(),
                education.getDescription(),
                education.getProjectUrl(),
                education.getPosterStoredName() != null,
                education.getPosterOriginalName(),
                education.getDisplayOrder(),
                files.stream().map(EducationFileResponse::from).toList()
        );
    }
}
