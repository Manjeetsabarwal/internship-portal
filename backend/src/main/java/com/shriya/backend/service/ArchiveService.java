package com.shriya.backend.service;

import com.shriya.backend.entity.DocumentRecord;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.repository.DocumentRecordRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.ByteArrayOutputStream;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class ArchiveService {
    private final StudentRegistrationRepository registrationRepository;
    private final DocumentRecordRepository documentRepository;

    @Transactional(readOnly = true)
    public byte[] exportStudents() throws Exception {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Student archive");
            String[] headers = {"registration_id", "registration_number", "full_name", "email", "phone", "university", "college", "academic_course", "department", "semester", "academic_session", "roll_number", "internship_organisation", "internship_topic", "work_mode", "registration_source", "cafe_name", "payment_status", "account_status", "razorpay_payment_id", "completion_date", "expires_at", "created_at", "document_ids", "password_status"};
            writeRow(sheet.createRow(0), headers);
            List<StudentRegistration> registrations = registrationRepository.findAll(); int rowNumber = 1;
            for (StudentRegistration r : registrations) {
                String documentIds = String.join(",", documentRepository.findByRegistrationIdOrderByCreatedAtDesc(r.getId()).stream().map(DocumentRecord::getDocumentId).toList());
                writeRow(sheet.createRow(rowNumber++), new String[]{String.valueOf(r.getId()), r.getRegistrationNumber(), r.getFullName(), r.getEmail(), r.getPhone(), r.getUniversityName(), r.getCollegeName(), r.getAcademicCourse(), r.getDepartment(), r.getSemester(), r.getAcademicSession(), r.getRollNumber(), r.getProgram() == null ? "" : r.getProgram().getProvider(), r.getProgram() == null ? "" : r.getProgram().getTitle(), r.getWorkMode(), r.getRegistrationSource(), r.getCafeName(), String.valueOf(r.getPaymentStatus()), String.valueOf(r.getStatus()), r.getRazorpayPaymentId(), String.valueOf(r.getCompletionDate()), String.valueOf(r.getExpiresAt()), String.valueOf(r.getCreatedAt()), documentIds, "HASHED_ONLY_RESET_VIA_VERIFICATION"});
            }
            for (int i = 0; i < headers.length; i++) sheet.autoSizeColumn(i);
            workbook.write(output); return output.toByteArray();
        }
    }

    /**
     * Builds the cafe/seller ledger from paid active registrations. The database
     * remains the append-only source of truth; the workbook is generated on
     * demand so concurrent registrations cannot corrupt a shared file.
     */
    @Transactional(readOnly = true)
    public byte[] exportCafeRegistrations() throws Exception {
        List<StudentRegistration> registrations = registrationRepository.findAll().stream()
                .filter(this::isPaidCafeRegistration)
                .sorted(Comparator.comparing(this::cafeLabel, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(StudentRegistration::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                        .thenComparing(StudentRegistration::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();

        Map<String, List<StudentRegistration>> byCafe = registrations.stream()
                .collect(Collectors.groupingBy(this::cafeLabel, () -> new java.util.TreeMap<>(String.CASE_INSENSITIVE_ORDER), Collectors.toList()));

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            Sheet detail = workbook.createSheet("Cafe registrations");
            String[] detailHeaders = {"cafe_name", "registration_id", "registration_number", "student_name", "email", "phone", "university", "college", "academic_course", "department", "semester", "internship_organisation", "internship_topic", "work_mode", "payment_status", "account_status", "registered_at", "payment_id"};
            writeRow(detail.createRow(0), detailHeaders);
            int detailRow = 1;
            for (StudentRegistration registration : registrations) {
                writeRow(detail.createRow(detailRow++), new String[]{
                        cafeLabel(registration), value(registration.getId()), value(registration.getRegistrationNumber()), value(registration.getFullName()),
                        value(registration.getEmail()), value(registration.getPhone()), value(registration.getUniversityName()), value(registration.getCollegeName()),
                        value(registration.getAcademicCourse()), value(registration.getDepartment()), value(registration.getSemester()),
                        registration.getProgram() == null ? "" : value(registration.getProgram().getProvider()),
                        registration.getProgram() == null ? "" : value(registration.getProgram().getTitle()), value(registration.getWorkMode()),
                        value(registration.getPaymentStatus()), value(registration.getStatus()), value(registration.getCreatedAt()), value(registration.getRazorpayPaymentId())
                });
            }

            Sheet summary = workbook.createSheet("Cafe summary");
            String[] summaryHeaders = {"cafe_name", "students_registered", "first_registration", "latest_registration"};
            writeRow(summary.createRow(0), summaryHeaders);
            int summaryRow = 1;
            for (Map.Entry<String, List<StudentRegistration>> entry : byCafe.entrySet()) {
                List<StudentRegistration> cafeRegistrations = entry.getValue();
                Row row = summary.createRow(summaryRow++);
                row.createCell(0).setCellValue(entry.getKey());
                row.createCell(1).setCellValue(cafeRegistrations.size());
                row.createCell(2).setCellValue(firstRegistrationDate(cafeRegistrations));
                row.createCell(3).setCellValue(latestRegistrationDate(cafeRegistrations));
            }

            autoSize(detail, detailHeaders.length);
            autoSize(summary, summaryHeaders.length);
            workbook.write(output);
            return output.toByteArray();
        }
    }

    private boolean isPaidCafeRegistration(StudentRegistration registration) {
        boolean cafeSource = "CAFE".equalsIgnoreCase(value(registration.getRegistrationSource()));
        boolean namedCafe = !value(registration.getCafeName()).isBlank();
        return registration.getPaymentStatus() == PaymentStatus.PAID
                && registration.getStatus() == RegistrationStatus.ACTIVE
                && (cafeSource || namedCafe);
    }

    private String cafeLabel(StudentRegistration registration) {
        String cafeName = value(registration.getCafeName()).trim().replaceAll("\\s+", " ");
        return cafeName.isBlank() ? "Unassigned cafe" : cafeName;
    }

    private String value(Object value) { return value == null ? "" : String.valueOf(value); }

    private void autoSize(Sheet sheet, int columnCount) {
        for (int i = 0; i < columnCount; i++) sheet.autoSizeColumn(i);
    }

    private String firstRegistrationDate(List<StudentRegistration> registrations) {
        return registrations.stream().map(StudentRegistration::getCreatedAt).filter(date -> date != null)
                .min(Comparator.naturalOrder()).map(this::value).orElse("");
    }

    private String latestRegistrationDate(List<StudentRegistration> registrations) {
        return registrations.stream().map(StudentRegistration::getCreatedAt).filter(date -> date != null)
                .max(Comparator.naturalOrder()).map(this::value).orElse("");
    }

    private void writeRow(Row row, String[] values) { for (int i = 0; i < values.length; i++) row.createCell(i).setCellValue(values[i] == null || "null".equals(values[i]) ? "" : values[i]); }
}
