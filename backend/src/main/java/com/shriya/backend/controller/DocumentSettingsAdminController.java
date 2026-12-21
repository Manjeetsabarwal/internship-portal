package com.shriya.backend.controller;

import com.shriya.backend.entity.PortalSettings;
import com.shriya.backend.service.PortalSettingsService;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/document-settings")
@RequiredArgsConstructor
public class DocumentSettingsAdminController {
    private final PortalSettingsService settingsService;

    @GetMapping
    public Response get() {
        PortalSettings s = settingsService.get();
        return Response.from(s);
    }

    @PutMapping
    public Response update(@RequestBody Request request) {
        PortalSettings s = settingsService.get();
        s.setMvaAcceptanceContent(request.getMvaAcceptanceContent());
        s.setNcplAcceptanceContent(request.getNcplAcceptanceContent());
        s.setMvaCertificateContent(request.getMvaCertificateContent());
        s.setNcplCertificateContent(request.getNcplCertificateContent());
        s.setLetterheadTopGapPoints(request.getLetterheadTopGapPoints());
        settingsService.save(s);
        return Response.from(s);
    }

    @Getter
    @Setter
    public static class Request {
        private String mvaAcceptanceContent;
        private String ncplAcceptanceContent;
        private String mvaCertificateContent;
        private String ncplCertificateContent;
        private Integer letterheadTopGapPoints;
    }

    @Getter
    @Setter
    public static class Response extends Request {
        private String mvaLetterheadPath;
        private String ncplLetterheadPath;
        private String mvaCertificateTemplatePath;
        private String ncplCertificateTemplatePath;
        private List<String> variables;

        static Response from(PortalSettings s) {
            Response response = new Response();
            response.setMvaAcceptanceContent(s.getMvaAcceptanceContent());
            response.setNcplAcceptanceContent(s.getNcplAcceptanceContent());
            response.setMvaCertificateContent(s.getMvaCertificateContent());
            response.setNcplCertificateContent(s.getNcplCertificateContent());
            response.setLetterheadTopGapPoints(s.getLetterheadTopGapPoints());
            response.setMvaLetterheadPath(s.getMvaLetterheadPath());
            response.setNcplLetterheadPath(s.getNcplLetterheadPath());
            response.setMvaCertificateTemplatePath(s.getMvaCertificateTemplatePath());
            response.setNcplCertificateTemplatePath(s.getNcplCertificateTemplatePath());
            response.setVariables(List.of("${studentName}", "${email}", "${registrationNumber}", "${university}", "${college}", "${academicCourse}", "${universityRollNumber}", "${department}", "${semester}", "${academicSession}", "${rollNumber}", "${organization}", "${topic}", "${workMode}", "${referenceNumber}", "${letterNumber}", "${issueDate}", "${allotmentLetterId}", "${documentId}", "${verificationUrl}"));
            return response;
        }
    }
}
