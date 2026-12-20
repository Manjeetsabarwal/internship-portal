package com.shriya.backend.service;

import com.shriya.backend.entity.PortalSettings;
import com.shriya.backend.repository.PortalSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PortalSettingsService {
    private final PortalSettingsRepository repository;

    public PortalSettings get() {
        PortalSettings settings = repository.findById(1L)
                .orElseGet(() -> repository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                        .stream()
                        .findFirst()
                        .orElseGet(() -> repository.save(defaults())));
        return ensureDocumentDefaults(settings);
    }

    public PortalSettings save(PortalSettings settings) { return repository.save(settings); }

    private PortalSettings ensureDocumentDefaults(PortalSettings settings) {
        boolean changed = false;
        if (settings.getMvaAcceptanceContent() == null || settings.getMvaAcceptanceContent().isBlank()) {
            settings.setMvaAcceptanceContent(defaultAcceptance()); changed = true;
        }
        if (settings.getNcplAcceptanceContent() == null || settings.getNcplAcceptanceContent().isBlank()) {
            settings.setNcplAcceptanceContent(defaultAcceptance()); changed = true;
        }
        if (settings.getMvaCertificateContent() == null || settings.getMvaCertificateContent().isBlank()) {
            settings.setMvaCertificateContent(defaultCertificate()); changed = true;
        }
        if (settings.getNcplCertificateContent() == null || settings.getNcplCertificateContent().isBlank()) {
            settings.setNcplCertificateContent(defaultCertificate()); changed = true;
        }
        return changed ? repository.save(settings) : settings;
    }

    private String defaultAcceptance() { return "We are pleased to accept ${studentName} for the internship topic ${topic} with ${organization}. The internship will be undertaken in ${workMode} mode."; }
    private String defaultCertificate() { return "This is to certify that ${studentName} has successfully completed the ${topic} internship with ${organization} in ${workMode} mode."; }

    private PortalSettings defaults() {
        return PortalSettings.builder()
                .portalName("NCPL + MVA Trust Internship Program")
                .supportEmail("support@example.org")
                .maxApplications(1)
                .internshipDuration("60–120 engagement hours")
                .emailNotifications(true)
                .registrationAlerts(true)
                .internshipAlerts(true)
                .weeklyReports(false)
                .darkMode(false)
                .sessionTimeout(30)
                .applicationFeePaise(0L)
                .razorpayMode("SANDBOX")
                .sessionName("2026–27")
                .mvaAcceptanceContent("We are pleased to accept ${studentName} for the internship topic ${topic} with ${organization}. The internship will be undertaken in ${workMode} mode.")
                .ncplAcceptanceContent("We are pleased to accept ${studentName} for the internship topic ${topic} with ${organization}. The internship will be undertaken in ${workMode} mode.")
                .mvaCertificateContent("This is to certify that ${studentName} has successfully completed the ${topic} internship with ${organization} in ${workMode} mode.")
                .ncplCertificateContent("This is to certify that ${studentName} has successfully completed the ${topic} internship with ${organization} in ${workMode} mode.")
                .build();
    }
}
