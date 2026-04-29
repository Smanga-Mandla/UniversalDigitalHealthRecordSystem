package com.udhr.backend.service;

import com.udhr.backend.dto.AppointmentRequest;
import com.udhr.backend.dto.AppointmentResponse;
import com.udhr.backend.model.Appointment;
import com.udhr.backend.model.AppointmentStatus;
import com.udhr.backend.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AuditService auditService;

    public AppointmentService(AppointmentRepository appointmentRepository, AuditService auditService) {
        this.appointmentRepository = appointmentRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAll() {
        return appointmentRepository.findAllByOrderByAppointmentDateAscAppointmentTimeAsc()
                .stream().map(AppointmentResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getForPatient(String patientIdNumber) {
        return appointmentRepository
                .findByPatientIdNumberOrderByAppointmentDateAscAppointmentTimeAsc(patientIdNumber)
                .stream().map(AppointmentResponse::fromEntity).toList();
    }

    public AppointmentResponse create(AppointmentRequest request, String username) {
        Appointment appt = new Appointment();
        appt.setPatientIdNumber(request.patientIdNumber().trim());
        appt.setPatientName(request.patientName().trim());
        appt.setAppointmentDate(request.appointmentDate());
        appt.setAppointmentTime(request.appointmentTime());
        appt.setFacilityName(request.facilityName().trim());
        appt.setDepartment(request.department().trim());
        appt.setReason(request.reason().trim());
        appt.setStatus(AppointmentStatus.SCHEDULED);
        Appointment saved = appointmentRepository.save(appt);
        auditService.log(username, "APPOINTMENT_BOOKED",
                "Appointment booked for " + request.patientName() + " on " + request.appointmentDate(),
                request.patientIdNumber());
        return AppointmentResponse.fromEntity(saved);
    }

    public AppointmentResponse updateStatus(Long id, AppointmentStatus status, String username) {
        Appointment appt = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Appointment not found"));
        appt.setStatus(status);
        auditService.log(username, "APPOINTMENT_STATUS_CHANGED",
                "Appointment " + id + " changed to " + status, appt.getPatientIdNumber());
        return AppointmentResponse.fromEntity(appointmentRepository.save(appt));
    }
}
