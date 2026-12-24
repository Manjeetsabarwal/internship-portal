package com.shriya.backend.service;

import com.shriya.backend.dto.DocumentResponse;
import com.shriya.backend.dto.StudentSummaryResponse;
import com.shriya.backend.entity.StudentProfile;
import com.shriya.backend.entity.StudentRegistration;
import com.shriya.backend.entity.User;
import com.shriya.backend.enums.PaymentStatus;
import com.shriya.backend.enums.RegistrationStatus;
import com.shriya.backend.enums.Role;
import com.shriya.backend.repository.ApplicationRepository;
import com.shriya.backend.repository.StudentProfileRepository;
import com.shriya.backend.repository.StudentRegistrationRepository;
import com.shriya.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
public class AdminStudentService {

    private final StudentProfileRepository studentRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentRegistrationRepository registrationRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final DocumentService documentService;

    /**
     * Returns a unified directory. A student can exist in any of the three
     * tables after an interrupted deployment/payment callback, so the admin
     * directory must not use student_profiles as the only source of truth.
     */
    @Transactional(readOnly = true)
    public List<StudentSummaryResponse> getAllStudents() {
        List<StudentProfile> profiles = studentRepository.findAll();
        List<StudentRegistration> allRegistrations = registrationRepository.findAll();
        List<StudentRegistration> registrations = allRegistrations.stream().filter(this::isPaidActive).toList();
        List<User> studentUsers = userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.STUDENT && hasVisibleRegistration(user, allRegistrations))
                .toList();

        Set<Long> usedRegistrationIds = new HashSet<>();
        Set<Long> usedUserIds = new HashSet<>();
        List<StudentSummaryResponse> result = new ArrayList<>();

        for (StudentProfile profile : profiles) {
            Optional<StudentRegistration> matchedRegistration = findRegistration(profile, allRegistrations);
            if (matchedRegistration.isPresent() && !isPaidActive(matchedRegistration.get())) continue;
            StudentRegistration registration = matchedRegistration.orElse(null);
            if (registration != null && registration.getId() != null) usedRegistrationIds.add(registration.getId());
            if (profile.getUser() != null && profile.getUser().getId() != null) usedUserIds.add(profile.getUser().getId());
            result.add(summary(profile, registration));
        }

        for (StudentRegistration registration : registrations) {
            if (registration.getId() != null && usedRegistrationIds.contains(registration.getId())) continue;
            User user = findUser(registration).orElse(registration.getUser());
            if (user != null && user.getId() != null) usedUserIds.add(user.getId());
            result.add(summary(registration));
        }

        for (User user : studentUsers) {
            if (user.getId() != null && usedUserIds.contains(user.getId())) continue;
            result.add(summary(user));
        }

