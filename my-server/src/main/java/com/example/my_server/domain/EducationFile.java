package com.example.my_server.domain;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * 교육에 붙는 첨부 파일(수료증 사진·PDF) — 교육 하나에 여러 개.
 * 파일은 디스크(app.upload.dir/educations)에 두고 DB에는 저장 파일명·원본 파일명·형식만 남긴다.
 */
@Entity
@Table(name = "education_file")
public class EducationFile
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "education_id", nullable = false)
    private Long educationId;

    @Column(nullable = false, length = 255)
    private String storedName;

    @Column(length = 255)
    private String originalName;

    // application/pdf 또는 image/jpeg|png|webp
    @Column(nullable = false, length = 50)
    private String contentType;

    @Column(nullable = false)
    private Integer displayOrder = 0;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate()
    {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getEducationId() { return educationId; }
    public String getStoredName() { return storedName; }
    public String getOriginalName() { return originalName; }
    public String getContentType() { return contentType; }
    public Integer getDisplayOrder() { return displayOrder; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setEducationId(Long educationId) { this.educationId = educationId; }
    public void setStoredName(String storedName) { this.storedName = storedName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
}
