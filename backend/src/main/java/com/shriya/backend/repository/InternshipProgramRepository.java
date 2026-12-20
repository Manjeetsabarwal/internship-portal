package com.shriya.backend.repository;

import com.shriya.backend.entity.InternshipProgram;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InternshipProgramRepository extends JpaRepository<InternshipProgram, Long> {
    List<InternshipProgram> findByActiveTrueOrderByProviderAscTitleAsc();
    java.util.Optional<InternshipProgram> findByCode(String code);
    boolean existsByCode(String code);
}
