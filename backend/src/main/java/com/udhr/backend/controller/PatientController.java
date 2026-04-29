package com.udhr.backend.controller;

import com.udhr.backend.dto.*;
import com.udhr.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping
    public List<PatientSummaryResponse> search(@RequestParam(required = false) String search) {
        return patientService.searchPatients(search);
    }

    @GetMapping("/{idNumber}")
    public PatientDetailResponse getById(@PathVariable String idNumber) {
        return patientService.getPatient(idNumber);
    }

    @PostMapping
    public PatientDetailResponse create(@Valid @RequestBody PatientRequest request) {
        return patientService.createPatient(request);
    }

    @PostMapping("/{idNumber}/records")
    public MedicalRecordResponse addRecord(@PathVariable String idNumber, @Valid @RequestBody MedicalRecordRequest request) {
        return patientService.addRecord(idNumber, request);
    }
}
