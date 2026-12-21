package com.shriya.backend.entity;

import com.shriya.backend.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "registration_id", nullable = false)
    private StudentRegistration registration;

    @Column(nullable = false, unique = true)
    private String orderId;

    @Column(nullable = false)
    private Long amountPaise;

    @Column(nullable = false)
    private String currency;

    @Column(nullable = false)
    private String razorpayMode;

    @Column(length = 4096)
    private String razorpayKeyIdEncrypted;

    @Column(length = 4096)
    private String razorpayKeySecretEncrypted;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    private String paymentId;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
}
