package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record AllergyCheckRequest(
        @NotBlank String patientIdNumber,
        @NotBlank String prescription
) {}
