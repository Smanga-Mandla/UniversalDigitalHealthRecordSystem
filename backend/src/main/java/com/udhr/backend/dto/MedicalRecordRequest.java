package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record MedicalRecordRequest(
        @NotNull LocalDate visitDate,
        @NotBlank String diagnosis,
        String treatment,
        String prescription,
        String labResult
) {
}
