package com.example.my_server.repository;

import com.example.my_server.domain.EducationFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EducationFileRepository extends JpaRepository<EducationFile, Long>
{
    List<EducationFile> findAllByEducationIdOrderByDisplayOrderAscIdAsc(Long educationId);

    Optional<EducationFile> findByIdAndEducationId(Long id, Long educationId);

    boolean existsByEducationId(Long educationId);
}
