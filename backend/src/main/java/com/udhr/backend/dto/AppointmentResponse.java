package com.udhr.backend.dto;

import com.udhr.backend.model.Appointment;
import com.udhr.backend.model.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentResponse(
        Long id,
        String patientIdNumber,
        String patientName,
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        String facilityName,
        String department,
        String reason,
        AppointmentStatus status
) {
    public static AppointmentResponse fromEntity(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                a.getPatientIdNumber(),
                a.getPatientName(),
                a.getAppointmentDate(),
                a.getAppointmentTime(),
                a.getFacilityName(),
                a.getDepartment(),
                a.getReason(),
                a.getStatus()
        );
    }
}
