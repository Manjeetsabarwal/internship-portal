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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.enums.PaymentStatus;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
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

    @Transactional
    public String register(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(email)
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

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String identifier = request == null || request.getEmail() == null ? "" : request.getEmail().trim();
        String password = request == null || request.getPassword() == null ? "" : request.getPassword();
        if (identifier.isBlank() || password.isBlank()) {
            throw new IllegalArgumentException("Email, phone, registration number, or portal ID and password are required");
        }

        Optional<StudentRegistration> registration = findRegistrationByIdentifier(identifier);
        if (registration.isPresent() && registration.get().getStatus() == RegistrationStatus.EXPIRED) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This internship account expired after the 3-month verification window");
        }
        if (registration.isPresent() && !isPaidActive(registration.get())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Payment is not completed; this student account is not active yet");
        }

        User user = registration.flatMap(this::linkedStudentUser)
                .orElseGet(() -> findUserByIdentifier(identifier));

        if (registration.isPresent() && user != null && user.getRole() != Role.STUDENT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This registration email belongs to a non-student account");
        }

        String registrationPassword = registration.map(StudentRegistration::getPasswordHash).orElse(null);
        boolean userPasswordMatches = user != null && user.getPassword() != null
                && passwordEncoder.matches(password, user.getPassword());
        boolean registrationPasswordMatches = registrationPassword != null
                && passwordEncoder.matches(password, registrationPassword);

        if (!userPasswordMatches && !registrationPasswordMatches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (user == null) {
            StudentRegistration item = registration.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email/phone or password"));
            if (!isPaidActive(item)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This student account is not active yet");
            }
            user = userRepository.save(User.builder()
                    .fullName(item.getFullName())
                    .email(normalizeEmail(item.getEmail()))
                    .password(registrationPassword)
                    .role(Role.STUDENT)
                    .createdAt(item.getCreatedAt() == null ? LocalDateTime.now() : item.getCreatedAt())
                    .build());
            if (studentProfileRepository.findByUserId(user.getId()).isEmpty()) {
                studentProfileRepository.save(profileFromRegistration(user, item));
            }
        } else if (!userPasswordMatches && registrationPasswordMatches) {
            // The registration table is the source of truth for an enrollment
            // password. Sync only after the supplied password has verified.
            user.setPassword(registrationPassword);
            userRepository.save(user);
        }

        if (registration.isPresent() && isPaidActive(registration.get())
                && registration.get().getUser() == null && user.getRole() == Role.STUDENT) {
            registration.get().setUser(user);
            registrationRepository.save(registration.get());
        }

        String token = jwtService.generateToken(normalizeEmail(user.getEmail()));
        return new AuthResponse(token, "Login successful", user.getId(), user.getFullName(), user.getRole().name());
    }

    private Optional<StudentRegistration> findRegistrationByEmail(String email) {
        return selectRegistration(registrationRepository.findAllByEmailIgnoreCase(normalizeEmail(email)));
    }

    private Optional<StudentRegistration> findRegistrationByIdentifier(String identifier) {
        if (identifier.contains("@")) return findRegistrationByEmail(identifier);

        Optional<StudentRegistration> byRegistrationNumber = registrationRepository.findByRegistrationNumberIgnoreCase(identifier);
        if (byRegistrationNumber.isPresent()) return byRegistrationNumber;

        Optional<StudentRegistration> byUniversityRollNumber = registrationRepository.findByUniversityRollNumberIgnoreCase(identifier);
        if (byUniversityRollNumber.isPresent()) return byUniversityRollNumber;

        return findRegistrationByPhone(identifier);
    }

    private Optional<StudentRegistration> findRegistrationByPhone(String phone) {
        String normalized = normalizePhone(phone);
        if (normalized.length() < 7) return Optional.empty();
        return selectRegistration(registrationRepository.findAllByNormalizedPhone(normalized));
    }

    private Optional<StudentRegistration> selectRegistration(List<StudentRegistration> registrations) {
        return registrations.stream()
                .sorted(Comparator.comparing((StudentRegistration item) -> isPaidActive(item) ? 0 : 1)
                        .thenComparing(item -> item.getStatus() == RegistrationStatus.ACTIVE ? 0 : 1)
                        .thenComparing(StudentRegistration::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(StudentRegistration::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .findFirst();
    }

    private Optional<User> linkedStudentUser(StudentRegistration registration) {
        return Optional.ofNullable(registration.getUser()).filter(user -> user.getRole() == Role.STUDENT);
    }

    private User findUserByEmail(String email) {
        List<User> users = userRepository.findAllByEmailIgnoreCase(normalizeEmail(email));
        if (users.size() > 1) {
            throw new IllegalStateException("Multiple accounts use this email. Please contact the administrator.");
        }
        return users.isEmpty() ? null : users.get(0);
    }

    private User findUserByIdentifier(String identifier) {
        if (identifier.contains("@")) return findUserByEmail(identifier);
        if (normalizePhone(identifier).length() >= 7) return findUserByPhone(identifier);
        return studentProfileRepository.findByRegistrationNumberIgnoreCase(identifier)
                .map(StudentProfile::getUser)
                .orElse(null);
    }

    private StudentProfile profileFromRegistration(User user, StudentRegistration registration) {
        return StudentProfile.builder().user(user).fullName(registration.getFullName()).phone(registration.getPhone())
                .college(registration.getCollegeName()).degree(registration.getAcademicCourse()).skills("")
                .resumeUrl("").bio("").universityName(registration.getUniversityName())
                .academicCourse(registration.getAcademicCourse()).department(registration.getDepartment())
                .semester(registration.getSemester()).academicSession(registration.getAcademicSession())
                .rollNumber(registration.getRollNumber()).registrationNumber(registration.getRegistrationNumber())
                .consentLetterData(registration.getConsentLetterData()).build();
    }

    private boolean isPaidActive(StudentRegistration registration) {
        return registration != null
                && registration.getPaymentStatus() == PaymentStatus.PAID
                && registration.getStatus() == RegistrationStatus.ACTIVE;
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String phone) {
        if (phone == null) return "";
        String digits = phone.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }

    private User findUserByPhone(String phone) {
        String normalized = normalizePhone(phone);
        if (normalized.length() < 7) return null;
        return userRepository.findAllStudentUsersByNormalizedPhone(normalized).stream()
                .filter(item -> item.getRole() == Role.STUDENT)
                .findFirst().orElse(null);
    }
}
