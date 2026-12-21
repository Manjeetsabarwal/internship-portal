package com.shriya.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shriya.backend.entity.PaymentOrder;
import com.shriya.backend.entity.PortalSettings;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RazorpayService {
    private final ObjectMapper objectMapper;
    private final PortalSettingsService settingsService;
    private final SecretCryptoService cryptoService;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public RazorpayOrder createOrder(long amountPaise, String receipt) {
        PortalSettings settings = settingsService.get();
        String keyId = cryptoService.decrypt(settings.getRazorpayKeyIdEncrypted());
        String secret = cryptoService.decrypt(settings.getRazorpayKeySecretEncrypted());
        if (amountPaise <= 0 || keyId == null || secret == null) {
            throw new IllegalStateException("Razorpay is not configured by the administrator");
        }
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "amount", amountPaise,
                    "currency", "INR",
                    "receipt", receipt,
                    "notes", Map.of("source", "ncpl-mva-internship-portal")
            ));
            String auth = Base64.getEncoder().encodeToString((keyId + ":" + secret).getBytes(StandardCharsets.UTF_8));
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/orders"))
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String reason = "HTTP " + response.statusCode();
                try {
                    String description = objectMapper.readTree(response.body()).path("error").path("description").asText();
                    if (description != null && !description.isBlank()) reason = description;
                } catch (Exception ignored) { }
                throw new IllegalStateException("Razorpay order creation failed: " + reason);
            }
            JsonNode node = objectMapper.readTree(response.body());
            return new RazorpayOrder(node.path("id").asText(), keyId, cryptoService.encrypt(keyId), cryptoService.encrypt(secret),
                    node.path("amount").asLong(amountPaise), node.path("currency").asText("INR"),
                    settings.getRazorpayMode());
        } catch (Exception ex) {
            if (ex instanceof IllegalStateException) throw (IllegalStateException) ex;
            throw new IllegalStateException("Unable to create Razorpay order", ex);
        }
    }

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        PortalSettings settings = settingsService.get();
        return verifySignature(orderId, paymentId, signature, settings.getRazorpayKeySecretEncrypted());
    }

    public boolean verifySignature(String orderId, String paymentId, String signature, String encryptedSecret) {
        String secret = cryptoService.decrypt(encryptedSecret);
        if (secret == null) {
            PortalSettings settings = settingsService.get();
            secret = cryptoService.decrypt(settings.getRazorpayKeySecretEncrypted());
        }
        if (secret == null || orderId == null || paymentId == null || signature == null) return false;
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String generated = HexFormat.of().formatHex(mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8)));
            return MessageDigestSupport.constantTimeEquals(generated, signature);
        } catch (Exception ex) {
            return false;
        }
    }

    public boolean isCapturedPayment(PaymentOrder order, String paymentId) {
        if (order == null || paymentId == null || paymentId.isBlank()) return false;
        try {
            Credentials credentials = credentialsFor(order);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/payments/" + paymentId))
                    .header("Authorization", basicAuth(credentials.keyId(), credentials.secret()))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) return false;
            JsonNode payment = objectMapper.readTree(response.body());
            return paymentId.equals(payment.path("id").asText())
                    && order.getOrderId().equals(payment.path("order_id").asText())
                    && "captured".equalsIgnoreCase(payment.path("status").asText())
                    && order.getAmountPaise().equals(payment.path("amount").asLong())
                    && order.getCurrency().equalsIgnoreCase(payment.path("currency").asText());
        } catch (Exception ignored) {
            return false;
        }
    }

    public String findCapturedPaymentId(PaymentOrder order) {
        if (order == null) return null;
        try {
            Credentials credentials = credentialsFor(order);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/orders/" + order.getOrderId() + "/payments"))
                    .header("Authorization", basicAuth(credentials.keyId(), credentials.secret()))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) return null;
            JsonNode items = objectMapper.readTree(response.body()).path("items");
            for (JsonNode payment : items) {
                if ("captured".equalsIgnoreCase(payment.path("status").asText())
                        && order.getAmountPaise().equals(payment.path("amount").asLong())
                        && order.getCurrency().equalsIgnoreCase(payment.path("currency").asText())) {
                    return payment.path("id").asText(null);
                }
            }
        } catch (Exception ignored) { }
        return null;
    }

    private Credentials credentialsFor(PaymentOrder order) {
        PortalSettings settings = settingsService.get();
        String keyId = cryptoService.decrypt(order.getRazorpayKeyIdEncrypted());
        String secret = cryptoService.decrypt(order.getRazorpayKeySecretEncrypted());
        if (keyId == null) keyId = cryptoService.decrypt(settings.getRazorpayKeyIdEncrypted());
        if (secret == null) secret = cryptoService.decrypt(settings.getRazorpayKeySecretEncrypted());
        if (keyId == null || secret == null) throw new IllegalStateException("Razorpay credentials are unavailable");
        return new Credentials(keyId, secret);
    }

    private String basicAuth(String keyId, String secret) {
        return "Basic " + Base64.getEncoder().encodeToString((keyId + ":" + secret).getBytes(StandardCharsets.UTF_8));
    }

    private record Credentials(String keyId, String secret) {}

    public record RazorpayOrder(String orderId, String keyId, String encryptedKeyId, String encryptedSecret, long amount, String currency, String mode) {}

    private static final class MessageDigestSupport {
        private static boolean constantTimeEquals(String a, String b) {
            return java.security.MessageDigest.isEqual(
                    a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
        }
    }
}
