package com.shriya.backend.entity;

import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_registrations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StudentRegistration {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(unique = true) private String registrationNumber;
    @Column(nullable = false) private String fullName;
    @Column(nullable = false) private String email;
    private String phone;
    private String passwordHash;
    private String googleSubject;
    private String authProvider;
    private String universityName;
    private String collegeName;
    private String academicCourse;
    private String department;
    private String semester;
    private String academicSession;
    private String rollNumber;
    private String universityRollNumber;
    @Lob @Basic(fetch = FetchType.LAZY) private String consentLetterData;
    @Column(length = 20) private String workMode;
    @Column(length = 180) private String cafeName;
    @Column(length = 20) private String registrationSource;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "program_id", nullable = false) private InternshipProgram program;
    @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id") private User user;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private PaymentStatus paymentStatus;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private RegistrationStatus status;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private LocalDate completionDate;
    private LocalDate expiresAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
