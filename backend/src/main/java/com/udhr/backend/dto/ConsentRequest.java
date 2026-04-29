package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ConsentRequest(
        @NotBlank @Size(min = 13, max = 13) String patientIdNumber,
        @NotBlank String consentType,
        @NotNull Boolean granted,
        String notes
) {}
