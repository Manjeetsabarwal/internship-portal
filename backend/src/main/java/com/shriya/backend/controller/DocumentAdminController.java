package com.shriya.backend.controller;

import com.shriya.backend.dto.DocumentBatchResponse;
import com.shriya.backend.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/documents")
@RequiredArgsConstructor
public class DocumentAdminController {
    private final DocumentService service;

    @PostMapping("/certificates/generate")
    public DocumentBatchResponse generateCertificates() { return service.startCertificateBatch(); }

    @GetMapping("/batches/{id}")
    public DocumentBatchResponse batch(@PathVariable Long id) { return service.batch(id); }
}
