package com.shriya.backend.repository;

import com.shriya.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByEmailIgnoreCase(String email);

    List<User> findAllByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmail(String email);

    @Query(value = "SELECT u.* FROM users u JOIN student_profiles p ON p.user_id = u.id WHERE regexp_replace(coalesce(p.phone, ''), '[^0-9]', '', 'g') = regexp_replace(:phone, '[^0-9]', '', 'g')", nativeQuery = true)
    List<User> findAllStudentUsersByNormalizedPhone(@Param("phone") String phone);

    @Query(value = """
            SELECT DISTINCT u.* FROM users u
            LEFT JOIN student_profiles p ON p.user_id = u.id
            WHERE (:email = '' OR lower(trim(coalesce(u.email, ''))) = lower(trim(:email)))
               OR (:phone = '' OR regexp_replace(coalesce(p.phone, ''), '[^0-9]', '', 'g') = regexp_replace(:phone, '[^0-9]', '', 'g'))
               OR (:rollNumber = '' OR lower(trim(coalesce(p.roll_number, ''))) = lower(trim(:rollNumber)))
            ORDER BY u.id DESC
            """, nativeQuery = true)
    List<User> findLegacyRecoveryCandidates(@Param("email") String email,
                                            @Param("phone") String phone,
                                            @Param("rollNumber") String rollNumber);
}
