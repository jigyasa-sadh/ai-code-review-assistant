package com.jigyasa.codereview.controller;

import com.jigyasa.codereview.dto.CodeSnippetRequest;
import com.jigyasa.codereview.entity.CodeSubmission;
import com.jigyasa.codereview.repository.CodeSubmissionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    private final CodeSubmissionRepository submissionRepository;

    public SubmissionController(CodeSubmissionRepository submissionRepository) {
        this.submissionRepository = submissionRepository;
    }

    // 1. Upload .java file
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userEmail", required = false, defaultValue = "guest") String userEmail) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty!");
            }
            String fileName = file.getOriginalFilename();
            if (fileName == null || !fileName.endsWith(".java")) {
                return ResponseEntity.badRequest().body("Only .java files are allowed!");
            }

            String content = new String(file.getBytes(), StandardCharsets.UTF_8);
            CodeSubmission submission = new CodeSubmission(fileName, content, "FILE", userEmail);
            CodeSubmission saved = submissionRepository.save(submission);
            return ResponseEntity.ok(saved);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Failed to read file.");
        }
    }

    // 2. Paste code snippet
    @PostMapping("/snippet")
    public ResponseEntity<?> submitSnippet(@RequestBody CodeSnippetRequest request) {
        if (request.getCodeContent() == null || request.getCodeContent().isBlank()) {
            return ResponseEntity.badRequest().body("Code content cannot be empty!");
        }
        String fileName = (request.getFileName() == null || request.getFileName().isBlank())
                ? "Snippet.java"
                : request.getFileName();
        String email = (request.getUserEmail() == null || request.getUserEmail().isBlank())
                ? "guest"
                : request.getUserEmail();

        CodeSubmission submission = new CodeSubmission(fileName, request.getCodeContent(), "SNIPPET", email);
        CodeSubmission saved = submissionRepository.save(submission);
        return ResponseEntity.ok(saved);
    }

    // 3. Get previous submissions (Review History ke liye)
    @GetMapping("/history")
    public ResponseEntity<List<CodeSubmission>> getHistory(@RequestParam String userEmail) {
        return ResponseEntity.ok(submissionRepository.findByUserEmailOrderBySubmittedAtDesc(userEmail));
    }
}