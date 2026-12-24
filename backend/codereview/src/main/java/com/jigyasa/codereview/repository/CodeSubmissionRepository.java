package com.jigyasa.codereview.repository;

import com.jigyasa.codereview.entity.CodeSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CodeSubmissionRepository extends JpaRepository<CodeSubmission, Long> {
    List<CodeSubmission> findByUserEmailOrderBySubmittedAtDesc(String userEmail);
}