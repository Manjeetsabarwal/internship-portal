package com.shriya.backend.controller;

import com.shriya.backend.dto.StudentSummaryResponse;
import com.shriya.backend.dto.AdminPasswordResetRequest;
import com.shriya.backend.dto.DocumentResponse;
import com.shriya.backend.service.AdminStudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/students")
@RequiredArgsConstructor
public class AdminStudentController {

    private final AdminStudentService adminStudentService;

    @GetMapping
    public List<StudentSummaryResponse> getStudents() {

        return adminStudentService.getAllStudents();

    }

    @GetMapping("/{id}")
    public StudentSummaryResponse getStudent(@PathVariable String id) {

        return adminStudentService.getStudent(id);

    }

    @PostMapping("/{id}/password")
    public Map<String, String> resetPassword(@PathVariable String id, @RequestBody AdminPasswordResetRequest request) {
        adminStudentService.resetPassword(id, request.getNewPassword());
        return Map.of("message", "Student password updated successfully");
    }

    @PostMapping("/{id}/acceptance-letter")
    public DocumentResponse acceptanceLetter(@PathVariable String id) {
        return adminStudentService.generateAcceptanceLetter(id);
    }

    @PostMapping("/reconcile")
    public Map<String, Object> reconcileStudents() {
        return adminStudentService.reconcileStudentRecords();
    }

}
