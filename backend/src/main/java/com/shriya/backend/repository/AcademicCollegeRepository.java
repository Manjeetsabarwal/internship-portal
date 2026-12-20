package com.shriya.backend.repository;

import com.shriya.backend.entity.AcademicCollege;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AcademicCollegeRepository extends JpaRepository<AcademicCollege, Long> {
    List<AcademicCollege> findByActiveTrueOrderByNameAsc();
    List<AcademicCollege> findByUniversityNameIgnoreCaseAndActiveTrueOrderByNameAsc(String universityName);
    java.util.Optional<AcademicCollege> findByNameIgnoreCaseAndUniversityNameIgnoreCase(String name, String universityName);
}
