package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record PatientRequest(
        @NotBlank @Size(min = 13, max = 13) String idNumber,
        @NotBlank String firstName,
        @NotBlank String lastName,
        LocalDate dob,
        @NotBlank String sex,
        @NotBlank String facilityName,
        String nextOfKinName,
        String nextOfKinPhone,
        String emergencyContactName,
        String emergencyContactPhone,
        List<String> chronicConditions,
        List<String> allergies
) {
}
