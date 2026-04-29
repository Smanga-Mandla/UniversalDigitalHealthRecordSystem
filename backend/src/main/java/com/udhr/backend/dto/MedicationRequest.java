package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record MedicationRequest(
        @NotBlank @Size(min = 13, max = 13) String patientIdNumber,
        @NotBlank String drugName,
        String dosage,
        String frequency,
        LocalDate startDate,
        LocalDate endDate,
        @NotBlank String prescribedBy
) {}
