package com.shriya.backend.controller;

import com.shriya.backend.dto.EnrollmentRequest;
import com.shriya.backend.dto.EnrollmentResponse;
import com.shriya.backend.dto.PaymentOrderResponse;
import com.shriya.backend.dto.PaymentVerifyRequest;
import com.shriya.backend.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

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

    @GetMapping("/me/{userId}")
    public EnrollmentResponse current(@PathVariable Long userId) { return enrollmentService.current(userId); }
}
