package com.udhr.backend.controller;

import com.udhr.backend.dto.ReportOverviewResponse;
import com.udhr.backend.dto.SyncRequest;
import com.udhr.backend.dto.SyncResponse;
import com.udhr.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class OperationsController {

    private final PatientService patientService;

    public OperationsController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping("/reports/overview")
    public ReportOverviewResponse getOverview() {
        return patientService.getOverview();
    }

    @PostMapping("/facilities/sync")
    public SyncResponse sync(@Valid @RequestBody SyncRequest request) {
        return patientService.queueSync(request.facilityName());
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
