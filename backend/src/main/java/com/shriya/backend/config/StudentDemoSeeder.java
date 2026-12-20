package com.shriya.backend.config;

import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.entity.User;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.InternshipProgramRepository;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import com.shriya.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@Order(1000)
@RequiredArgsConstructor
public class StudentDemoSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final StudentRegistrationRepository registrationRepository;
    private final InternshipProgramRepository programRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Value("${APP_DEMO_DATA_ENABLED:false}") private boolean enabled;
    @Value("${DEMO_STUDENT_EMAIL:}") private String email;
    @Value("${DEMO_STUDENT_PASSWORD:}") private String password;

    @Override
    public void run(String... args) {
        if (!enabled || email == null || email.isBlank() || password == null || password.length() < 10) return;
        if (userRepository.findByEmail(email).isPresent()) return;
        InternshipProgram program = programRepository.findByActiveTrueOrderByProviderAscTitleAsc().stream().findFirst().orElse(null);
        if (program == null) return;

        User user = userRepository.save(User.builder().fullName("Demo Student").email(email.trim().toLowerCase())
                .password(passwordEncoder.encode(password)).role(Role.STUDENT).createdAt(LocalDateTime.now()).build());
        StudentProfile profile = profileRepository.save(StudentProfile.builder().user(user).fullName(user.getFullName())
                .phone("9999999999").college("C. M. College, Darbhanga").degree("BCA").graduationYear(2027)
                .skills("Communication, teamwork").resumeUrl("").bio("Local preview student account")
                .universityName("Lalit Narayan Mithila University").academicCourse("BCA").department("Computer Applications")
                .semester("6").academicSession("2026-27").rollNumber("DEMO-001").registrationNumber("NCPL-MVA-DEMO-000001").build());
        LocalDate completion = LocalDate.now();
        registrationRepository.save(StudentRegistration.builder().registrationNumber(profile.getRegistrationNumber())
                .fullName(user.getFullName()).email(user.getEmail()).phone(profile.getPhone()).passwordHash(user.getPassword())
                .authProvider("DEMO").universityName(profile.getUniversityName()).collegeName(profile.getCollege())
                .academicCourse(profile.getAcademicCourse()).department(profile.getDepartment()).semester(profile.getSemester())
                .academicSession(profile.getAcademicSession()).rollNumber(profile.getRollNumber()).workMode("HYBRID")
                .program(program).user(user).paymentStatus(PaymentStatus.PAID).status(RegistrationStatus.ACTIVE)
                .completionDate(completion).expiresAt(completion.plusMonths(3)).createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build());
        System.out.println("Demo student account ready: " + email);
    }
}
