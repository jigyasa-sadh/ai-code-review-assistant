package com.jigyasa.codereview.controller;

import com.jigyasa.codereview.entity.CodeAnalysisResult;
import com.jigyasa.codereview.service.AnalysisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    private final AnalysisService analysisService;

    public AnalysisController(AnalysisService analysisService) {
        this.analysisService = analysisService;
    }

    @PostMapping("/{submissionId}")
    public ResponseEntity<CodeAnalysisResult> runAnalysis(@PathVariable Long submissionId) {
        return ResponseEntity.ok(analysisService.analyzeSubmission(submissionId));
    }

    @GetMapping("/{submissionId}")
    public ResponseEntity<CodeAnalysisResult> getAnalysis(@PathVariable Long submissionId) {
        return ResponseEntity.ok(analysisService.getAnalysis(submissionId));
    }
}