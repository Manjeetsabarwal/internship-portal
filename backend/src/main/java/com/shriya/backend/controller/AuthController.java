package com.shriya.backend.controller;

import com.shriya.backend.dto.RegisterRequest;
import com.shriya.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;
import java.util.Map;
import com.shriya.backend.dto.LoginRequest;
import com.shriya.backend.dto.AuthResponse;
import com.shriya.backend.dto.PasswordResetRequest;
import com.shriya.backend.service.PasswordRecoveryService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordRecoveryService passwordRecoveryService;

    @PostMapping("/register")
    public String register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
    System.out.println("LOGIN API HIT");
    return authService.login(request);
    }

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@RequestBody PasswordResetRequest request) {
        passwordRecoveryService.reset(request);
        return Map.of("message", "Password reset successfully. You can now sign in.");
    }

}
