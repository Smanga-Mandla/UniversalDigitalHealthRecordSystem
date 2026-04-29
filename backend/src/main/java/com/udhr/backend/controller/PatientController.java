package com.udhr.backend.controller;

import com.udhr.backend.dto.*;
import com.udhr.backend.model.Patient;
import com.udhr.backend.repository.PatientRepository;
import com.udhr.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;
    private final PatientRepository patientRepository;

    public PatientController(PatientService patientService, PatientRepository patientRepository) {
        this.patientService = patientService;
        this.patientRepository = patientRepository;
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
    public PatientDetailResponse create(@Valid @RequestBody PatientRequest request, Authentication auth) {
        return patientService.createPatient(request, auth.getName());
    }

    @PostMapping("/{idNumber}/records")
    public MedicalRecordResponse addRecord(
            @PathVariable String idNumber,
            @Valid @RequestBody MedicalRecordRequest request,
            Authentication auth) {
        return patientService.addRecord(idNumber, request, auth.getName());
    }

    @PostMapping("/allergy-check")
    public AllergyCheckResponse allergyCheck(@Valid @RequestBody AllergyCheckRequest request) {
        return patientService.checkAllergy(request.patientIdNumber(), request.prescription());
    }

    @GetMapping("/{idNumber}/fhir")
    public Map<String, Object> fhirExport(@PathVariable String idNumber) {
        Patient patient = patientRepository.findById(idNumber)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Patient not found"));

        Map<String, Object> fhir = new LinkedHashMap<>();
        fhir.put("resourceType", "Patient");
        fhir.put("id", patient.getIdNumber());

        Map<String, Object> name = new LinkedHashMap<>();
        name.put("use", "official");
        name.put("family", patient.getLastName());
        name.put("given", List.of(patient.getFirstName()));
        fhir.put("name", List.of(name));

        fhir.put("gender", patient.getSex().equalsIgnoreCase("Male") ? "male"
                : patient.getSex().equalsIgnoreCase("Female") ? "female" : "other");

        if (patient.getDob() != null) {
            fhir.put("birthDate", patient.getDob().toString());
        }

        Map<String, Object> managingOrg = new LinkedHashMap<>();
        managingOrg.put("display", patient.getFacilityName());
        fhir.put("managingOrganization", managingOrg);

        List<Map<String, Object>> telecom = new java.util.ArrayList<>();
        if (patient.getEmergencyContactPhone() != null && !patient.getEmergencyContactPhone().isBlank()) {
            telecom.add(Map.of("system", "phone", "value", patient.getEmergencyContactPhone(), "use", "emergency"));
        }
        if (patient.getNextOfKinPhone() != null && !patient.getNextOfKinPhone().isBlank()) {
            telecom.add(Map.of("system", "phone", "value", patient.getNextOfKinPhone(), "use", "mobile"));
        }
        if (!telecom.isEmpty()) {
            fhir.put("telecom", telecom);
        }

        List<Map<String, Object>> extensions = new java.util.ArrayList<>();

        patient.getChronicConditions().forEach(cond -> {
            Map<String, Object> ext = new LinkedHashMap<>();
            ext.put("url", "https://udhr.co.za/fhir/extension/chronic-condition");
            ext.put("valueString", cond);
            extensions.add(ext);
        });

        patient.getAllergies().forEach(allergy -> {
            Map<String, Object> ext = new LinkedHashMap<>();
            ext.put("url", "https://udhr.co.za/fhir/extension/allergy");
            ext.put("valueString", allergy);
            extensions.add(ext);
        });

        if (patient.getNextOfKinName() != null && !patient.getNextOfKinName().isBlank()) {
            Map<String, Object> ext = new LinkedHashMap<>();
            ext.put("url", "https://udhr.co.za/fhir/extension/next-of-kin-name");
            ext.put("valueString", patient.getNextOfKinName());
            extensions.add(ext);
        }

        if (!extensions.isEmpty()) {
            fhir.put("extension", extensions);
        }

        fhir.put("meta", Map.of(
                "profile", List.of("https://udhr.co.za/fhir/StructureDefinition/UDHRPatient"),
                "lastUpdated", LocalDate.now().toString()
        ));

        return fhir;
    }
}

