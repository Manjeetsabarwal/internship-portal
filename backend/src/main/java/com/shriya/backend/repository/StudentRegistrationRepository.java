package com.shriya.backend.repository;

import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRegistrationRepository extends JpaRepository<StudentRegistration, Long> {
    Optional<StudentRegistration> findByEmailIgnoreCase(String email);
    List<StudentRegistration> findAllByEmailIgnoreCase(String email);
    Optional<StudentRegistration> findByRegistrationNumberIgnoreCase(String registrationNumber);
    Optional<StudentRegistration> findByUniversityRollNumberIgnoreCase(String universityRollNumber);
    Optional<StudentRegistration> findByPhone(String phone);
    @Query(value = "SELECT * FROM student_registrations WHERE regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') = regexp_replace(:phone, '[^0-9]', '', 'g')", nativeQuery = true)
    List<StudentRegistration> findAllByNormalizedPhone(@Param("phone") String phone);
    @Query(value = """
            SELECT * FROM student_registrations
            WHERE (:email = '' OR lower(trim(coalesce(email, ''))) = lower(trim(:email)))
               OR (:phone = '' OR regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') = regexp_replace(:phone, '[^0-9]', '', 'g'))
               OR (:rollNumber = '' OR lower(trim(coalesce(roll_number, ''))) = lower(trim(:rollNumber)))
               OR (:universityRollNumber = '' OR lower(trim(coalesce(university_roll_number, ''))) = lower(trim(:universityRollNumber)))
            ORDER BY updated_at DESC NULLS LAST, id DESC
            """, nativeQuery = true)
    List<StudentRegistration> findRecoveryCandidates(@Param("email") String email,
                                                     @Param("phone") String phone,
                                                     @Param("rollNumber") String rollNumber,
                                                     @Param("universityRollNumber") String universityRollNumber);
    Optional<StudentRegistration> findByRazorpayOrderId(String orderId);
    Optional<StudentRegistration> findByUserId(Long userId);
    List<StudentRegistration> findByStatusAndPaymentStatus(RegistrationStatus status, PaymentStatus paymentStatus, Pageable pageable);
    List<StudentRegistration> findByStatus(RegistrationStatus status);
}
