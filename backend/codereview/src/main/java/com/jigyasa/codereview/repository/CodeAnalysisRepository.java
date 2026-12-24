package com.jigyasa.codereview.repository;

import com.jigyasa.codereview.entity.CodeAnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CodeAnalysisRepository extends JpaRepository<CodeAnalysisResult, Long> {
    Optional<CodeAnalysisResult> findBySubmissionId(Long submissionId);
    void deleteBySubmissionId(Long submissionId);
}