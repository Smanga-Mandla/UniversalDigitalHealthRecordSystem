package com.udhr.backend.controller;

import com.udhr.backend.dto.*;
import com.udhr.backend.service.ClinicalDataService;
import com.udhr.backend.service.DrugSafetyService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clinical")
public class ClinicalController {

    private final ClinicalDataService clinicalDataService;
    private final DrugSafetyService drugSafetyService;

    public ClinicalController(ClinicalDataService clinicalDataService, DrugSafetyService drugSafetyService) {
        this.clinicalDataService = clinicalDataService;
        this.drugSafetyService = drugSafetyService;
    }

    @PostMapping("/vitals")
    public VitalSignsResponse addVitals(@Valid @RequestBody VitalSignsRequest request, Authentication auth) {
        return clinicalDataService.addVitals(request, auth.getName());
    }

    @GetMapping("/vitals/{patientIdNumber}")
    public List<VitalSignsResponse> getVitals(@PathVariable String patientIdNumber) {
        return clinicalDataService.getVitals(patientIdNumber);
    }

    @PostMapping("/lab-results")
    public LabResultResponse addLabResult(@Valid @RequestBody LabResultRequest request, Authentication auth) {
        return clinicalDataService.addLabResult(request, auth.getName());
    }

    @GetMapping("/lab-results/{patientIdNumber}")
    public List<LabResultResponse> getLabResults(@PathVariable String patientIdNumber) {
        return clinicalDataService.getLabResults(patientIdNumber);
    }

    @PostMapping("/medications")
    public MedicationResponse addMedication(@Valid @RequestBody MedicationRequest request, Authentication auth) {
        return clinicalDataService.addMedication(request, auth.getName());
    }

    @GetMapping("/medications/{patientIdNumber}")
    public List<MedicationResponse> getMedications(@PathVariable String patientIdNumber) {
        return clinicalDataService.getMedications(patientIdNumber);
    }

    @PatchMapping("/medications/{id}/status")
    public MedicationResponse updateMedicationStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication auth) {
        return clinicalDataService.updateMedicationStatus(id, status, auth.getName());
    }

    @PostMapping("/consents")
    public ConsentResponse recordConsent(@Valid @RequestBody ConsentRequest request, Authentication auth) {
        return clinicalDataService.saveConsent(request, auth.getName());
    }

    @GetMapping("/consents/{patientIdNumber}")
    public List<ConsentResponse> getConsents(@PathVariable String patientIdNumber) {
        return clinicalDataService.getConsents(patientIdNumber);
    }

    @PostMapping("/drug-interactions")
    public DrugInteractionResponse checkDrugInteractions(@Valid @RequestBody DrugInteractionRequest request) {
        return drugSafetyService.checkInteractions(request);
    }
}
