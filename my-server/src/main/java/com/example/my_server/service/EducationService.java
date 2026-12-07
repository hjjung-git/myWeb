package com.example.my_server.service;

import com.example.my_server.domain.Education;
import com.example.my_server.domain.EducationFile;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface EducationService
{
    List<Education> list();
    Education findById(Long id);
    Education create(Education education);
    Education update(Long id, Education updated);
    void delete(Long id);

    // 첨부 파일(수료증 사진·PDF) — 교육 하나에 여러 개, 올린 순서대로
    List<EducationFile> listFiles(Long id);

    boolean hasFiles(Long id);

    // 파일을 뒤에 덧붙인다 (PDF 또는 JPG/PNG/WebP만)
    List<EducationFile> addFiles(Long id, List<MultipartFile> files);

    // 파일 하나만 삭제 (디스크 파일도 함께)
    void deleteFile(Long id, Long fileId);

    EducationFile findFile(Long id, Long fileId);

    Resource loadFile(Long id, Long fileId);

    // 포스터 이미지(JPG/PNG/WebP) — 수료증과 같은 방식, 교육 1개당 1장
    Education storePosterFile(Long id, MultipartFile file);

    Education deletePosterFile(Long id);

    Resource loadPosterFile(Long id);
}
