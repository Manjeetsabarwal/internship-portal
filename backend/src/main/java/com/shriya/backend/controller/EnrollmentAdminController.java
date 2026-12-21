package com.shriya.backend.controller;

import com.shriya.backend.dto.EnrollmentSettingsRequest;
import com.shriya.backend.dto.EnrollmentSettingsResponse;
import com.shriya.backend.entity.PortalSettings;
import com.shriya.backend.service.PortalSettingsService;
import com.shriya.backend.service.SecretCryptoService;
import lombok.RequiredArgsConstructor;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/enrollment-settings")
@RequiredArgsConstructor
public class EnrollmentAdminController {
    private final PortalSettingsService settingsService;
    private final SecretCryptoService cryptoService;
    private final ObjectMapper objectMapper;

    @GetMapping
    public EnrollmentSettingsResponse get() {
        PortalSettings s = settingsService.get();
        String keyId = cryptoService.decrypt(s.getRazorpayKeyIdEncrypted());
        return EnrollmentSettingsResponse.builder().applicationFeePaise(s.getApplicationFeePaise()).razorpayMode(s.getRazorpayMode())
                .razorpayConfigured(keyId != null && s.getRazorpayKeySecretEncrypted() != null)
                .razorpayKeyIdMasked(mask(keyId)).collegeFeeRules(readCollegeFeeRules(s.getCollegeFeeRulesJson())).sessionName(s.getSessionName()).completionDate(s.getCompletionDate()).build();
    }

    @PutMapping
    public EnrollmentSettingsResponse update(@RequestBody EnrollmentSettingsRequest request) {
        PortalSettings s = settingsService.get();
        s.setApplicationFeePaise(request.getApplicationFeePaise());
        s.setRazorpayMode("LIVE".equalsIgnoreCase(request.getRazorpayMode()) ? "LIVE" : "SANDBOX");
        if (request.getRazorpayKeyId() != null && !request.getRazorpayKeyId().isBlank()) s.setRazorpayKeyIdEncrypted(cryptoService.encrypt(request.getRazorpayKeyId().trim()));
        if (request.getRazorpayKeySecret() != null && !request.getRazorpayKeySecret().isBlank()) s.setRazorpayKeySecretEncrypted(cryptoService.encrypt(request.getRazorpayKeySecret().trim()));
        if (request.getCollegeFeeRules() != null) s.setCollegeFeeRulesJson(writeCollegeFeeRules(request.getCollegeFeeRules()));
        s.setSessionName(request.getSessionName()); s.setCompletionDate(request.getCompletionDate());
        settingsService.save(s);
        return updateResponse(s);
    }

    private EnrollmentSettingsResponse updateResponse(PortalSettings s) {
        String keyId = cryptoService.decrypt(s.getRazorpayKeyIdEncrypted());
        return EnrollmentSettingsResponse.builder().applicationFeePaise(s.getApplicationFeePaise()).razorpayMode(s.getRazorpayMode())
                .razorpayConfigured(keyId != null && s.getRazorpayKeySecretEncrypted() != null).razorpayKeyIdMasked(mask(keyId)).collegeFeeRules(readCollegeFeeRules(s.getCollegeFeeRulesJson()))
                .sessionName(s.getSessionName()).completionDate(s.getCompletionDate()).build();
    }

    private Map<String, Long> readCollegeFeeRules(String json) {
        if (json == null || json.isBlank()) return new LinkedHashMap<>();
        try { return objectMapper.readValue(json, new TypeReference<Map<String, Long>>() {}); }
        catch (JsonProcessingException ex) { return new LinkedHashMap<>(); }
    }

    private String writeCollegeFeeRules(Map<String, Long> rules) {
        try {
            Map<String, Long> safe = new LinkedHashMap<>();
            if (rules != null) rules.forEach((college, fee) -> {
                if (college != null && !college.isBlank() && fee != null && fee > 0) safe.put(college.trim(), fee);
            });
            return objectMapper.writeValueAsString(safe);
        } catch (JsonProcessingException ex) { throw new IllegalArgumentException("College fee rules could not be saved"); }
    }
    private String mask(String value) { return value == null || value.length() < 8 ? (value == null ? "" : "••••") : value.substring(0, 4) + "••••" + value.substring(value.length() - 4); }
}
