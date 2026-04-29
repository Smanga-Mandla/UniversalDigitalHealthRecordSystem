package com.udhr.backend.dto;

import com.udhr.backend.model.VitalSigns;

import java.time.Instant;

public record VitalSignsResponse(
        Long id,
        String patientIdNumber,
        Integer systolicBp,
        Integer diastolicBp,
        Integer pulse,
        Double temperature,
        Double weight,
        Double height,
        Integer spO2,
        String recordedBy,
        Instant recordedAt
) {
    public static VitalSignsResponse fromEntity(VitalSigns v) {
        return new VitalSignsResponse(
                v.getId(), v.getPatientIdNumber(),
                v.getSystolicBp(), v.getDiastolicBp(), v.getPulse(),
                v.getTemperature(), v.getWeight(), v.getHeight(), v.getSpO2(),
                v.getRecordedBy(), v.getRecordedAt()
        );
    }
}
