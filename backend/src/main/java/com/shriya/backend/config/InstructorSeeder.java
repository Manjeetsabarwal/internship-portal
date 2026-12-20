package com.shriya.backend.config;

import com.shriya.backend.entity.User;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class InstructorSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Value("${INSTRUCTOR_EMAIL:}")
    private String configuredEmail;

    @Value("${INSTRUCTOR_PASSWORD:}")
    private String configuredPassword;

    @Override
    public void run(String... args) {
        if (configuredEmail == null || configuredEmail.isBlank()
                || configuredPassword == null || configuredPassword.length() < 10) {
            System.out.println("Instructor seeding skipped: set INSTRUCTOR_EMAIL and INSTRUCTOR_PASSWORD (10+ chars) in the deployment environment.");
            return;
        }

        User instructor = userRepository.findByEmail(configuredEmail)
                .orElseGet(() -> User.builder()
                        .fullName("Internship Instructor")
                        .email(configuredEmail)
                        .role(Role.INSTRUCTOR)
                        .createdAt(LocalDateTime.now())
                        .build());

        // Keep the seeded instructor password aligned with the deployment
        // environment, allowing a simple credential rotation on redeploy.
        instructor.setPassword(passwordEncoder.encode(configuredPassword));
        instructor.setRole(Role.INSTRUCTOR);
        userRepository.save(instructor);
        System.out.println("Instructor account ready");
    }
}
