package com.example.my_server.controller.api;

import com.example.my_server.domain.Education;
import com.example.my_server.domain.EducationFile;
import com.example.my_server.dto.EducationDetailResponse;
import com.example.my_server.dto.EducationSummaryResponse;
import com.example.my_server.dto.EducationWriteRequest;
import com.example.my_server.service.EducationService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * 수료한 교육 REST API. 조회(GET)는 누구나, 쓰기(등록/수정/삭제/파일 업로드)는 관리자만 (SecurityConfig 참고).
 * 수료증 사진·PDF(여러 개)는 /{id}/files, 포스터 이미지는 /{id}/poster 로 메타데이터(JSON)와 분리했다.
 */
@RestController
@RequestMapping("/api/educations")
public class ApiEducationController {

    private final EducationService educationService;

    public ApiEducationController(EducationService educationService) {
        this.educationService = educationService;
    }

    @GetMapping
    public List<EducationSummaryResponse> list() {
        return educationService.list().stream()
                .map(e -> EducationSummaryResponse.from(e, educationService.hasFiles(e.getId())))
                .toList();
    }

    @GetMapping("/{id}")
    public EducationDetailResponse detail(@PathVariable Long id) {
        return detailOf(educationService.findById(id));
    }

    @PostMapping
    public ResponseEntity<EducationDetailResponse> create(@Valid @RequestBody EducationWriteRequest request) {
        Education created = educationService.create(request.toEntity());
        return ResponseEntity.status(HttpStatus.CREATED).body(detailOf(created));
    }

    @PutMapping("/{id}")
    public EducationDetailResponse update(@PathVariable Long id, @Valid @RequestBody EducationWriteRequest request) {
        Education updated = educationService.update(id, request.toEntity());
        return detailOf(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        educationService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // 여러 파일을 한 번에 받는다(필드 이름 files). 요청 크기 제한(10MB) 때문에 화면은 한 파일씩 보낸다.
    @PostMapping("/{id}/files")
    public EducationDetailResponse uploadFiles(@PathVariable Long id, @RequestParam("files") List<MultipartFile> files) {
        educationService.addFiles(id, files);
        return detailOf(educationService.findById(id));
    }

    @DeleteMapping("/{id}/files/{fileId}")
    public EducationDetailResponse deleteFile(@PathVariable Long id, @PathVariable Long fileId) {
        educationService.deleteFile(id, fileId);
        return detailOf(educationService.findById(id));
    }

    // 조회는 permitAll — 포트폴리오 공개 전시 목적이므로 수료증·포스터도 공개 열람 대상.
    @GetMapping("/{id}/files/{fileId}")
    public ResponseEntity<Resource> viewFile(@PathVariable Long id, @PathVariable Long fileId) {
        EducationFile file = educationService.findFile(id, fileId);
        Resource resource = educationService.loadFile(id, fileId);
        return fileResponse(resource, file.getContentType(), file.getOriginalName(), "certificate");
    }

    @PostMapping("/{id}/poster")
    public EducationDetailResponse uploadPoster(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return detailOf(educationService.storePosterFile(id, file));
    }

    @DeleteMapping("/{id}/poster")
    public EducationDetailResponse deletePoster(@PathVariable Long id) {
        return detailOf(educationService.deletePosterFile(id));
    }

    @GetMapping("/{id}/poster")
    public ResponseEntity<Resource> viewPoster(@PathVariable Long id) {
        Education education = educationService.findById(id);
        Resource resource = educationService.loadPosterFile(id);
        return fileResponse(resource, education.getPosterContentType(),
                education.getPosterOriginalName(), "poster");
    }

    private EducationDetailResponse detailOf(Education education) {
        return EducationDetailResponse.from(education, educationService.listFiles(education.getId()));
    }

    private ResponseEntity<Resource> fileResponse(Resource resource, String contentType, String originalName, String fallbackName) {
        MediaType mediaType = contentType != null ? MediaType.parseMediaType(contentType) : MediaType.APPLICATION_PDF;
        String name = originalName != null ? originalName : fallbackName;
        String encodedName = URLEncoder.encode(name, StandardCharsets.UTF_8).replace("+", "%20");
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename*=UTF-8''" + encodedName)
                .header("X-Content-Type-Options", "nosniff")
                .body(resource);
    }
}
