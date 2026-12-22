package com.shriya.backend.service;

import com.shriya.backend.dto.PasswordResetRequest;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.repository.StudentRegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PasswordRecoveryService {
    private final StudentRegistrationRepository registrationRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Transactional
    public void reset(PasswordResetRequest request) {
        String email = normalize(request.getEmail());
        String phone = normalize(request.getPhone());
        String rollNumber = normalize(request.getRollNumber());
        String universityRollNumber = normalize(request.getUniversityRollNumber());

        if (email.isBlank() && phone.isBlank()) {
            throw new IllegalArgumentException("Enter your registered email or phone number");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters");
        }
        if (rollNumber.isBlank() && universityRollNumber.isBlank()) {
            throw new IllegalArgumentException("Enter your college roll number or university roll number");
        }

        StudentRegistration registration = email.isBlank()
                ? registrationRepository.findByPhone(phone).orElseThrow(this::invalidIdentity)
                : registrationRepository.findByEmailIgnoreCase(email).orElseThrow(this::invalidIdentity);

        boolean contactMatches = (!email.isBlank() && email.equalsIgnoreCase(normalize(registration.getEmail())))
                || (!phone.isBlank() && phone.equals(normalize(registration.getPhone())));
        boolean rollMatches = (!rollNumber.isBlank() && rollNumber.equalsIgnoreCase(normalize(registration.getRollNumber())))
                || (!universityRollNumber.isBlank() && universityRollNumber.equalsIgnoreCase(normalize(registration.getUniversityRollNumber())));
        if (!contactMatches || !rollMatches || registration.getUser() == null) {
            throw invalidIdentity();
        }

        String encoded = passwordEncoder.encode(request.getNewPassword());
        registration.setPasswordHash(encoded);
        registration.getUser().setPassword(encoded);
        registrationRepository.save(registration);
    }

    private IllegalArgumentException invalidIdentity() {
        return new IllegalArgumentException("We could not verify those details. Check your registered contact and roll number");
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim();
    }
}
