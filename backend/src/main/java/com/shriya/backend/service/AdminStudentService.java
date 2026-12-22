package com.shriya.backend.service;

import com.shriya.backend.dto.StudentSummaryResponse;
import com.shriya.backend.dto.DocumentResponse;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.repository.ApplicationRepository;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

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

                .stream().map(this::summary)

                .toList();

    }

    public StudentSummaryResponse getStudent(Long id) {

        StudentProfile student = studentRepository.findById(id)

                .orElseThrow(() ->

                        new RuntimeException("Student not found"));

        return summary(student);

    }

    @Transactional
    public void resetPassword(Long id, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) throw new IllegalArgumentException("Password must be at least 8 characters");
        StudentProfile student = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        String encoded = passwordEncoder.encode(newPassword);
        student.getUser().setPassword(encoded);
        registrationFor(student).ifPresent(registration -> { registration.setPasswordHash(encoded); if (registration.getUser() != null) registration.getUser().setPassword(encoded); registrationRepository.save(registration); });
    }

    @Transactional
    public DocumentResponse generateAcceptanceLetter(Long id) {
        StudentProfile student = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        StudentRegistration registration = registrationFor(student).orElseThrow(() -> new IllegalArgumentException("This student does not have an internship enrollment record"));
        if (registration.getUser() == null) { registration.setUser(student.getUser()); registrationRepository.save(registration); }
        return documentService.generateAcceptance(registration.getUser().getId());
    }

    private StudentSummaryResponse summary(StudentProfile student) {
        StudentRegistration registration = registrationFor(student).orElse(null);
        return StudentSummaryResponse.builder().id(student.getId()).userId(student.getUser().getId())
                .fullName(first(registration == null ? null : registration.getFullName(), student.getFullName()))
                .email(student.getUser().getEmail()).phone(first(registration == null ? null : registration.getPhone(), student.getPhone()))
                .college(first(registration == null ? null : registration.getCollegeName(), student.getCollege()))
                .degree(first(registration == null ? null : registration.getAcademicCourse(), student.getDegree()))
                .graduationYear(student.getGraduationYear()).skills(student.getSkills()).bio(student.getBio()).resumeUrl(student.getResumeUrl())
                .applicationCount(applicationRepository.countByStudentId(student.getId()))
                .universityName(registration == null ? student.getUniversityName() : registration.getUniversityName())
                .academicCourse(registration == null ? student.getAcademicCourse() : registration.getAcademicCourse())
                .department(registration == null ? student.getDepartment() : registration.getDepartment())
                .semester(registration == null ? student.getSemester() : registration.getSemester())
                .academicSession(registration == null ? student.getAcademicSession() : registration.getAcademicSession())
                .rollNumber(registration == null ? student.getRollNumber() : registration.getRollNumber())
                .universityRollNumber(registration == null ? null : registration.getUniversityRollNumber())
                .registrationNumber(registration == null ? student.getRegistrationNumber() : registration.getRegistrationNumber())
                .paymentStatus(registration == null || registration.getPaymentStatus() == null ? null : registration.getPaymentStatus().name())
                .registrationStatus(registration == null || registration.getStatus() == null ? null : registration.getStatus().name())
                .programTitle(registration == null || registration.getProgram() == null ? null : registration.getProgram().getTitle())
                .programProvider(registration == null || registration.getProgram() == null ? null : registration.getProgram().getProvider()).build();
    }

    private Optional<StudentRegistration> registrationFor(StudentProfile student) {
        Optional<StudentRegistration> byUser = registrationRepository.findByUserId(student.getUser().getId());
        if (byUser.isPresent()) return byUser;
        Optional<StudentRegistration> byEmail = registrationRepository.findByEmailIgnoreCase(student.getUser().getEmail());
        if (byEmail.isPresent()) return byEmail;
        return student.getPhone() == null || student.getPhone().isBlank()
                ? Optional.empty()
                : registrationRepository.findByPhone(student.getPhone());
    }

    private String first(String primary, String fallback) { return primary == null || primary.isBlank() ? fallback : primary; }

}
