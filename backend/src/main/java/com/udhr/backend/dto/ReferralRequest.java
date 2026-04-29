package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record ReferralRequest(
        @NotBlank String patientIdNumber,
        @NotBlank String patientName,
        @NotBlank String fromFacility,
        @NotBlank String toFacility,
        @NotBlank String department,
        @NotBlank String clinicalReason,
        @NotBlank String referredBy,
        @NotNull LocalDate referralDate
) {}
