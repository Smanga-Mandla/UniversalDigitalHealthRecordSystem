package com.udhr.backend.dto;

import com.udhr.backend.model.Medication;

import java.time.Instant;
import java.time.LocalDate;

public record MedicationResponse(
        Long id,
        String patientIdNumber,
        String drugName,
        String dosage,
        String frequency,
        LocalDate startDate,
        LocalDate endDate,
        String prescribedBy,
        String status,
        Instant createdAt
) {
    public static MedicationResponse fromEntity(Medication m) {
        return new MedicationResponse(
                m.getId(), m.getPatientIdNumber(),
                m.getDrugName(), m.getDosage(), m.getFrequency(),
                m.getStartDate(), m.getEndDate(),
                m.getPrescribedBy(), m.getStatus().name(),
                m.getCreatedAt()
        );
    }
}
