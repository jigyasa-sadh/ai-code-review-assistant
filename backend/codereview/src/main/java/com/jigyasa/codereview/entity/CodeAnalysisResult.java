package com.jigyasa.codereview.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "code_analysis_results")
public class CodeAnalysisResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long submissionId;

    // Complexity Metrics
    private int linesOfCode;
    private int numberOfClasses;
    private int numberOfMethods;
    private int cyclomaticComplexity;
    private double averageMethodLength;
    private double maintainabilityIndex;

    // Static Code Analysis Findings (JSON/Text format)
    @Column(columnDefinition = "TEXT")
    private String issuesSummary;

    private LocalDateTime analyzedAt = LocalDateTime.now();

    public CodeAnalysisResult() {}

    public Long getId() { return id; }
    public Long getSubmissionId() { return submissionId; }
    public void setSubmissionId(Long submissionId) { this.submissionId = submissionId; }
    public int getLinesOfCode() { return linesOfCode; }
    public void setLinesOfCode(int linesOfCode) { this.linesOfCode = linesOfCode; }
    public int getNumberOfClasses() { return numberOfClasses; }
    public void setNumberOfClasses(int numberOfClasses) { this.numberOfClasses = numberOfClasses; }
    public int getNumberOfMethods() { return numberOfMethods; }
    public void setNumberOfMethods(int numberOfMethods) { this.numberOfMethods = numberOfMethods; }
    public int getCyclomaticComplexity() { return cyclomaticComplexity; }
    public void setCyclomaticComplexity(int cyclomaticComplexity) { this.cyclomaticComplexity = cyclomaticComplexity; }
    public double getAverageMethodLength() { return averageMethodLength; }
    public void setAverageMethodLength(double averageMethodLength) { this.averageMethodLength = averageMethodLength; }
    public double getMaintainabilityIndex() { return maintainabilityIndex; }
    public void setMaintainabilityIndex(double maintainabilityIndex) { this.maintainabilityIndex = maintainabilityIndex; }
    public String getIssuesSummary() { return issuesSummary; }
    public void setIssuesSummary(String issuesSummary) { this.issuesSummary = issuesSummary; }
    @Column(columnDefinition = "TEXT")
    private String aiReview;

    public String getAiReview() { return aiReview; }
    public void setAiReview(String aiReview) { this.aiReview = aiReview; }
    public LocalDateTime getAnalyzedAt() { return analyzedAt; }

    public void setAnalyzedAt(LocalDateTime analyzedAt) { this.analyzedAt = analyzedAt; }
}