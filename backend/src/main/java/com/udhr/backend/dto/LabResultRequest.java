package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LabResultRequest(
        @NotBlank @Size(min = 13, max = 13) String patientIdNumber,
        @NotBlank String testName,
        @NotNull Double numericValue,
        String unit,
        Double refRangeLow,
        Double refRangeHigh,
        String notes
) {}
