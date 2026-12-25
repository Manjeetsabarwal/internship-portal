package com.shriya.backend.service;

import com.shriya.backend.dto.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shriya.backend.entity.*;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.*;
import com.shriya.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.Map;

@Service @RequiredArgsConstructor
public class EnrollmentService {
    private final StudentRegistrationRepository registrationRepository;
    private final InternshipProgramRepository programRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final PortalSettingsService settingsService;
    private final RazorpayService razorpayService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ObjectMapper objectMapper;

    @Transactional
    public PaymentOrderResponse createOrder(EnrollmentRequest request) {
        validate(request);
        String email = request.getEmail().trim().toLowerCase();
        StudentRegistration registration = registrationRepository.findAllByEmailIgnoreCase(email).stream()
                .sorted(Comparator.comparing((StudentRegistration item) -> item.getStatus() == RegistrationStatus.EXPIRED ? 1 : 0)
                        .thenComparing(item -> item.getStatus() == RegistrationStatus.ACTIVE ? 0 : 1)
                        .thenComparing(StudentRegistration::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(StudentRegistration::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .findFirst().orElse(null);
        if (registration != null && registration.getStatus() != RegistrationStatus.EXPIRED) {
            boolean paidOrActivated = registration.getStatus() == RegistrationStatus.ACTIVE
                    || registration.getPaymentStatus() == PaymentStatus.PAID
                    || registration.getUser() != null
                    || userRepository.existsByEmailIgnoreCase(email);
            if (paidOrActivated) throw new IllegalArgumentException("An active account already exists for this email");
        }
        if (registration == null || registration.getStatus() == RegistrationStatus.EXPIRED) {
            registration = StudentRegistration.builder().email(email).createdAt(LocalDateTime.now()).build();
        }
        InternshipProgram program = programRepository.findById(request.getProgramId()).filter(InternshipProgram::getActive).orElseThrow(() -> new IllegalArgumentException("Select a valid internship topic"));
        PortalSettings settings = settingsService.get();
        long amount = resolveFeePaise(settings, request.getCollegeName());
        if (amount <= 0) throw new IllegalStateException("Admin has not configured the internship fee yet");
        registration.setFullName(request.getFullName().trim());
        registration.setPhone(request.getPhone());
        registration.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        registration.setGoogleSubject(request.getGoogleSubject());
        registration.setAuthProvider(request.getAuthProvider() == null ? "PASSWORD" : request.getAuthProvider());
        registration.setUniversityName(request.getUniversityName());
        registration.setCollegeName(request.getCollegeName());
        registration.setAcademicCourse(request.getAcademicCourse());
        registration.setDepartment(request.getDepartment());
        registration.setSemester(request.getSemester());
        registration.setAcademicSession(request.getAcademicSession());
        registration.setRollNumber(request.getRollNumber());
        registration.setUniversityRollNumber(request.getUniversityRollNumber());
        registration.setConsentLetterData(request.getConsentLetterData());
        registration.setWorkMode(normalizeWorkMode(request.getWorkMode()));
        String registrationSource = normalizeRegistrationSource(request.getRegistrationSource());
        registration.setCafeName("CAFE".equals(registrationSource) ? request.getCafeName().trim() : null);
        registration.setRegistrationSource(registrationSource);
        registration.setProgram(program);
        registration.setPaymentStatus(PaymentStatus.CREATED);
        registration.setStatus(RegistrationStatus.PENDING_PAYMENT);
        registration.setUpdatedAt(LocalDateTime.now());
        registration = registrationRepository.save(registration);
        RazorpayService.RazorpayOrder remote = razorpayService.createOrder(amount, "enrollment_" + registration.getId() + "_" + System.currentTimeMillis());
        registration.setRazorpayOrderId(remote.orderId()); registrationRepository.save(registration);
        paymentOrderRepository.save(PaymentOrder.builder()
                .registration(registration)
                .orderId(remote.orderId())
                .amountPaise(amount)
                .currency(remote.currency())
                .razorpayMode(remote.mode())
                .razorpayKeyIdEncrypted(remote.encryptedKeyId())
                .razorpayKeySecretEncrypted(remote.encryptedSecret())
                .status(PaymentStatus.CREATED)
                .createdAt(LocalDateTime.now())
                .build());
        return PaymentOrderResponse.builder().registrationId(registration.getId()).keyId(remote.keyId()).orderId(remote.orderId()).amount(remote.amount()).currency(remote.currency()).mode(remote.mode()).build();
    }

    @Transactional
    public EnrollmentResponse verifyPayment(PaymentVerifyRequest request) {
        if (request == null || request.getRazorpayOrderId() == null || request.getRazorpayOrderId().isBlank()
                || request.getRazorpayPaymentId() == null || request.getRazorpayPaymentId().isBlank()) {
            throw new IllegalArgumentException("Payment callback data is incomplete");
        }
        PaymentOrder order = paymentOrderRepository.findByOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new IllegalArgumentException("Payment order not found. Please retry payment."));
        validatePaymentRegistration(request, order);
        boolean verified = razorpayService.verifySignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature(), order.getRazorpayKeySecretEncrypted());
        if (!verified) verified = razorpayService.isCapturedPayment(order, request.getRazorpayPaymentId());
        if (!verified) throw new IllegalArgumentException("Payment could not be confirmed with Razorpay. Please retry verification.");
        return activatePaidRegistration(order, request.getRazorpayPaymentId());
    }

    @Transactional
    public EnrollmentResponse reconcilePayment(PaymentVerifyRequest request) {
        if (request == null || request.getRazorpayOrderId() == null || request.getRazorpayOrderId().isBlank()) {
            throw new IllegalArgumentException("Payment order is missing");
        }
        PaymentOrder order = paymentOrderRepository.findByOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new IllegalArgumentException("Payment order not found. Please start payment again."));
        validatePaymentRegistration(request, order);
        String paymentId = razorpayService.findCapturedPaymentId(order);
        if (paymentId == null) throw new IllegalArgumentException("Payment is not captured yet. Please wait a moment and retry.");
        return activatePaidRegistration(order, paymentId);
    }

