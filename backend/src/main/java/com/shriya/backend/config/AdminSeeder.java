package com.shriya.backend.config;

import com.shriya.backend.entity.User;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Value;

@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    @Value("${ADMIN_EMAIL:}") private String configuredEmail;
    @Value("${ADMIN_PASSWORD:}") private String configuredPassword;

    @Override
    public void run(String... args) {

        if (configuredEmail == null || configuredEmail.isBlank() || configuredPassword == null || configuredPassword.length() < 10) {
            System.out.println("Admin seeding skipped: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ chars) in the deployment environment.");
            return;
        }
        String email = configuredEmail;
        String password = configuredPassword;

        User admin = userRepository.findByEmail(email)
                .orElse(
                        User.builder()
                                .fullName("Admin")
                                .email(email)
                                .role(Role.ADMIN)
                                .createdAt(LocalDateTime.now())
                                .build()
                );

        // Treat deployment environment credentials as the source of truth so
        // an administrator can rotate or recover access without touching SQL.
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);

        userRepository.save(admin);

        System.out.println("Admin account ready");
    }
}
