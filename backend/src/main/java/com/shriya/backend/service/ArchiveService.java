package com.shriya.backend.service;

import com.shriya.backend.entity.DocumentRecord;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.repository.DocumentRecordRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Service @RequiredArgsConstructor
public class ArchiveService {
    private final StudentRegistrationRepository registrationRepository;
    private final DocumentRecordRepository documentRepository;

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
    private void writeRow(Row row, String[] values) { for (int i = 0; i < values.length; i++) row.createCell(i).setCellValue(values[i] == null || "null".equals(values[i]) ? "" : values[i]); }
}
