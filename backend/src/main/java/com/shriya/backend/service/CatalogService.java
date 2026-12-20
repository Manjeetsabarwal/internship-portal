package com.shriya.backend.service;

import com.shriya.backend.entity.AcademicCollege;
import com.shriya.backend.entity.AcademicUniversity;
import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.repository.AcademicCollegeRepository;
import com.shriya.backend.repository.AcademicUniversityRepository;
import com.shriya.backend.repository.InternshipProgramRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class CatalogService {
    private final InternshipProgramRepository programRepository;
    private final AcademicUniversityRepository universityRepository;
    private final AcademicCollegeRepository collegeRepository;

    public List<InternshipProgram> programs() {
        return programRepository.findByActiveTrueOrderByProviderAscTitleAsc();
    }

    public List<InternshipProgram> programsIncludingInactive() {
        return programRepository.findAll(org.springframework.data.domain.Sort.by("provider", "title"));
    }

    public List<AcademicUniversity> universities() {
        return universityRepository.findByActiveTrueOrderByNameAsc();
    }

    public List<AcademicCollege> colleges(String university) {
        if (university == null || university.isBlank()) return collegeRepository.findByActiveTrueOrderByNameAsc();
        return collegeRepository.findByUniversityNameIgnoreCaseAndActiveTrueOrderByNameAsc(university);
    }

    public AcademicUniversity addUniversity(String name) {
        return universityRepository.findByNameIgnoreCase(name).orElseGet(() -> universityRepository.save(
                AcademicUniversity.builder().name(name.trim()).active(true).build()));
    }

    public AcademicCollege addCollege(String name, String universityName) {
        return collegeRepository.save(AcademicCollege.builder().name(name.trim()).universityName(universityName.trim()).active(true).build());
    }

    public InternshipProgram addProgram(String provider, String title, String description, String code) {
        String safeProvider = provider == null || provider.isBlank() ? "MVA Trust" : provider.trim();
        if (!safeProvider.equalsIgnoreCase("MVA Trust") && !safeProvider.equalsIgnoreCase("NCPL")) {
            throw new IllegalArgumentException("Provider must be MVA Trust or NCPL");
        }
        String safeTitle = title == null ? "" : title.trim();
        if (safeTitle.isBlank()) throw new IllegalArgumentException("Topic title is required");
        String safeCode = code == null || code.isBlank()
                ? safeProvider.replaceAll("[^A-Za-z0-9]", "").toUpperCase() + "-" + System.currentTimeMillis()
                : code.trim().toUpperCase().replaceAll("[^A-Z0-9_-]", "-");
        if (programRepository.existsByCode(safeCode)) throw new IllegalArgumentException("Topic code already exists");
        return programRepository.save(InternshipProgram.builder().code(safeCode).provider(safeProvider).title(safeTitle)
                .description(description == null ? "" : description.trim()).active(true).createdAt(LocalDateTime.now()).build());
    }

    public InternshipProgram updateProgram(Long id, String provider, String title, String description) {
        InternshipProgram program = programRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Topic not found"));
        program.setProvider(provider.trim());
        program.setTitle(title.trim());
        program.setDescription(description == null ? "" : description.trim());
        return programRepository.save(program);
    }

    public void archiveProgram(Long id) {
        InternshipProgram program = programRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Topic not found"));
        program.setActive(false);
        programRepository.save(program);
    }
}
