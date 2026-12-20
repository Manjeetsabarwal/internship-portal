package com.shriya.backend.service;

import com.shriya.backend.dto.*;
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

@Service
@RequiredArgsConstructor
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

    @Transactional
    public PaymentOrderResponse createOrder(EnrollmentRequest request) {
        validate(request);
        if (registrationRepository.findByEmailIgnoreCase(request.getEmail().trim()).filter(r -> r.getStatus() != RegistrationStatus.EXPIRED).isPresent()
                || userRepository.existsByEmail(request.getEmail().trim())) {
            throw new IllegalArgumentException("An active account already exists for this email");
        }
        InternshipProgram program = programRepository.findById(request.getProgramId())
                .filter(InternshipProgram::getActive)
                .orElseThrow(() -> new IllegalArgumentException("Select a valid internship topic"));
        PortalSettings settings = settingsService.get();
        long amount = settings.getApplicationFeePaise() == null ? 0 : settings.getApplicationFeePaise();
        if (amount <= 0) throw new IllegalStateException("Admin has not configured the internship fee yet");

        StudentRegistration registration = StudentRegistration.builder()
                .fullName(request.getFullName().trim()).email(request.getEmail().trim().toLowerCase()).phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword())).googleSubject(request.getGoogleSubject())
                .authProvider(request.getAuthProvider() == null ? "PASSWORD" : request.getAuthProvider())
                .universityName(request.getUniversityName()).collegeName(request.getCollegeName()).academicCourse(request.getAcademicCourse())
                .department(request.getDepartment()).semester(request.getSemester()).academicSession(request.getAcademicSession())
                .rollNumber(request.getRollNumber()).workMode(normalizeWorkMode(request.getWorkMode())).program(program).paymentStatus(PaymentStatus.CREATED).status(RegistrationStatus.PENDING_PAYMENT)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build();
        registration = registrationRepository.save(registration);
        RazorpayService.RazorpayOrder remote = razorpayService.createOrder(amount, "enrollment_" + registration.getId() + "_" + System.currentTimeMillis());
        registration.setRazorpayOrderId(remote.orderId());
        registrationRepository.save(registration);
        paymentOrderRepository.save(PaymentOrder.builder().registration(registration).orderId(remote.orderId()).amountPaise(amount)
                .currency(remote.currency()).razorpayMode(remote.mode()).status(PaymentStatus.CREATED).createdAt(LocalDateTime.now()).build());
        return PaymentOrderResponse.builder().registrationId(registration.getId()).keyId(remote.keyId()).orderId(remote.orderId())
                .amount(remote.amount()).currency(remote.currency()).mode(remote.mode()).build();
    }

    @Transactional
    public EnrollmentResponse verifyPayment(PaymentVerifyRequest request) {
        StudentRegistration registration = registrationRepository.findById(request.getRegistrationId())
                .orElseThrow(() -> new IllegalArgumentException("Enrollment not found"));
        PaymentOrder order = paymentOrderRepository.findByOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new IllegalArgumentException("Payment order not found"));
        if (!order.getRegistration().getId().equals(registration.getId()) || !registration.getRazorpayOrderId().equals(request.getRazorpayOrderId())
                || !razorpayService.verifySignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature())) {
            throw new IllegalArgumentException("Payment verification failed");
        }
        if (registration.getStatus() == RegistrationStatus.ACTIVE && registration.getUser() != null) return response(registration);
        PortalSettings settings = settingsService.get();
        LocalDate completion = settings.getCompletionDate();
        LocalDate expires = completion == null ? null : completion.plusMonths(3);
        User user = User.builder().fullName(registration.getFullName()).email(registration.getEmail()).password(registration.getPasswordHash())
                .role(Role.STUDENT).createdAt(LocalDateTime.now()).build();
        user = userRepository.save(user);
        StudentProfile profile = StudentProfile.builder().user(user).fullName(registration.getFullName()).phone(registration.getPhone())
                .college(registration.getCollegeName()).degree(registration.getAcademicCourse()).universityName(registration.getUniversityName())
                .academicCourse(registration.getAcademicCourse()).department(registration.getDepartment()).semester(registration.getSemester())
                .academicSession(registration.getAcademicSession()).rollNumber(registration.getRollNumber()).skills("").resumeUrl("").bio("").build();
        profileRepository.save(profile);
        registration.setUser(user); registration.setPaymentStatus(PaymentStatus.PAID); registration.setStatus(RegistrationStatus.ACTIVE);
        registration.setRazorpayPaymentId(request.getRazorpayPaymentId()); registration.setCompletionDate(completion); registration.setExpiresAt(expires); registration.setUpdatedAt(LocalDateTime.now());
        registrationRepository.save(registration);
        String registrationNumber = "NCPL-MVA-" + LocalDate.now().getYear() + "-" + String.format("%06d", registration.getId());
        registration.setRegistrationNumber(registrationNumber); profile.setRegistrationNumber(registrationNumber); profileRepository.save(profile); registrationRepository.save(registration);
        return response(registration);
    }

    public EnrollmentResponse current(Long userId) {
        return response(registrationRepository.findByUserId(userId).orElseThrow(() -> new IllegalArgumentException("Enrollment not found")));
    }

    private EnrollmentResponse response(StudentRegistration registration) {
        return EnrollmentResponse.builder().token(jwtService.generateToken(registration.getEmail())).userId(registration.getUser() == null ? null : registration.getUser().getId())
                .fullName(registration.getFullName()).role(Role.STUDENT.name()).registrationNumber(registration.getRegistrationNumber()).message("Payment verified and account activated").build();
    }

    private void validate(EnrollmentRequest request) {
        if (request.getFullName() == null || request.getFullName().isBlank() || request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null || request.getPassword().length() < 8 || request.getProgramId() == null
                || request.getUniversityName() == null || request.getUniversityName().isBlank() || request.getCollegeName() == null || request.getCollegeName().isBlank()
                || request.getAcademicCourse() == null || request.getAcademicCourse().isBlank()) {
            throw new IllegalArgumentException("Complete all required enrollment fields; password must be at least 8 characters");
        }
    }

    private String normalizeWorkMode(String mode) {
        if (mode == null) return "HYBRID";
        return switch (mode.trim().toUpperCase()) {
            case "REMOTE", "ONSITE", "HYBRID" -> mode.trim().toUpperCase();
            default -> throw new IllegalArgumentException("Choose Hybrid, Remote, or Onsite work mode");
        };
    }
}
