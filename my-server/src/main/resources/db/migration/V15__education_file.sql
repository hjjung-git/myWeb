-- 교육 하나에 수료증 사진·PDF를 여러 개 첨부할 수 있게 첨부 파일 테이블을 따로 둔다.
-- 파일 자체는 지금처럼 디스크(app.upload.dir/educations)에 두고, 여기엔 저장 파일명·원본 파일명·형식만 남긴다.

CREATE TABLE education_file (
    id BIGINT NOT NULL AUTO_INCREMENT,
    education_id BIGINT NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    content_type VARCHAR(50) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_education_file_education (education_id, display_order),
    CONSTRAINT fk_education_file_education FOREIGN KEY (education_id) REFERENCES education (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 지금까지 하나씩 올라간 수료증을 첨부 목록의 첫 파일로 옮긴다 (디스크의 파일은 그대로, 같은 저장 파일명을 쓴다).
INSERT INTO education_file (education_id, stored_name, original_name, content_type, display_order, created_at)
SELECT id, certificate_stored_name, certificate_original_name,
       COALESCE(certificate_content_type, 'application/pdf'), 0, NOW(6)
FROM education
WHERE certificate_stored_name IS NOT NULL;

UPDATE education
SET certificate_stored_name = NULL,
    certificate_original_name = NULL,
    certificate_content_type = NULL
WHERE certificate_stored_name IS NOT NULL;
