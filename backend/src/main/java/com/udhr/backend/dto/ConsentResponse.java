package com.udhr.backend.dto;

import com.udhr.backend.model.PatientConsent;

import java.time.Instant;

public record ConsentResponse(
        Long id,
        String patientIdNumber,
        String consentType,
        boolean granted,
        String clinician,
        String notes,
        Instant recordedAt
) {
    public static ConsentResponse fromEntity(PatientConsent c) {
        return new ConsentResponse(
                c.getId(), c.getPatientIdNumber(),
                c.getConsentType().name(), c.isGranted(),
                c.getClinician(), c.getNotes(), c.getRecordedAt()
        );
    }
}
