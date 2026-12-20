package com.shriya.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shriya.backend.dto.EnrollmentRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GoogleAuthService {
    private final ObjectMapper objectMapper;
    @Value("${app.google-client-id}") private String clientId;

    public EnrollmentRequest verifyAndEnrich(EnrollmentRequest request) {
        if (clientId == null || clientId.isBlank() || request.getGoogleIdToken() == null || request.getGoogleIdToken().isBlank()) throw new IllegalArgumentException("Google sign-up is not configured");
        try {
            String query = URLEncoder.encode(request.getGoogleIdToken(), StandardCharsets.UTF_8);
            HttpRequest httpRequest = HttpRequest.newBuilder().uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + query)).GET().build();
            HttpResponse<String> response = HttpClient.newHttpClient().send(httpRequest, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) throw new IllegalArgumentException("Google token verification failed");
            JsonNode token = objectMapper.readTree(response.body());
            if (!clientId.equals(token.path("aud").asText()) || !"true".equalsIgnoreCase(token.path("email_verified").asText())) throw new IllegalArgumentException("Google account could not be verified");
            request.setEmail(token.path("email").asText()); request.setFullName(token.path("name").asText(request.getFullName())); request.setGoogleSubject(token.path("sub").asText()); request.setAuthProvider("GOOGLE"); request.setPassword(UUID.randomUUID().toString() + "Aa1!");
            return request;
        } catch (IllegalArgumentException ex) { throw ex; } catch (Exception ex) { throw new IllegalArgumentException("Google token verification failed", ex); }
    }
}
