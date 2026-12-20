package com.shriya.backend.controller;

import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.service.CatalogService;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/catalog")
@RequiredArgsConstructor
public class CatalogAdminController {
    private final CatalogService catalogService;

    @GetMapping("/programs")
    public List<InternshipProgram> programs() { return catalogService.programsIncludingInactive(); }

    @PostMapping("/programs")
    public InternshipProgram create(@RequestBody ProgramRequest request) {
        return catalogService.addProgram(request.getProvider(), request.getTitle(), request.getDescription(), request.getCode());
    }

    @PutMapping("/programs/{id}")
    public InternshipProgram update(@PathVariable Long id, @RequestBody ProgramRequest request) {
        return catalogService.updateProgram(id, request.getProvider(), request.getTitle(), request.getDescription());
    }

    @DeleteMapping("/programs/{id}")
    public void archive(@PathVariable Long id) { catalogService.archiveProgram(id); }

    @Getter
    @Setter
    public static class ProgramRequest {
        private String provider;
        private String title;
        private String description;
        private String code;
    }
}
