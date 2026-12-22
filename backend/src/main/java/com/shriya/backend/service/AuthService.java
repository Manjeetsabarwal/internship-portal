package com.shriya.backend.service;

import com.shriya.backend.dto.AuthResponse;
import com.shriya.backend.dto.LoginRequest;
import com.shriya.backend.dto.RegisterRequest;
import com.shriya.backend.entity.User;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.UserRepository;
import com.shriya.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import com.shriya.backend.enums.RegistrationStatus;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    private final EmailService emailService;

    private final StudentProfileRepository studentProfileRepository;
    private final StudentRegistrationRepository registrationRepository;

    public String register(RegisterRequest request) {

            System.out.println("Email received: " + request.getEmail());

    boolean exists = userRepository.existsByEmail(request.getEmail());

        System.out.println("Email exists: " + exists);

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STUDENT)
                .createdAt(LocalDateTime.now())
                .build();

        User savedUser = userRepository.save(user);

StudentProfile profile = StudentProfile.builder()
        .user(savedUser)
        .fullName(savedUser.getFullName())
        .phone("")
        .college("")
        .degree("")
        .graduationYear(null)
        .skills("")
        .resumeUrl("")
        .bio("")
        .build();

studentProfileRepository.save(profile);

        try {
            emailService.sendWelcomeEmail(
                    user.getFullName(),
                    user.getEmail()
            );
        } catch (Exception e) {
            e.printStackTrace();
        }

        return "Student registered successfully";
    }

    public AuthResponse login(LoginRequest request) {
        String identifier = request.getEmail() == null ? "" : request.getEmail().trim();
        Optional<StudentRegistration> registration = identifier.contains("@")
                ? registrationRepository.findByEmailIgnoreCase(identifier)
                : findRegistrationByPhone(identifier);
        User user = registration.flatMap(item -> Optional.ofNullable(item.getUser()))
                .orElseGet(() -> identifier.contains("@")
                        ? userRepository.findByEmail(identifier.toLowerCase()).orElse(null)
                        : findUserByPhone(identifier));
        if (user == null) throw new RuntimeException("Invalid email/phone or password");

        if (registration.isPresent() && registration.get().getStatus() == RegistrationStatus.EXPIRED) {
            throw new RuntimeException("This internship account expired after the 3-month verification window");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            if (registration.isEmpty() || registration.get().getPasswordHash() == null
                    || !passwordEncoder.matches(request.getPassword(), registration.get().getPasswordHash())) {
                throw new RuntimeException("Invalid email or password");
            }
            user.setPassword(registration.get().getPasswordHash());
            userRepository.save(user);
        }

        String token = jwtService.generateToken(user.getEmail());
        return new AuthResponse(token, "Login successful", user.getId(), user.getFullName(), user.getRole().name());
    }

    private Optional<StudentRegistration> findRegistrationByPhone(String phone) {
        Optional<StudentRegistration> exact = registrationRepository.findByPhone(phone);
        if (exact.isPresent()) return exact;
        String normalized = normalizePhone(phone);
        return registrationRepository.findAll().stream()
                .filter(item -> normalized.equals(normalizePhone(item.getPhone())))
                .findFirst();
    }

    private String normalizePhone(String phone) {
        if (phone == null) return "";
        String digits = phone.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }

    private User findUserByPhone(String phone) {
        String normalized = normalizePhone(phone);
        return userRepository.findAll().stream()
                .filter(item -> item.getStudentProfile() != null
                        && normalized.equals(normalizePhone(item.getStudentProfile().getPhone())))
                .findFirst().orElse(null);
    }
}
