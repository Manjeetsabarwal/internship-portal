package com.shriya.backend.controller;

import com.shriya.backend.dto.EnrollmentRequest;
import com.shriya.backend.dto.EnrollmentResponse;
import com.shriya.backend.dto.PaymentOrderResponse;
import com.shriya.backend.dto.PaymentVerifyRequest;
import com.shriya.backend.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/enrollment")
@RequiredArgsConstructor
public class EnrollmentController {
    private final EnrollmentService enrollmentService;
    private final com.shriya.backend.service.GoogleAuthService googleAuthService;

    @PostMapping("/order")
    public PaymentOrderResponse createOrder(@RequestBody EnrollmentRequest request) { return enrollmentService.createOrder(request); }

    @PostMapping("/google-order")
    public PaymentOrderResponse createGoogleOrder(@RequestBody EnrollmentRequest request) { return enrollmentService.createOrder(googleAuthService.verifyAndEnrich(request)); }

    @PostMapping("/verify")
    public EnrollmentResponse verify(@RequestBody PaymentVerifyRequest request) { return enrollmentService.verifyPayment(request); }

    @PostMapping("/reconcile")
    public EnrollmentResponse reconcile(@RequestBody PaymentVerifyRequest request) { return enrollmentService.reconcilePayment(request); }

    @GetMapping("/me/{userId}")
    public EnrollmentResponse current(@PathVariable Long userId) { return enrollmentService.current(userId); }
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleValidation(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleConfiguration(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", ex.getMessage()));
    }
}
