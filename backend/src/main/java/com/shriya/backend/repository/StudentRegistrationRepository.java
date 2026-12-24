package com.shriya.backend.repository;

import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRegistrationRepository extends JpaRepository<StudentRegistration, Long> {
    Optional<StudentRegistration> findByEmailIgnoreCase(String email);
    List<StudentRegistration> findAllByEmailIgnoreCase(String email);
    Optional<StudentRegistration> findByRegistrationNumberIgnoreCase(String registrationNumber);
    Optional<StudentRegistration> findByUniversityRollNumberIgnoreCase(String universityRollNumber);
    Optional<StudentRegistration> findByPhone(String phone);
    Optional<StudentRegistration> findByRazorpayOrderId(String orderId);
    Optional<StudentRegistration> findByUserId(Long userId);
    List<StudentRegistration> findByStatusAndPaymentStatus(RegistrationStatus status, PaymentStatus paymentStatus, Pageable pageable);
    List<StudentRegistration> findByStatus(RegistrationStatus status);
}
