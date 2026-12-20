package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PaymentOrderResponse {
    private Long registrationId;
    private String keyId;
    private String orderId;
    private Long amount;
    private String currency;
    private String mode;
}
