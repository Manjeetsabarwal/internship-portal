package com.shriya.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Email, phone, registration number, or portal ID is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
}
