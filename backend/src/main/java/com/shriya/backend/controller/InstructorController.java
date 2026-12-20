package com.shriya.backend.controller;

import com.shriya.backend.dto.InstructorStudentResponse;
import com.shriya.backend.entity.InternshipProgram;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.repository.InternshipProgramRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/instructor")
@RequiredArgsConstructor
public class InstructorController {
    private final StudentRegistrationRepository registrationRepository;
    private final InternshipProgramRepository programRepository;

    @GetMapping("/topics")
    public List<InternshipProgram> topics() {
        return programRepository.findByActiveTrueOrderByProviderAscTitleAsc();
    }

    @GetMapping("/students")
    public List<InstructorStudentResponse> students(@RequestParam(required = false) Long programId) {
        return registrationRepository.findByStatusAndPaymentStatus(RegistrationStatus.ACTIVE, PaymentStatus.PAID, PageRequest.of(0, 10000))
                .stream().filter(r -> programId == null || r.getProgram().getId().equals(programId)).map(this::toResponse).toList();
    }

    private InstructorStudentResponse toResponse(StudentRegistration r) {
        return InstructorStudentResponse.builder().id(r.getId()).registrationNumber(r.getRegistrationNumber()).fullName(r.getFullName())
                .email(r.getEmail()).university(r.getUniversityName()).college(r.getCollegeName()).academicCourse(r.getAcademicCourse())
                .department(r.getDepartment()).semester(r.getSemester()).workMode(r.getWorkMode()).organisation(r.getProgram().getProvider())
                .topic(r.getProgram().getTitle()).completionDate(r.getCompletionDate()).expiresAt(r.getExpiresAt()).build();
    }
}
