package com.jigyasa.codereview.controller;

import com.jigyasa.codereview.entity.CodeSubmission;
import com.jigyasa.codereview.repository.CodeAnalysisRepository;
import com.jigyasa.codereview.repository.CodeSubmissionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "http://localhost:5173")
public class SubmissionController {

    private final CodeSubmissionRepository submissionRepository;
    private final CodeAnalysisRepository analysisRepository;

    public SubmissionController(CodeSubmissionRepository submissionRepository,
                                CodeAnalysisRepository analysisRepository) {
        this.submissionRepository = submissionRepository;
        this.analysisRepository = analysisRepository;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file,
                                        @RequestParam("userEmail") String userEmail) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Please select a non-empty .java file.");
            }
            String originalName = file.getOriginalFilename();
            if (originalName == null || !originalName.endsWith(".java")) {
                return ResponseEntity.badRequest().body("Only .java source files are allowed.");
            }

            String content = new String(file.getBytes(), StandardCharsets.UTF_8);

            CodeSubmission submission = new CodeSubmission();
            submission.setFileName(originalName);
            submission.setCodeContent(content);
            submission.setUserEmail(userEmail);
            submission.setSubmissionType("FILE_UPLOAD");

            CodeSubmission saved = submissionRepository.save(submission);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to upload file: " + e.getMessage());
        }
    }

    @PostMapping("/snippet")
    public ResponseEntity<?> submitSnippet(@RequestBody Map<String, String> payload) {
        String fileName = payload.getOrDefault("fileName", "Snippet.java");
        String codeContent = payload.get("codeContent");
        String userEmail = payload.get("userEmail");

        if (codeContent == null || codeContent.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Code content cannot be empty.");
        }
        if (!fileName.endsWith(".java")) {
            fileName = fileName + ".java";
        }

        CodeSubmission submission = new CodeSubmission();
        submission.setFileName(fileName);
        submission.setCodeContent(codeContent);
        submission.setUserEmail(userEmail);
        submission.setSubmissionType("SNIPPET");

        CodeSubmission saved = submissionRepository.save(submission);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/history")
    public ResponseEntity<List<CodeSubmission>> getHistory(@RequestParam("userEmail") String userEmail) {
        List<CodeSubmission> list = submissionRepository.findByUserEmailOrderBySubmittedAtDesc(userEmail);
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<String> deleteSubmission(@PathVariable Long id) {
        if (!submissionRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        analysisRepository.deleteBySubmissionId(id);
        submissionRepository.deleteById(id);
        return ResponseEntity.ok("Submission deleted successfully.");
    }
}