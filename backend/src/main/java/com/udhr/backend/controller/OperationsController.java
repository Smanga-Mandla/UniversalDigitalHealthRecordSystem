package com.udhr.backend.controller;

import com.udhr.backend.dto.AuditLogResponse;
import com.udhr.backend.dto.ReportOverviewResponse;
import com.udhr.backend.dto.SyncRequest;
import com.udhr.backend.dto.SyncResponse;
import com.udhr.backend.service.AuditService;
import com.udhr.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OperationsController {

    private final PatientService patientService;
    private final AuditService auditService;

    public OperationsController(PatientService patientService, AuditService auditService) {
        this.patientService = patientService;
        this.auditService = auditService;
    }

    @GetMapping("/reports/overview")
    public ReportOverviewResponse getOverview() {
        return patientService.getOverview();
    }

    @PostMapping("/facilities/sync")
    public SyncResponse sync(@Valid @RequestBody SyncRequest request) {
        return patientService.queueSync(request.facilityName());
    }

    @GetMapping("/audit-logs")
    public List<AuditLogResponse> getAuditLogs(@RequestParam(defaultValue = "100") int limit) {
        return auditService.getRecent(limit);
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "timestamp", Instant.now().toString(),
                "version", "1.0.0"
        );
    }
}

