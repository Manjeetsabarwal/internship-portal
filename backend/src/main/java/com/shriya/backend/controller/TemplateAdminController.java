package com.shriya.backend.controller;

import com.shriya.backend.entity.PortalSettings;
import com.shriya.backend.service.PortalSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/admin/documents/templates")
@RequiredArgsConstructor
public class TemplateAdminController {
    private final PortalSettingsService settingsService;
    @Value("${app.document-storage-dir}") private String storageDir;

    @PostMapping("/{type}")
    public String upload(@PathVariable String type, @RequestParam("file") MultipartFile file) throws Exception {
        if (!type.equalsIgnoreCase("mva") && !type.equalsIgnoreCase("ncpl") && !type.equalsIgnoreCase("certificate")
                && !type.equalsIgnoreCase("mva-certificate") && !type.equalsIgnoreCase("ncpl-certificate")) throw new IllegalArgumentException("Unknown template type");
        if (file.isEmpty() || !file.getContentType().startsWith("image/")) throw new IllegalArgumentException("Upload a letterhead image");
        Path dir = Paths.get(storageDir, "templates"); Files.createDirectories(dir);
        Path target = dir.resolve(type.toLowerCase() + "-template-" + System.currentTimeMillis() + "." + extension(file.getOriginalFilename())); file.transferTo(target);
        PortalSettings settings = settingsService.get();
        if (type.equalsIgnoreCase("mva")) settings.setMvaLetterheadPath(target.toString());
        else if (type.equalsIgnoreCase("ncpl")) settings.setNcplLetterheadPath(target.toString());
        else if (type.equalsIgnoreCase("mva-certificate")) settings.setMvaCertificateTemplatePath(target.toString());
        else if (type.equalsIgnoreCase("ncpl-certificate")) settings.setNcplCertificateTemplatePath(target.toString());
        else { settings.setCertificateTemplatePath(target.toString()); settings.setMvaCertificateTemplatePath(target.toString()); settings.setNcplCertificateTemplatePath(target.toString()); }
        settingsService.save(settings);
        return target.toString();
    }

    private String extension(String name) { if (name == null || !name.contains(".")) return "png"; return name.substring(name.lastIndexOf('.') + 1).replaceAll("[^a-zA-Z0-9]", ""); }
}
