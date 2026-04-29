package com.udhr.backend.dto;

import com.udhr.backend.model.AuditLog;

import java.time.Instant;

public record AuditLogResponse(
        Long id,
        String username,
        String action,
        String detail,
        String patientIdNumber,
        Instant occurredAt
) {
    public static AuditLogResponse fromEntity(AuditLog log) {
        return new AuditLogResponse(
                log.getId(),
                log.getUsername(),
                log.getAction(),
                log.getDetail(),
                log.getPatientIdNumber(),
                log.getOccurredAt()
        );
    }
}
