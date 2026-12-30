package com.jigyasa.codereview.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

@Service
public class AiReviewService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent}")
    private String apiUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    private String detectLanguage(String fileName) {
        if (fileName == null) return "Java";
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".py")) return "Python";
        if (lower.endsWith(".cpp") || lower.endsWith(".h") || lower.endsWith(".cc")) return "C++";
        if (lower.endsWith(".js")) return "JavaScript";
        return "Java";
    }

    public String generateAiReview(String fileName, String codeContent, String staticIssues) {
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("APNI_COPIED_API_KEY_YAHAN_PASTE_KAREIN")) {
            return "AI Review skipped: Gemini API key is not configured in application.properties.";
        }

        String language = detectLanguage(fileName);

        String prompt = """
                You are a senior %s code reviewer. Review the following %s file concisely and clearly.
                File Name: %s
                Static Analysis Findings:
                %s

                %s Code:
                %s

                Provide your review in 3 short sections:
                1. Key Issues & Bugs (if any)
                2. Performance & Readability Suggestions
                3. Improved Tip or Refactoring Example
                """.formatted(language, language, fileName, staticIssues, language, codeContent);

        String jsonBody = """
                {
                  "contents": [
                    {
                      "parts": [
                        { "text": "%s" }
                      ]
                    }
                  ]
                }
                """.formatted(escapeJson(prompt));

        // Primary URL aur fallback models
        List<String> urlsToTry = List.of(
                apiUrl,
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
        );

        String lastError = "AI Review failed.";
        for (String targetUrl : urlsToTry) {
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(targetUrl + "?key=" + apiKey))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

                if (response.statusCode() == 200) {
                    return extractTextFromResponse(response.body());
                }

                lastError = "AI Review failed (HTTP " + response.statusCode() + "): " + response.body();

                // Sirf 503 (high demand) ya 404 (not found) par next model try karein
                if (response.statusCode() != 503 && response.statusCode() != 404) {
                    return lastError;
                }
            } catch (Exception e) {
                lastError = "AI Review failed: " + e.getMessage();
            }
        }
        return lastError;
    }

    private String escapeJson(String text) {
        return text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r", "")
                .replace("\n", "\\n")
                .replace("\t", "\\t");
    }

    private String extractTextFromResponse(String json) {
        String marker = "\"text\": \"";
        int start = json.indexOf(marker);
        if (start == -1) {
            marker = "\"text\":\"";
            start = json.indexOf(marker);
            if (start == -1) {
                return "AI Review could not be parsed from the response.";
            }
        }
        start += marker.length();

        StringBuilder result = new StringBuilder();
        boolean escaped = false;
        for (int i = start; i < json.length(); i++) {
            char c = json.charAt(i);
            if (escaped) {
                if (c == 'n') result.append('\n');
                else if (c == 't') result.append('\t');
                else if (c == 'r') result.append('\r');
                else result.append(c);
                escaped = false;
            } else if (c == '\\') {
                escaped = true;
            } else if (c == '"') {
                break;
            } else {
                result.append(c);
            }
        }
        return result.toString();
    }
}