package com.shriya.backend.service;

import com.shriya.backend.dto.StudentSummaryResponse;
import com.shriya.backend.dto.DocumentResponse;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.repository.ApplicationRepository;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminStudentService {

    private final StudentProfileRepository studentRepository;

    private final ApplicationRepository applicationRepository;
    private final StudentRegistrationRepository registrationRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final DocumentService documentService;

    public List<StudentSummaryResponse> getAllStudents() {

        return studentRepository.findAll()

                .stream()

                .map(student -> StudentSummaryResponse.builder()

                        .id(student.getId())

                        .fullName(student.getFullName())

                        .email(student.getUser().getEmail())

                        .phone(student.getPhone())

                        .college(student.getCollege())

                        .degree(student.getDegree())

                        .graduationYear(student.getGraduationYear())

                        .skills(student.getSkills())

                        .bio(student.getBio())

                        .resumeUrl(student.getResumeUrl())

                        .applicationCount(

                                applicationRepository.countByStudentId(

                                        student.getId()

                                )

                        )

                        .build()

                )

                .toList();

    }

    public StudentSummaryResponse getStudent(Long id) {

        StudentProfile student = studentRepository.findById(id)

                .orElseThrow(() ->

                        new RuntimeException("Student not found"));

        return StudentSummaryResponse.builder()

                .id(student.getId())

                .fullName(student.getFullName())

                .email(student.getUser().getEmail())

                .phone(student.getPhone())

                .college(student.getCollege())

                .degree(student.getDegree())

                .graduationYear(student.getGraduationYear())

                .skills(student.getSkills())

                .bio(student.getBio())

                .resumeUrl(student.getResumeUrl())

                .applicationCount(

                        applicationRepository.countByStudentId(

                                student.getId()

                        )

                )

                .build();

    }

    @Transactional
    public void resetPassword(Long id, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) throw new IllegalArgumentException("Password must be at least 8 characters");
        StudentProfile student = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        String encoded = passwordEncoder.encode(newPassword);
        student.getUser().setPassword(encoded);
        registrationRepository.findByUserId(student.getUser().getId()).ifPresent(registration -> { registration.setPasswordHash(encoded); registrationRepository.save(registration); });
    }

    public DocumentResponse generateAcceptanceLetter(Long id) {
        StudentProfile student = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        if (registrationRepository.findByUserId(student.getUser().getId()).isEmpty()) throw new IllegalArgumentException("This student does not have an internship enrollment record");
        return documentService.generateAcceptance(student.getUser().getId());
    }

}
