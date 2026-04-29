package com.udhr.backend.dto;

import com.udhr.backend.model.Patient;

import java.time.LocalDate;
import java.util.List;

public record PatientDetailResponse(
        String idNumber,
        String firstName,
        String lastName,
        LocalDate dob,
        String sex,
        String facilityName,
    String nextOfKinName,
    String nextOfKinPhone,
    String emergencyContactName,
    String emergencyContactPhone,
        List<String> chronicConditions,
        List<String> allergies,
        List<MedicalRecordResponse> records
) {
    public static PatientDetailResponse fromEntity(Patient patient) {
        return new PatientDetailResponse(
                patient.getIdNumber(),
                patient.getFirstName(),
                patient.getLastName(),
                patient.getDob(),
                patient.getSex(),
                patient.getFacilityName(),
                patient.getNextOfKinName(),
                patient.getNextOfKinPhone(),
                patient.getEmergencyContactName(),
                patient.getEmergencyContactPhone(),
                patient.getChronicConditions(),
                patient.getAllergies(),
                patient.getRecords().stream().map(MedicalRecordResponse::fromEntity).toList()
        );
    }
}
