package com.udhr.backend.dto;

import com.udhr.backend.model.MedicalRecord;

import java.time.Instant;
import java.time.LocalDate;

public record MedicalRecordResponse(
        Long id,
        LocalDate visitDate,
        String diagnosis,
        String treatment,
        String prescription,
        String labResult,
        Instant createdAt
) {
    public static MedicalRecordResponse fromEntity(MedicalRecord record) {
        return new MedicalRecordResponse(
                record.getId(),
                record.getVisitDate(),
                record.getDiagnosis(),
                record.getTreatment(),
                record.getPrescription(),
                record.getLabResult(),
                record.getCreatedAt()
        );
    }
}
