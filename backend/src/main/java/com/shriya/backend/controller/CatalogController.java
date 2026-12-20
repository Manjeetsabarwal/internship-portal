package com.shriya.backend.controller;

import com.shriya.backend.entity.AcademicCollege;
import com.shriya.backend.entity.AcademicUniversity;
import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CatalogController {
    private final CatalogService catalogService;

    @GetMapping("/api/programs")
    public List<InternshipProgram> programs() { return catalogService.programs(); }

    @GetMapping("/api/catalog/universities")
    public List<AcademicUniversity> universities() { return catalogService.universities(); }

    @GetMapping("/api/catalog/colleges")
    public List<AcademicCollege> colleges(@RequestParam(required = false) String university) { return catalogService.colleges(university); }
}
