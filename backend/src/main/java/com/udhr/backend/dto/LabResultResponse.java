package com.udhr.backend.dto;

import com.udhr.backend.model.LabResult;

import java.time.Instant;

public record LabResultResponse(
        Long id,
        String patientIdNumber,
        String testName,
        Double numericValue,
        String unit,
        Double refRangeLow,
        Double refRangeHigh,
        boolean abnormal,
        String notes,
        String recordedBy,
        Instant recordedAt
) {
    public static LabResultResponse fromEntity(LabResult l) {
        return new LabResultResponse(
                l.getId(), l.getPatientIdNumber(),
                l.getTestName(), l.getNumericValue(), l.getUnit(),
                l.getRefRangeLow(), l.getRefRangeHigh(), l.isAbnormal(),
                l.getNotes(), l.getRecordedBy(), l.getRecordedAt()
        );
    }
}