        return result.stream()
                .sorted(Comparator.comparing(StudentSummaryResponse::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(StudentSummaryResponse::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentSummaryResponse getStudent(String reference) {
        DirectoryRecord record = requirePaidEnrollment(resolve(reference));
        return record.profile() != null
                ? summary(record.profile(), record.registration())
                : record.registration() != null
                ? summary(record.registration())
                : summary(record.user());
    }

    /**
     * Repairs only existing data. It never deletes rows and never changes a
     * payment or registration status. Paid active registrations missing their
     * account/profile are rebuilt from the registration data and linked back.
     */
    @Transactional
    public Map<String, Object> reconcileStudentRecords() {
        List<StudentRegistration> registrations = registrationRepository.findAll();
        List<StudentProfile> profiles = studentRepository.findAll();
        int linked = 0;
        int created = 0;
        int enriched = 0;
        int skipped = 0;
        int registrationNumbersIssued = 0;

        for (StudentRegistration registration : registrations) {
            if (!isPaidActive(registration)) {
                skipped++;
                continue;
            }
            StudentProfile profile = findProfile(registration, profiles).orElse(null);
            boolean registrationNumberChanged = ensureRegistrationNumber(registration);
            if (registrationNumberChanged) registrationNumbersIssued++;

            if (profile != null) {
                boolean changed = registrationNumberChanged;
                if (registration.getUser() == null && profile.getUser() != null) {
                    registration.setUser(profile.getUser());
                    linked++;
                    changed = true;
                }
                if (registration.getUser() != null && profile.getUser() == null) {
                    profile.setUser(registration.getUser());
                    changed = true;
                }
                if (enrichProfile(profile, registration)) {
                    enriched++;
                    changed = true;
                }
                if (registration.getUser() != null && syncRegistrationPassword(registration)) changed = true;
                if (changed) {
                    studentRepository.save(profile);
                    registrationRepository.save(registration);
                }
                continue;
            }

            Optional<User> existingUser = findAnyUser(registration.getEmail());
            if (existingUser.isPresent() && existingUser.get().getRole() != Role.STUDENT) {
                skipped++;
                continue;
            }

            User user = registration.getUser();
            if (user == null) user = existingUser.orElse(null);
            if (user == null) user = userRepository.save(newUserFromRegistration(registration));

            StudentProfile repairedProfile = studentRepository.findByUserId(user.getId()).orElse(null);
            if (repairedProfile == null) {
                repairedProfile = profileFromRegistration(user, registration);
                studentRepository.save(repairedProfile);
                created++;
            } else if (enrichProfile(repairedProfile, registration)) {
                studentRepository.save(repairedProfile);
                enriched++;
            }

            registration.setUser(user);
            syncRegistrationPassword(registration);
            registrationRepository.save(registration);
            linked++;
        }

        return Map.of(
                "message", "Student records reconciled without deleting existing data",
                "linked", linked,
                "createdProfiles", created,
                "enriched", enriched,
                "registrationNumbersIssued", registrationNumbersIssued,
                "skipped", skipped
        );
    }

    @Transactional
    public void resetPassword(String reference, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters");
        }
        DirectoryRecord record = requirePaidEnrollment(resolve(reference));
        String encoded = passwordEncoder.encode(newPassword);
        User targetUser = record.user();
        if (record.registration() != null && isPaidActive(record.registration())) {
            targetUser = ensureAccount(record.registration(), targetUser);
        }

        if (targetUser != null) {
            targetUser.setPassword(encoded);
            userRepository.save(targetUser);
        }

        if (record.registration() != null) {
            record.registration().setPasswordHash(encoded);
            if (targetUser != null) record.registration().setUser(targetUser);
            registrationRepository.save(record.registration());
        }
    }

    @Transactional
    public DocumentResponse generateAcceptanceLetter(String reference) {
        DirectoryRecord record = requirePaidEnrollment(resolve(reference));
        StudentRegistration registration = record.registration();
        if (registration == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This student has no internship enrollment record, so an acceptance letter cannot be generated yet");
        }

        User user = ensureAccount(registration, record.user());
        return documentService.generateAcceptanceForAdmin(user.getId());
    }

    private DirectoryRecord resolve(String reference) {
        if (reference == null || reference.isBlank()) throw new IllegalArgumentException("Student reference is missing");
        if (reference.startsWith("profile-")) {
            Long id = parseId(reference.substring("profile-".length()));
            StudentProfile profile = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student profile not found"));
            return new DirectoryRecord(profile, findRegistration(profile, registrationRepository.findAll()).orElse(null), profile.getUser());
        }
        if (reference.startsWith("registration-")) {
            Long id = parseId(reference.substring("registration-".length()));
            StudentRegistration registration = registrationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student registration not found"));
            return new DirectoryRecord(null, registration, findUser(registration).orElse(registration.getUser()));
        }
        if (reference.startsWith("user-")) {
            Long id = parseId(reference.substring("user-".length()));
            User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student account not found"));
            return new DirectoryRecord(studentRepository.findByUserId(id).orElse(null), registrationRepository.findByUserId(id).orElse(null), user);
        }

        Long id = parseId(reference);
        Optional<StudentProfile> profile = studentRepository.findById(id);
        if (profile.isPresent()) return new DirectoryRecord(profile.get(), findRegistration(profile.get(), registrationRepository.findAll()).orElse(null), profile.get().getUser());
        Optional<StudentRegistration> registration = registrationRepository.findById(id);
        if (registration.isPresent()) return new DirectoryRecord(null, registration.get(), findUser(registration.get()).orElse(registration.get().getUser()));
        User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        return new DirectoryRecord(studentRepository.findByUserId(id).orElse(null), registrationRepository.findByUserId(id).orElse(null), user);
    }

    private StudentSummaryResponse summary(StudentProfile profile, StudentRegistration registration) {
        User user = profile.getUser();
        return StudentSummaryResponse.builder()
                .id(profile.getId()).directoryKey("profile-" + profile.getId()).profileId(profile.getId())
                .registrationId(registration == null ? null : registration.getId()).userId(user == null ? null : user.getId())
                .fullName(first(registration == null ? null : registration.getFullName(), profile.getFullName()))
                .email(user == null ? (registration == null ? null : registration.getEmail()) : user.getEmail())
                .phone(first(registration == null ? null : registration.getPhone(), profile.getPhone()))
                .college(first(registration == null ? null : registration.getCollegeName(), profile.getCollege()))
                .degree(first(registration == null ? null : registration.getAcademicCourse(), profile.getDegree()))
                .graduationYear(profile.getGraduationYear()).skills(profile.getSkills()).bio(profile.getBio()).resumeUrl(profile.getResumeUrl())
                .applicationCount(applicationRepository.countByStudentId(profile.getId()))
                .universityName(registration == null ? profile.getUniversityName() : first(registration.getUniversityName(), profile.getUniversityName()))
                .academicCourse(registration == null ? profile.getAcademicCourse() : first(registration.getAcademicCourse(), profile.getAcademicCourse()))
                .department(registration == null ? profile.getDepartment() : first(registration.getDepartment(), profile.getDepartment()))
                .semester(registration == null ? profile.getSemester() : first(registration.getSemester(), profile.getSemester()))
                .academicSession(registration == null ? profile.getAcademicSession() : first(registration.getAcademicSession(), profile.getAcademicSession()))
                .rollNumber(registration == null ? profile.getRollNumber() : first(registration.getRollNumber(), profile.getRollNumber()))
                .universityRollNumber(registration == null ? null : registration.getUniversityRollNumber())
                .registrationNumber(registration == null ? profile.getRegistrationNumber() : first(registration.getRegistrationNumber(), profile.getRegistrationNumber()))
                .paymentStatus(status(registration == null ? null : registration.getPaymentStatus()))
                .registrationStatus(status(registration == null ? null : registration.getStatus()))
                .programTitle(registration == null || registration.getProgram() == null ? null : registration.getProgram().getTitle())
                .programProvider(registration == null || registration.getProgram() == null ? null : registration.getProgram().getProvider())
                .accountStatus(user == null ? "MISSING ACCOUNT" : "ACCOUNT LINKED")
                .createdAt(registration != null && registration.getCreatedAt() != null ? registration.getCreatedAt() : user == null ? null : user.getCreatedAt())
                .build();
    }

    private StudentSummaryResponse summary(StudentRegistration registration) {
        User user = findUser(registration).orElse(registration.getUser());
        return StudentSummaryResponse.builder()
                .id(registration.getId()).directoryKey("registration-" + registration.getId()).registrationId(registration.getId())
                .userId(user == null ? null : user.getId()).fullName(registration.getFullName()).email(user == null ? registration.getEmail() : user.getEmail())
                .phone(registration.getPhone()).college(registration.getCollegeName()).degree(registration.getAcademicCourse())
                .skills("").bio("").resumeUrl("").applicationCount(0)
                .universityName(registration.getUniversityName()).academicCourse(registration.getAcademicCourse()).department(registration.getDepartment())
                .semester(registration.getSemester()).academicSession(registration.getAcademicSession()).rollNumber(registration.getRollNumber())
                .universityRollNumber(registration.getUniversityRollNumber()).registrationNumber(registration.getRegistrationNumber())
                .paymentStatus(status(registration.getPaymentStatus())).registrationStatus(status(registration.getStatus()))
                .programTitle(registration.getProgram() == null ? null : registration.getProgram().getTitle())
                .programProvider(registration.getProgram() == null ? null : registration.getProgram().getProvider())
                .accountStatus(user == null ? "MISSING ACCOUNT" : "ACCOUNT LINKED")
                .createdAt(registration.getCreatedAt() != null ? registration.getCreatedAt() : user == null ? null : user.getCreatedAt())
                .build();
    }

    private StudentSummaryResponse summary(User user) {
        StudentProfile profile = studentRepository.findByUserId(user.getId()).orElse(null);
        StudentRegistration registration = registrationRepository.findByUserId(user.getId()).orElse(null);
        if (profile != null) return summary(profile, registration);
        return StudentSummaryResponse.builder().id(user.getId()).directoryKey("user-" + user.getId()).userId(user.getId())
                .fullName(user.getFullName()).email(user.getEmail()).skills("").bio("").resumeUrl("").applicationCount(0)
                .accountStatus("ACCOUNT WITHOUT PROFILE").createdAt(user.getCreatedAt()).build();
    }

    private Optional<StudentRegistration> findRegistration(StudentProfile profile, List<StudentRegistration> registrations) {
        if (profile.getUser() != null && profile.getUser().getId() != null) {
            Optional<StudentRegistration> byUser = registrations.stream().filter(registration -> registration.getUser() != null
                    && sameId(registration.getUser().getId(), profile.getUser().getId())).sorted(registrationComparator()).findFirst();
            if (byUser.isPresent()) return byUser;
        }
        if (profile.getRegistrationNumber() != null && !profile.getRegistrationNumber().isBlank()) {
            Optional<StudentRegistration> byRegistration = registrations.stream()
                    .filter(registration -> sameText(registration.getRegistrationNumber(), profile.getRegistrationNumber()))
                    .sorted(registrationComparator()).findFirst();
            if (byRegistration.isPresent()) return byRegistration;
        }
        if (profile.getUser() != null && profile.getUser().getEmail() != null) {
            Optional<StudentRegistration> byEmail = registrations.stream()
                    .filter(registration -> sameText(registration.getEmail(), profile.getUser().getEmail()))
                    .sorted(registrationComparator()).findFirst();
            if (byEmail.isPresent()) return byEmail;
        }
        List<StudentRegistration> byPhone = registrations.stream()
                .filter(registration -> samePhone(registration.getPhone(), profile.getPhone()))
                .sorted(registrationComparator()).toList();
        return byPhone.isEmpty() ? Optional.empty() : Optional.of(byPhone.get(0));
    }

    private Optional<StudentProfile> findProfile(StudentRegistration registration, List<StudentProfile> profiles) {
        if (registration.getUser() != null && registration.getUser().getId() != null) {
            Optional<StudentProfile> byUser = profiles.stream().filter(profile -> profile.getUser() != null
                    && sameId(profile.getUser().getId(), registration.getUser().getId())).findFirst();
            if (byUser.isPresent()) return byUser;
        }
        if (registration.getRegistrationNumber() != null && !registration.getRegistrationNumber().isBlank()) {
            Optional<StudentProfile> byRegistration = profiles.stream().filter(profile -> sameText(profile.getRegistrationNumber(), registration.getRegistrationNumber())).findFirst();
            if (byRegistration.isPresent()) return byRegistration;
        }
        if (registration.getEmail() != null && !registration.getEmail().isBlank()) {
            Optional<StudentProfile> byEmail = profiles.stream().filter(profile -> profile.getUser() != null
                    && sameText(profile.getUser().getEmail(), registration.getEmail())).findFirst();
            if (byEmail.isPresent()) return byEmail;
        }
        List<StudentProfile> byPhone = profiles.stream()
                .filter(profile -> samePhone(profile.getPhone(), registration.getPhone())).toList();
        return byPhone.size() == 1 ? Optional.of(byPhone.get(0)) : Optional.empty();
    }

    private Comparator<StudentRegistration> registrationComparator() {
        return Comparator.comparing((StudentRegistration registration) -> isPaidActive(registration) ? 0 : 1)
                .thenComparing(StudentRegistration::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(StudentRegistration::getId, Comparator.nullsLast(Comparator.reverseOrder()));
    }

    private boolean enrichProfile(StudentProfile profile, StudentRegistration registration) {
        boolean changed = false;
        changed |= setIfBlank(profile.getFullName(), registration.getFullName(), profile::setFullName);
        changed |= setIfBlank(profile.getPhone(), registration.getPhone(), profile::setPhone);
        changed |= setIfBlank(profile.getCollege(), registration.getCollegeName(), profile::setCollege);
        changed |= setIfBlank(profile.getDegree(), registration.getAcademicCourse(), profile::setDegree);
        changed |= setIfBlank(profile.getUniversityName(), registration.getUniversityName(), profile::setUniversityName);
        changed |= setIfBlank(profile.getAcademicCourse(), registration.getAcademicCourse(), profile::setAcademicCourse);
        changed |= setIfBlank(profile.getDepartment(), registration.getDepartment(), profile::setDepartment);
        changed |= setIfBlank(profile.getSemester(), registration.getSemester(), profile::setSemester);
        changed |= setIfBlank(profile.getAcademicSession(), registration.getAcademicSession(), profile::setAcademicSession);
        changed |= setIfBlank(profile.getRollNumber(), registration.getRollNumber(), profile::setRollNumber);
        changed |= setIfBlank(profile.getRegistrationNumber(), registration.getRegistrationNumber(), profile::setRegistrationNumber);
        changed |= setIfBlank(profile.getConsentLetterData(), registration.getConsentLetterData(), profile::setConsentLetterData);
        return changed;
    }

    private StudentProfile profileFromRegistration(User user, StudentRegistration registration) {
        return StudentProfile.builder().user(user).fullName(registration.getFullName()).phone(registration.getPhone())
                .college(registration.getCollegeName()).degree(registration.getAcademicCourse()).skills("").resumeUrl("").bio("")
                .universityName(registration.getUniversityName()).academicCourse(registration.getAcademicCourse()).department(registration.getDepartment())
                .semester(registration.getSemester()).academicSession(registration.getAcademicSession()).rollNumber(registration.getRollNumber())
                .registrationNumber(registration.getRegistrationNumber()).consentLetterData(registration.getConsentLetterData()).build();
    }

    private User newUserFromRegistration(StudentRegistration registration) {
        String password = registration.getPasswordHash();
        if (password == null || password.isBlank()) password = passwordEncoder.encode(UUID.randomUUID().toString());
        return User.builder().fullName(registration.getFullName()).email(registration.getEmail().trim().toLowerCase())
                .password(password).role(Role.STUDENT).createdAt(LocalDateTime.now()).build();
    }

    private Optional<User> findStudentUser(String email) {
        if (email == null || email.isBlank()) return Optional.empty();
        return userRepository.findAllByEmailIgnoreCase(email.trim()).stream()
                .filter(user -> user.getRole() == Role.STUDENT)
                .findFirst();
    }

    private Optional<User> findAnyUser(String email) {
        if (email == null || email.isBlank()) return Optional.empty();
        return userRepository.findAllByEmailIgnoreCase(email.trim()).stream()
                .sorted(Comparator.comparing((User user) -> user.getRole() == Role.STUDENT ? 0 : 1)
                        .thenComparing(User::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                .findFirst();
    }

    private Optional<User> findUser(StudentRegistration registration) {
        if (registration.getUser() != null) return Optional.of(registration.getUser());
        return findStudentUser(registration.getEmail());
    }

    private User ensureAccount(StudentRegistration registration, User existingUser) {
        if (!isPaidActive(registration)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Payment is not completed; the student account is not active yet");
        }
        User user = existingUser;
        if (user == null) user = findAnyUser(registration.getEmail()).orElse(null);
        if (user != null && user.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("The registration email belongs to a non-student account");
        }
        if (user == null) user = userRepository.save(newUserFromRegistration(registration));
        ensureRegistrationNumber(registration);
        if (studentRepository.findByUserId(user.getId()).isEmpty()) studentRepository.save(profileFromRegistration(user, registration));
        registration.setUser(user);
        syncRegistrationPassword(registration);
        registrationRepository.save(registration);
        return user;
    }

    private boolean syncRegistrationPassword(StudentRegistration registration) {
        if (registration.getUser() == null || registration.getUser().getPassword() == null) return false;
        if (registration.getPasswordHash() == null || !registration.getPasswordHash().equals(registration.getUser().getPassword())) {
            registration.setPasswordHash(registration.getUser().getPassword());
            return true;
        }
        return false;
    }

    private boolean isPaidActive(StudentRegistration registration) {
        return registration.getPaymentStatus() == PaymentStatus.PAID && registration.getStatus() == RegistrationStatus.ACTIVE;
    }

    private DirectoryRecord requirePaidEnrollment(DirectoryRecord record) {
        if (record.registration() != null && !isPaidActive(record.registration())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Payment is not completed; this student is not registered yet");
        }
        return record;
    }

    private boolean hasVisibleRegistration(User user, List<StudentRegistration> registrations) {
        List<StudentRegistration> linkedRegistrations = registrations.stream()
                .filter(registration -> registration.getUser() != null && sameId(registration.getUser().getId(), user.getId()))
                .toList();
        return linkedRegistrations.isEmpty() || linkedRegistrations.stream().anyMatch(this::isPaidActive);
    }

    private boolean ensureRegistrationNumber(StudentRegistration registration) {
        if (!isPaidActive(registration) || registration.getId() == null
                || (registration.getRegistrationNumber() != null && !registration.getRegistrationNumber().isBlank())) return false;
        registration.setRegistrationNumber(String.format("%05d", 11110 + registration.getId()));
        return true;
    }

    private String status(Enum<?> value) { return value == null ? null : value.name(); }

    private String first(String primary, String fallback) {
        return primary == null || primary.isBlank() ? fallback : primary;
    }

    private boolean setIfBlank(String current, String incoming, Consumer<String> setter) {
        if ((current == null || current.isBlank()) && incoming != null && !incoming.isBlank()) {
            setter.accept(incoming);
            return true;
        }
        return false;
    }

    private boolean sameId(Long first, Long second) { return first != null && first.equals(second); }

    private boolean sameText(String first, String second) {
        return first != null && second != null && !first.isBlank() && first.trim().equalsIgnoreCase(second.trim());
    }

    private boolean samePhone(String first, String second) {
        return normalizePhone(first).length() >= 7 && normalizePhone(first).equals(normalizePhone(second));
    }

    private String normalizePhone(String phone) {
        if (phone == null) return "";
        String digits = phone.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }

    private Long parseId(String value) {
        try { return Long.valueOf(value); }
        catch (NumberFormatException ex) { throw new IllegalArgumentException("Invalid student reference"); }
    }

    private record DirectoryRecord(StudentProfile profile, StudentRegistration registration, User user) { }
}
