package com.udhr.backend.controller;

import com.udhr.backend.dto.AppointmentRequest;
import com.udhr.backend.dto.AppointmentResponse;
import com.udhr.backend.model.AppointmentStatus;
import com.udhr.backend.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public List<AppointmentResponse> getAll() {
        return appointmentService.getAll();
    }

    @GetMapping("/patient/{idNumber}")
    public List<AppointmentResponse> getForPatient(@PathVariable String idNumber) {
        return appointmentService.getForPatient(idNumber);
    }

    @PostMapping
    public AppointmentResponse create(@Valid @RequestBody AppointmentRequest request, Authentication auth) {
        return appointmentService.create(request, auth.getName());
    }

    @PatchMapping("/{id}/status")
    public AppointmentResponse updateStatus(
            @PathVariable Long id,
            @RequestParam AppointmentStatus status,
            Authentication auth) {
        return appointmentService.updateStatus(id, status, auth.getName());
    }
}
