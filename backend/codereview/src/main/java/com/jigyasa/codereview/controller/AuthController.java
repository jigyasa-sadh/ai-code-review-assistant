package com.jigyasa.codereview.controller;

import com.jigyasa.codereview.dto.AuthResponse;
import com.jigyasa.codereview.dto.LoginRequest;
import com.jigyasa.codereview.dto.RegisterRequest;
import com.jigyasa.codereview.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.jigyasa.codereview.dto.ResetPasswordRequest;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private static final String USERNAME_REGEX = "^[A-Za-z][A-Za-z0-9_ ]{2,29}$";
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        String name = request.getName();
        if (name == null || !name.trim().matches(USERNAME_REGEX)) {
            return ResponseEntity.badRequest()
                    .body("Username must start with a letter and be 3-30 characters long (only letters, numbers, underscore, or spaces allowed).");
        }
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
    @PutMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        if (request.getEmail() == null || request.getCurrentPassword() == null || request.getNewPassword() == null) {
            return ResponseEntity.badRequest().body("All fields are required.");
        }
        if (request.getNewPassword().length() < 6) {
            return ResponseEntity.badRequest().body("New password must be at least 6 characters long.");
        }
        try {
            authService.resetPassword(request);
            return ResponseEntity.ok("Password updated successfully.");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
