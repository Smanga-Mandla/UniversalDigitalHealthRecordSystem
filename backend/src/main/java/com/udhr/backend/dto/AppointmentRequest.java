package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentRequest(
        @NotBlank String patientIdNumber,
        @NotBlank String patientName,
        @NotNull LocalDate appointmentDate,
        @NotNull LocalTime appointmentTime,
        @NotBlank String facilityName,
        @NotBlank String department,
        @NotBlank String reason
) {}