    private void validatePaymentRegistration(PaymentVerifyRequest request, PaymentOrder order) {
        if (request.getRegistrationId() != null && !order.getRegistration().getId().equals(request.getRegistrationId())) {
            throw new IllegalArgumentException("Payment order does not belong to this enrollment");
        }
    }

    private EnrollmentResponse activatePaidRegistration(PaymentOrder order, String paymentId) {
        StudentRegistration registration = order.getRegistration();
        if (registration.getStatus() == RegistrationStatus.ACTIVE && registration.getUser() != null) return response(registration);
        order.setPaymentId(paymentId);
        order.setStatus(PaymentStatus.PAID);
        order.setPaidAt(LocalDateTime.now());
        paymentOrderRepository.save(order);
        PortalSettings settings = settingsService.get(); LocalDate completion = settings.getCompletionDate(); LocalDate expires = completion == null ? null : completion.plusMonths(3);
        User user = userRepository.save(User.builder().fullName(registration.getFullName()).email(registration.getEmail()).password(registration.getPasswordHash()).role(Role.STUDENT).createdAt(LocalDateTime.now()).build());
        StudentProfile profile = StudentProfile.builder().user(user).fullName(registration.getFullName()).phone(registration.getPhone()).college(registration.getCollegeName()).degree(registration.getAcademicCourse()).universityName(registration.getUniversityName()).academicCourse(registration.getAcademicCourse()).department(registration.getDepartment()).semester(registration.getSemester()).academicSession(registration.getAcademicSession()).rollNumber(registration.getRollNumber()).skills("").resumeUrl("").bio("").consentLetterData(registration.getConsentLetterData()).build();
        profileRepository.save(profile);
        registration.setUser(user); registration.setPaymentStatus(PaymentStatus.PAID); registration.setStatus(RegistrationStatus.ACTIVE); registration.setRazorpayPaymentId(paymentId); registration.setCompletionDate(completion); registration.setExpiresAt(expires); registration.setUpdatedAt(LocalDateTime.now());
        registrationRepository.save(registration);
        String registrationNumber = String.format("%05d", 11110 + registration.getId()); registration.setRegistrationNumber(registrationNumber); profile.setRegistrationNumber(registrationNumber); profileRepository.save(profile); registrationRepository.save(registration);
        return response(registration);
    }
    public EnrollmentResponse current(Long userId) { return response(registrationRepository.findByUserId(userId).orElseThrow(() -> new IllegalArgumentException("Enrollment not found"))); }
    private EnrollmentResponse response(StudentRegistration registration) { return EnrollmentResponse.builder().token(jwtService.generateToken(registration.getEmail())).userId(registration.getUser() == null ? null : registration.getUser().getId()).fullName(registration.getFullName()).role(Role.STUDENT.name()).registrationNumber(registration.getRegistrationNumber()).message("Payment verified and account activated").build(); }
    private void validate(EnrollmentRequest r) {
        if (r.getFullName() == null || r.getFullName().isBlank() || r.getEmail() == null || r.getEmail().isBlank()
                || r.getPassword() == null || r.getPassword().length() < 8 || r.getProgramId() == null
                || r.getUniversityName() == null || r.getUniversityName().isBlank() || r.getCollegeName() == null
                || r.getCollegeName().isBlank() || r.getAcademicCourse() == null || r.getAcademicCourse().isBlank()
                || r.getUniversityRollNumber() == null || r.getUniversityRollNumber().isBlank()) {
            throw new IllegalArgumentException("Complete all required enrollment fields; password must be at least 8 characters");
        }
        String source = normalizeRegistrationSource(r.getRegistrationSource());
        if ("CAFE".equals(source) && (r.getCafeName() == null || r.getCafeName().isBlank())) {
            throw new IllegalArgumentException("Cafe name is required for assisted registration");
        }
        if (r.getCafeName() != null && r.getCafeName().length() > 180) {
            throw new IllegalArgumentException("Cafe name must be 180 characters or fewer");
        }
    }

