package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VitalSignsRequest(
        @NotBlank @Size(min = 13, max = 13) String patientIdNumber,
        Integer systolicBp,
        Integer diastolicBp,
        Integer pulse,
        Double temperature,
        Double weight,
        Double height,
        Integer spO2
) {}
