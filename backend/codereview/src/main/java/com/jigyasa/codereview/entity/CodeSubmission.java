package com.jigyasa.codereview.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "code_submissions")
public class CodeSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String codeContent;

    @Column(nullable = false)
    private String submissionType; // "FILE" ya "SNIPPET"

    private String userEmail;

    private LocalDateTime submittedAt = LocalDateTime.now();

    public CodeSubmission() {}

    public CodeSubmission(String fileName, String codeContent, String submissionType, String userEmail) {
        this.fileName = fileName;
        this.codeContent = codeContent;
        this.submissionType = submissionType;
        this.userEmail = userEmail;
    }

    public Long getId() { return id; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getCodeContent() { return codeContent; }
    public void setCodeContent(String codeContent) { this.codeContent = codeContent; }
    public String getSubmissionType() { return submissionType; }
    public void setSubmissionType(String submissionType) { this.submissionType = submissionType; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
}