package com.udhr.backend.service;

import com.udhr.backend.dto.AuditLogResponse;
import com.udhr.backend.model.AuditLog;
import com.udhr.backend.repository.AuditLogRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String username, String action, String detail, String patientIdNumber) {
        AuditLog entry = new AuditLog();
        entry.setUsername(username);
        entry.setAction(action);
        entry.setDetail(detail);
        entry.setPatientIdNumber(patientIdNumber);
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getRecent(int limit) {
        return auditLogRepository
                .findAllByOrderByOccurredAtDesc(PageRequest.of(0, limit))
                .stream()
                .map(AuditLogResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getForPatient(String patientIdNumber) {
        return auditLogRepository
                .findByPatientIdNumberOrderByOccurredAtDesc(patientIdNumber)
                .stream()
                .map(AuditLogResponse::fromEntity)
                .toList();
    }
}
