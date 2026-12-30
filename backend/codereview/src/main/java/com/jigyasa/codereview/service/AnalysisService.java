package com.jigyasa.codereview.service;

import com.jigyasa.codereview.entity.CodeAnalysisResult;
import com.jigyasa.codereview.entity.CodeSubmission;
import com.jigyasa.codereview.repository.CodeAnalysisRepository;
import com.jigyasa.codereview.repository.CodeSubmissionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AnalysisService {

    private final CodeSubmissionRepository submissionRepository;
    private final CodeAnalysisRepository analysisRepository;
    private final AiReviewService aiReviewService;

    public AnalysisService(CodeSubmissionRepository submissionRepository,
                           CodeAnalysisRepository analysisRepository,
                           AiReviewService aiReviewService) {
        this.submissionRepository = submissionRepository;
        this.analysisRepository = analysisRepository;
        this.aiReviewService = aiReviewService;
    }

    public CodeAnalysisResult analyzeSubmission(Long submissionId) {
        CodeSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with ID: " + submissionId));

        String fileName = submission.getFileName() != null ? submission.getFileName().toLowerCase() : "";
        boolean isPython = fileName.endsWith(".py");
        boolean isCpp = fileName.endsWith(".cpp") || fileName.endsWith(".h");
        boolean isJs = fileName.endsWith(".js");

        String code = submission.getCodeContent();
        String[] lines = code.split("\\r?\\n");

        // 1. Lines of Code (non-empty, non-comment lines)
        int loc = 0;
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            if (isPython && trimmed.startsWith("#")) continue;
            if (!isPython && (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*"))) continue;
            loc++;
        }

        // 2. Number of Classes
        int classCount = countMatches(code, "\\b(class|interface|enum|struct)\\s+\\w+");
        if (classCount == 0) classCount = 1;

        // 3. Number of Methods / Functions (language-aware)
        int methodCount;
        if (isPython) {
            methodCount = countMatches(code, "\\bdef\\s+\\w+\\s*\\([^)]*\\)\\s*:");
        } else if (isJs) {
            methodCount = countMatches(code, "\\bfunction\\s+\\w+\\s*\\(|\\b(const|let|var)\\s+\\w+\\s*=\\s*\\([^)]*\\)\\s*=>");
        } else if (isCpp) {
            methodCount = countMatches(code, "\\b[\\w:<>\\*&]+\\s+\\w+\\s*\\([^)]*\\)\\s*\\{");
        } else {
            methodCount = countMatches(code, "(public|private|protected|static|\\s)+[\\w<>\\[\\]]+\\s+\\w+\\s*\\([^)]*\\)\\s*\\{");
        }

        // 4. Cyclomatic Complexity (base 1 + decision points)
        int decisions = isPython
                ? countMatches(code, "\\b(if|elif|for|while|except|and|or)\\b")
                : countMatches(code, "\\b(if|else if|for|while|case|catch)\\b|&&|\\|\\||\\?");
        int cyclomatic = 1 + decisions;

        // 5. Average Method Length
        double avgMethodLength = methodCount > 0 ? Math.round(((double) loc / methodCount) * 100.0) / 100.0 : loc;

        // 6. Maintainability Index (0-100 scale)
        double rawMi = 171 - (5.2 * Math.log(Math.max(loc, 1))) - (0.23 * cyclomatic) - (16.2 * Math.log(Math.max(loc, 1)));
        double maintainabilityIndex = Math.max(0, Math.min(100, Math.round((rawMi * 100 / 171.0) * 100.0) / 100.0));

        // 7. Static Code Analysis Checks (Language-Aware)
        List<String> issues = new ArrayList<>();

        if (!isPython && !isCpp && !isJs && code.contains("System.out.println")) {
            issues.add("[Code Smell] Avoid System.out.println in production; use a Logger (e.g., SLF4J).");
        }
        if (isJs && code.contains("console.log(")) {
            issues.add("[Code Smell] Avoid console.log in production code.");
        }
        if (isPython && code.contains("except:")) {
            issues.add("[Bug Risk] Bare 'except:' detected. Catch specific exceptions instead.");
        }
        if (!isPython && Pattern.compile("catch\\s*\\([^)]*\\)\\s*\\{\\s*\\}").matcher(code).find()) {
            issues.add("[Bug Risk] Empty catch block detected. Handle or log the exception.");
        }
        if (Pattern.compile("(password|secret|apikey|api_key)\\s*=\\s*[\"'][^\"']+[\"']", Pattern.CASE_INSENSITIVE).matcher(code).find()) {
            issues.add("[Security] Possible hardcoded credential/secret detected.");
        }
        if (loc > 100) {
            issues.add("[Maintainability] File exceeds 100 lines of code. Consider refactoring into smaller modules/classes.");
        }
        if (cyclomatic > 10) {
            issues.add("[Complexity] High cyclomatic complexity (" + cyclomatic + "). Simplify nested conditions.");
        }
        if (issues.isEmpty()) {
            issues.add("[Clean] No major static analysis issues found!");
        }

        // Save or update existing result
        CodeAnalysisResult result = analysisRepository.findBySubmissionId(submissionId)
                .orElse(new CodeAnalysisResult());

        result.setSubmissionId(submissionId);
        result.setLinesOfCode(loc);
        result.setNumberOfClasses(classCount);
        result.setNumberOfMethods(methodCount);
        result.setCyclomaticComplexity(cyclomatic);
        result.setAverageMethodLength(avgMethodLength);
        result.setMaintainabilityIndex(maintainabilityIndex);

        String issuesSummary = String.join("\n", issues);
        result.setIssuesSummary(issuesSummary);

        // 8. Generate AI Code Review via Gemini API
        String aiFeedback = aiReviewService.generateAiReview(
                submission.getFileName(),
                code,
                issuesSummary
        );
        result.setAiReview(aiFeedback);

        result.setAnalyzedAt(LocalDateTime.now());

        return analysisRepository.save(result);
    }

    public CodeAnalysisResult getAnalysis(Long submissionId) {
        return analysisRepository.findBySubmissionId(submissionId)
                .orElseThrow(() -> new RuntimeException("No analysis found for submission ID: " + submissionId));
    }

    private int countMatches(String text, String regex) {
        Matcher matcher = Pattern.compile(regex).matcher(text);
        int count = 0;
        while (matcher.find()) {
            count++;
        }
        return count;
    }
}