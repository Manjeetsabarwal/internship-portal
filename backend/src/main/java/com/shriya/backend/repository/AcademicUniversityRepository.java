package com.shriya.backend.repository;

import com.shriya.backend.entity.AcademicUniversity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AcademicUniversityRepository extends JpaRepository<AcademicUniversity, Long> {
    List<AcademicUniversity> findByActiveTrueOrderByNameAsc();
    java.util.Optional<AcademicUniversity> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}
