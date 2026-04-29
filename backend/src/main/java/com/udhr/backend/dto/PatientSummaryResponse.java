package com.udhr.backend.dto;

import com.udhr.backend.model.Patient;

import java.time.LocalDate;
import java.util.List;

public record PatientSummaryResponse(
        String idNumber,
        String firstName,
        String lastName,
        LocalDate dob,
        String sex,
        String facilityName,
    String nextOfKinName,
    String emergencyContactPhone,
        List<String> chronicConditions,
        List<String> allergies
) {
    public static PatientSummaryResponse fromEntity(Patient patient) {
        return new PatientSummaryResponse(
                patient.getIdNumber(),
                patient.getFirstName(),
                patient.getLastName(),
                patient.getDob(),
                patient.getSex(),
                patient.getFacilityName(),
                patient.getNextOfKinName(),
                patient.getEmergencyContactPhone(),
                patient.getChronicConditions(),
                patient.getAllergies()
        );
    }
}
