package com.shriya.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentVerifyRequest {
    private Long registrationId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}
