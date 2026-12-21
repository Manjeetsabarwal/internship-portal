package com.shriya.backend.controller;

import com.shriya.backend.dto.DocumentResponse;
import com.shriya.backend.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {
    private final DocumentService service;

    @PostMapping("/acceptance/{userId}")
    public DocumentResponse acceptance(@PathVariable Long userId) { return service.generateAcceptance(userId); }

    @PostMapping("/acceptance/{userId}/regenerate")
    public DocumentResponse regenerateAcceptance(@PathVariable Long userId) { return service.regenerateAcceptance(userId); }

    @GetMapping("/my/{userId}")
    public List<DocumentResponse> mine(@PathVariable Long userId) { return service.myDocuments(userId); }

    @GetMapping("/verify/{documentId}")
    public DocumentResponse verify(@PathVariable String documentId) { return service.verify(documentId); }

    @GetMapping("/download/{documentId}")
    public ResponseEntity<Resource> download(@PathVariable String documentId) {
        Resource resource = service.resource(documentId);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + documentId + ".pdf\"").body(resource);
    }
}