    private String normalizeRegistrationSource(String source) {
        String normalized = source == null || source.isBlank() ? "STUDENT" : source.trim().toUpperCase();
        if (!normalized.equals("STUDENT") && !normalized.equals("CAFE")) {
            throw new IllegalArgumentException("Invalid registration source");
        }
        return normalized;
    }
    private long resolveFeePaise(PortalSettings settings, String collegeName) {
        long defaultFee = settings.getApplicationFeePaise() == null ? 0 : settings.getApplicationFeePaise();
        if (collegeName == null || collegeName.isBlank() || settings.getCollegeFeeRulesJson() == null || settings.getCollegeFeeRulesJson().isBlank()) return defaultFee;
        try {
            Map<String, Long> rules = objectMapper.readValue(settings.getCollegeFeeRulesJson(), new TypeReference<Map<String, Long>>() {});
            String requestedCollege = normalizeCollegeName(collegeName);
            return rules.entrySet().stream()
                    .filter(entry -> normalizeCollegeName(entry.getKey()).equals(requestedCollege)
                            && entry.getValue() != null && entry.getValue() > 0)
                    .map(Map.Entry::getValue)
                    .findFirst()
                    .orElse(defaultFee);
        } catch (Exception ignored) {
            return defaultFee;
        }
    }

    private String normalizeCollegeName(String value) {
        return value == null ? "" : value.trim().replaceAll("\\s+", " ").toLowerCase();
    }

    private String normalizeWorkMode(String mode) { if (mode == null) return "HYBRID"; return switch (mode.trim().toUpperCase()) { case "REMOTE", "ONSITE", "HYBRID" -> mode.trim().toUpperCase(); default -> throw new IllegalArgumentException("Choose Hybrid, Remote, or Onsite work mode"); }; }
}
