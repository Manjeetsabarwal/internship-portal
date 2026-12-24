package com.shriya.backend.repository;

import com.shriya.backend.entity.DocumentRecord;
import com.shriya.backend.enums.DocumentType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentRecordRepository extends JpaRepository<DocumentRecord, Long> {
    @EntityGraph(attributePaths = {"registration", "registration.program"})
    Optional<DocumentRecord> findByDocumentId(String documentId);
    Optional<DocumentRecord> findByRegistrationIdAndType(Long registrationId, DocumentType type);
    List<DocumentRecord> findByRegistrationIdOrderByCreatedAtDesc(Long registrationId);
}
