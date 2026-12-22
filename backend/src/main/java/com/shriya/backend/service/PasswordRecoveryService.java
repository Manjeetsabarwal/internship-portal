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

        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new IllegalArgumentException("New password must be at least 8 characters");
        }
        if (countNonBlank(email, phone, rollNumber, universityRollNumber) < 2) {
            throw new IllegalArgumentException("Enter any 2 details: email, phone, college roll number or university roll number");
        }

        StudentRegistration registration = registrationRepository.findAll().stream()
                .filter(candidate -> matchingDetails(candidate, email, phone, rollNumber, universityRollNumber) >= 2)
                .findFirst().orElseThrow(this::invalidIdentity);
        if (registration.getUser() == null) {
            throw invalidIdentity();
        }

        String encoded = passwordEncoder.encode(request.getNewPassword());
        registration.setPasswordHash(encoded);
        registration.getUser().setPassword(encoded);
        registrationRepository.save(registration);
    }

    private IllegalArgumentException invalidIdentity() {
        return new IllegalArgumentException("We could not verify any 2 of those details for the same student");
    }

    private int matchingDetails(StudentRegistration candidate, String email, String phone, String rollNumber, String universityRollNumber) {
        int matches = 0;
        if (!email.isBlank() && email.equalsIgnoreCase(normalize(candidate.getEmail()))) matches++;
        if (!phone.isBlank() && phone.equals(normalize(candidate.getPhone()))) matches++;
        if (!rollNumber.isBlank() && rollNumber.equalsIgnoreCase(normalize(candidate.getRollNumber()))) matches++;
        if (!universityRollNumber.isBlank() && universityRollNumber.equalsIgnoreCase(normalize(candidate.getUniversityRollNumber()))) matches++;
        return matches;
    }

    private int countNonBlank(String... values) {
        int count = 0;
        for (String value : values) if (!value.isBlank()) count++;
        return count;
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim();
    }
}
