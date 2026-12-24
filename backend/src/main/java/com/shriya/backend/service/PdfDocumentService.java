package com.shriya.backend.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfWriter;
import com.shriya.backend.entity.DocumentRecord;
import com.shriya.backend.entity.PortalSettings;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.DocumentType;
import com.shriya.backend.repository.DocumentRecordRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Service
public class PdfDocumentService {
    private final Path storageRoot;
    private final PortalSettingsService settingsService;
    private final DocumentRecordRepository documentRepository;
    private final String publicBaseUrl;

    public PdfDocumentService(@Value("${app.document-storage-dir}") String storageDir,
                              @Value("${app.public-base-url}") String publicBaseUrl,
                              PortalSettingsService settingsService,
                              DocumentRecordRepository documentRepository) {
        this.storageRoot = Paths.get(storageDir);
        this.publicBaseUrl = publicBaseUrl;
        this.settingsService = settingsService;
        this.documentRepository = documentRepository;
    }

    public String create(DocumentRecord record) throws Exception {
        StudentRegistration student = record.getRegistration();
        Files.createDirectories(storageRoot);
        Path output = storageRoot.resolve(record.getDocumentId() + ".pdf");
        PortalSettings settings = settingsService.get();
        boolean acceptance = record.getType() == DocumentType.ACCEPTANCE_LETTER;
        boolean mva = "MVA Trust".equalsIgnoreCase(provider(student));
        String template = acceptance
                ? (mva ? settings.getMvaLetterheadPath() : settings.getNcplLetterheadPath())
                : (mva ? firstNonBlank(settings.getMvaCertificateTemplatePath(), settings.getCertificateTemplatePath())
                       : firstNonBlank(settings.getNcplCertificateTemplatePath(), settings.getCertificateTemplatePath()));
        String configuredContent = acceptance
                ? (mva ? settings.getMvaAcceptanceContent() : settings.getNcplAcceptanceContent())
                : (mva ? settings.getMvaCertificateContent() : settings.getNcplCertificateContent());

        try (OutputStream stream = Files.newOutputStream(output)) {
            int topGap = settings.getLetterheadTopGapPoints() == null ? 150 : Math.max(48, settings.getLetterheadTopGapPoints());
            Document document = new Document(PageSize.A4, 50, 50, acceptance ? topGap : 48, 48);
            PdfWriter writer = PdfWriter.getInstance(document, stream);
            document.open();
            addLetterhead(writer, template);

            if (acceptance) {
                addAcceptanceLetter(document, record, student, configuredContent);
            } else {
                Font headingFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Font.NORMAL, new java.awt.Color(15, 23, 42));
                Paragraph heading = new Paragraph("INTERNSHIP COMPLETION CERTIFICATE", headingFont);
                heading.setAlignment(Element.ALIGN_CENTER);
                document.add(heading);
                document.add(new Paragraph("\n"));
                document.add(new Paragraph("This document is digitally issued by the NCPL + MVA Trust Internship Program.", FontFactory.getFont(FontFactory.HELVETICA, 10)));
                addConfiguredContent(document, configuredContent, defaultContent(false), variables(record, student));
                document.add(new Paragraph("\nStudent: " + student.getFullName(), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13)));
                document.add(new Paragraph("Organisation: " + provider(student), FontFactory.getFont(FontFactory.HELVETICA, 11)));
                document.add(new Paragraph("Internship topic: " + topic(student), FontFactory.getFont(FontFactory.HELVETICA, 11)));
                document.add(new Paragraph("Registration number: " + safe(student.getRegistrationNumber()), FontFactory.getFont(FontFactory.HELVETICA, 11)));
                document.add(new Paragraph("Work mode: " + safe(student.getWorkMode()), FontFactory.getFont(FontFactory.HELVETICA, 11)));
                document.add(new Paragraph("Issue date: " + record.getIssuedAt() + "    Valid until: " + record.getExpiresAt(), FontFactory.getFont(FontFactory.HELVETICA, 11)));
                addQr(document, record, settings);
            }
            document.close();
        }
        return output.toString();
    }

    private void addAcceptanceLetter(Document document, DocumentRecord record, StudentRegistration student, String configuredContent) throws Exception {
        Font title = FontFactory.getFont(FontFactory.TIMES_BOLD, 18, Font.NORMAL, java.awt.Color.BLACK);
        Paragraph heading = new Paragraph("INTERNSHIP ACCEPTANCE LETTER", title);
        heading.setAlignment(Element.ALIGN_CENTER);
        document.add(heading);
        document.add(new Paragraph("\n"));
        Font label = FontFactory.getFont(FontFactory.TIMES_BOLD, 11, Font.NORMAL, java.awt.Color.BLACK);
        Font text = FontFactory.getFont(FontFactory.TIMES, 11, Font.NORMAL, java.awt.Color.BLACK);
        document.add(new Paragraph("Letter No.          : " + letterNumber(student, record), label));
        document.add(new Paragraph("Reference No.      : " + referenceNumber(student, record), label));
        document.add(new Paragraph("Date                : " + record.getIssuedAt().format(DateTimeFormatter.ofPattern("dd / MM / yyyy")), label));
        document.add(new Paragraph("\nTo", text));
        addRecipientField(document, safe(student.getFullName()), text);
        addRecipientField(document, safe(student.getRegistrationNumber()), text);
        addRecipientField(document, safe(student.getCollegeName()), text);
        document.add(new Paragraph("\nDear Candidate,", text));
        String body = configuredContent == null || configuredContent.isBlank() ? "We are pleased to accept your application and offer you internship at our organization.\nOur Organization Satisfy all the requirement as provided in the “LNMU Guidelines for Undergraduate Programmes.”\n\nWe appreciate your interest in our organization." : replaceVariables(configuredContent, variables(record, student));
        for (String line : body.split("\\R")) if (!line.isBlank()) document.add(new Paragraph(line, text));
        document.add(new Paragraph("\nThank You.", text));
        addQr(document, record, settingsService.get());
    }

    private void addRecipientField(Document document, String value, Font text) throws Exception {
        Paragraph field = new Paragraph();
        Chunk underlined = new Chunk(value, text);
        underlined.setUnderline(0.6f, -1.5f);
        field.add(underlined);
        document.add(field);
    }

    private void addQr(Document document, DocumentRecord record, PortalSettings settings) throws Exception {
        PdfPTable qrBlock = new PdfPTable(1);
        qrBlock.setWidthPercentage(30);
        qrBlock.setHorizontalAlignment(Element.ALIGN_RIGHT);
        PdfPCell qrCell = new PdfPCell();
        qrCell.setBorder(Rectangle.NO_BORDER);
        Image qr = Image.getInstance(qrPng(record));
        qr.scaleAbsolute(105, 105);
        qr.setAlignment(Element.ALIGN_CENTER);
        qrCell.addElement(qr);
        qrBlock.addCell(qrCell);
        PdfPCell caption = new PdfPCell(new Phrase("Scan to verify: " + settings.getPortalName(), FontFactory.getFont(FontFactory.HELVETICA, 8)));
        caption.setBorder(Rectangle.NO_BORDER);
        caption.setHorizontalAlignment(Element.ALIGN_CENTER);
        qrBlock.addCell(caption);
        document.add(new Paragraph("\n"));
        document.add(qrBlock);
    }

    private String defaultContent(boolean acceptance) {
        return acceptance
                ? "We are pleased to accept ${studentName} for the internship topic ${topic} with ${organization}. The internship will be undertaken in ${workMode} mode."
                : "This is to certify that ${studentName} has successfully completed the ${topic} internship with ${organization} in ${workMode} mode.";
    }

    private void addConfiguredContent(Document document, String content, String fallback, Map<String, String> variables) throws Exception {
        String resolved = (content == null || content.isBlank()) ? fallback : content;
        resolved = replaceVariables(resolved, variables);
        for (String line : resolved.split("\\R")) {
            if (!line.isBlank()) document.add(new Paragraph(line, FontFactory.getFont(FontFactory.HELVETICA, 11)));
        }
    }

    private Map<String, String> variables(DocumentRecord record, StudentRegistration student) {
        String allotmentId = record.getType() == DocumentType.ACCEPTANCE_LETTER
                ? record.getDocumentId()
                : documentRepository.findByRegistrationIdAndType(student.getId(), DocumentType.ACCEPTANCE_LETTER)
                .map(DocumentRecord::getDocumentId).orElse("");
        String issueDate = record.getIssuedAt() == null ? "" : record.getIssuedAt().format(DateTimeFormatter.ISO_DATE);
        return Map.ofEntries(
                Map.entry("${studentName}", safe(student.getFullName())),
                Map.entry("${email}", safe(student.getEmail())),
                Map.entry("${registrationNumber}", safe(student.getRegistrationNumber())),
                Map.entry("${university}", safe(student.getUniversityName())),
                Map.entry("${college}", safe(student.getCollegeName())),
                Map.entry("${academicCourse}", safe(student.getAcademicCourse())),
                Map.entry("${department}", safe(student.getDepartment())),
                Map.entry("${semester}", safe(student.getSemester())),
                Map.entry("${academicSession}", safe(student.getAcademicSession())),
                Map.entry("${rollNumber}", safe(student.getRollNumber())),
                Map.entry("${universityRollNumber}", safe(student.getUniversityRollNumber())),
                Map.entry("${referenceNumber}", referenceNumber(student, record)),
                Map.entry("${letterNumber}", letterNumber(student, record)),
                Map.entry("${organization}", provider(student)),
                Map.entry("${topic}", topic(student)),
                Map.entry("${workMode}", safe(student.getWorkMode())),
                Map.entry("${issueDate}", issueDate),
                Map.entry("${allotmentLetterId}", allotmentId),
                Map.entry("${documentId}", record.getDocumentId()),
                Map.entry("${verificationUrl}", verificationUrl(record))
        );
    }

    private String topicCode(StudentRegistration student) {
        String code = student.getProgram() == null ? "" : safe(student.getProgram().getCode());
        if (code.isBlank()) return "XX";
        String value = code.contains("-") ? code.substring(code.lastIndexOf("-") + 1) : code;
        return value.length() >= 2 ? value.substring(0, 2).toUpperCase() : value.toUpperCase();
    }
    private String registrationDigits(StudentRegistration student) {
        String digits = safe(student.getRegistrationNumber()).replaceAll("\\D", "");
        return digits.length() > 5 ? digits.substring(digits.length() - 5) : digits;
    }
    private String referenceNumber(StudentRegistration student, DocumentRecord record) { return "INT/" + topicCode(student) + "/" + registrationDigits(student) + "/" + record.getIssuedAt().format(DateTimeFormatter.ofPattern("yyMMdd")); }
    private String letterNumber(StudentRegistration student, DocumentRecord record) { return registrationDigits(student) + "/" + record.getIssuedAt().format(DateTimeFormatter.ofPattern("yydd")) + "-" + topicCode(student) + "/INT-NCPL"; }

    private String replaceVariables(String text, Map<String, String> variables) {
        String result = text;
        for (Map.Entry<String, String> variable : variables.entrySet()) result = result.replace(variable.getKey(), variable.getValue());
        return result;
    }

    private String safe(String value) { return value == null ? "" : value; }

    private String provider(StudentRegistration student) {
        if (student != null && student.getProgram() != null && !safe(student.getProgram().getProvider()).isBlank()) {
            return student.getProgram().getProvider();
        }
        return "NCPL + MVA Trust";
    }

    private String topic(StudentRegistration student) {
        if (student != null && student.getProgram() != null && !safe(student.getProgram().getTitle()).isBlank()) {
            return student.getProgram().getTitle();
        }
        return firstNonBlank(student == null ? null : student.getAcademicCourse(), "Internship Programme");
    }

    private String firstNonBlank(String primary, String fallback) { return primary == null || primary.isBlank() ? fallback : primary; }

    private void addLetterhead(PdfWriter writer, String template) {
        if (template == null || template.isBlank()) return;
        try {
            Path path = Paths.get(template);
            if (!Files.exists(path)) return;
            Image image = Image.getInstance(Files.readAllBytes(path));
            image.scaleAbsolute(PageSize.A4.getWidth(), PageSize.A4.getHeight());
            image.setAbsolutePosition(0, 0);
            PdfContentByte under = writer.getDirectContentUnder();
            under.addImage(image);
        } catch (Exception ignored) { }
    }

    private byte[] qrPng(DocumentRecord record) throws Exception {
        BitMatrix matrix = new QRCodeWriter().encode(verificationUrl(record), BarcodeFormat.QR_CODE, 260, 260);
        BufferedImage image = MatrixToImageWriter.toBufferedImage(matrix);
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(image, "PNG", output);
        return output.toByteArray();
    }

    private String verificationUrl(DocumentRecord record) {
        String base = requestOrigin();
        if (base == null || base.isBlank()) base = publicBaseUrl;
        base = base == null ? "" : base.trim().replaceAll("/+$", "");
        if (base.endsWith("/api")) base = base.substring(0, base.length() - 4);
        return base + "/verify/" + record.getDocumentId();
    }

    private String requestOrigin() {
        Object attributes = RequestContextHolder.getRequestAttributes();
        if (!(attributes instanceof ServletRequestAttributes servletAttributes)) return null;
        HttpServletRequest request = servletAttributes.getRequest();
        String origin = request.getHeader("Origin");
        if (origin == null || origin.isBlank()) {
            String referer = request.getHeader("Referer");
            if (referer != null && !referer.isBlank()) {
                try {
                    java.net.URI uri = java.net.URI.create(referer);
                    origin = uri.getScheme() + "://" + uri.getAuthority();
                } catch (IllegalArgumentException ignored) { }
            }
        }
        return origin != null && origin.matches("https?://[^\\s/]+(?::\\d+)?") ? origin : null;
    }
}
