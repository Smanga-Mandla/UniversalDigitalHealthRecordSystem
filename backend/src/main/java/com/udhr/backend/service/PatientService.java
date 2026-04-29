package com.udhr.backend.service;

import com.udhr.backend.dto.*;
import com.udhr.backend.model.AppUser;
import com.udhr.backend.model.MedicalRecord;
import com.udhr.backend.model.Patient;
import com.udhr.backend.repository.AppUserRepository;
import com.udhr.backend.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class PatientService {

    private final PatientRepository patientRepository;
    private final AppUserRepository appUserRepository;
    private final AuditService auditService;

    public PatientService(PatientRepository patientRepository, AppUserRepository appUserRepository, AuditService auditService) {
        this.patientRepository = patientRepository;
        this.appUserRepository = appUserRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<PatientSummaryResponse> searchPatients(String searchTerm) {
        List<Patient> patients = (searchTerm == null || searchTerm.isBlank())
                ? patientRepository.findAll()
                : patientRepository.search(searchTerm.trim());
        return patients.stream().map(PatientSummaryResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public PatientDetailResponse getPatient(String idNumber) {
        Patient patient = patientRepository.findById(idNumber)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Patient not found"));
        return PatientDetailResponse.fromEntity(patient);
    }

    public PatientDetailResponse createPatient(PatientRequest request, String username) {
        if (patientRepository.existsById(request.idNumber())) {
            throw new ResponseStatusException(BAD_REQUEST, "Patient already exists");
        }

        Patient patient = new Patient();
        patient.setIdNumber(request.idNumber().trim());
        patient.setFirstName(request.firstName().trim());
        patient.setLastName(request.lastName().trim());
        patient.setDob(request.dob());
        patient.setSex(request.sex().trim());
        patient.setFacilityName(request.facilityName().trim());
        patient.setNextOfKinName(blankToNull(request.nextOfKinName()));
        patient.setNextOfKinPhone(blankToNull(request.nextOfKinPhone()));
        patient.setEmergencyContactName(blankToNull(request.emergencyContactName()));
        patient.setEmergencyContactPhone(blankToNull(request.emergencyContactPhone()));
        patient.setChronicConditions(cleanList(request.chronicConditions()));
        patient.setAllergies(cleanList(request.allergies()));

        Patient saved = patientRepository.save(patient);
        auditService.log(username, "PATIENT_REGISTERED",
                "Registered patient " + request.firstName() + " " + request.lastName(),
                saved.getIdNumber());
        return PatientDetailResponse.fromEntity(saved);
    }

    public MedicalRecordResponse addRecord(String idNumber, MedicalRecordRequest request, String username) {
        Patient patient = patientRepository.findById(idNumber)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Patient not found"));

        MedicalRecord record = new MedicalRecord();
        record.setVisitDate(request.visitDate());
        record.setDiagnosis(request.diagnosis().trim());
        record.setTreatment(blankToNull(request.treatment()));
        record.setPrescription(blankToNull(request.prescription()));
        record.setLabResult(blankToNull(request.labResult()));

        patient.addRecord(record);
        patientRepository.save(patient);
        auditService.log(username, "MEDICAL_RECORD_ADDED",
                "Added record: " + request.diagnosis(), idNumber);
        return MedicalRecordResponse.fromEntity(record);
    }

    @Transactional(readOnly = true)
    public AllergyCheckResponse checkAllergy(String patientIdNumber, String prescription) {
        Patient patient = patientRepository.findById(patientIdNumber)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Patient not found"));

        String prescriptionLower = prescription.toLowerCase();
        List<String> matched = patient.getAllergies().stream()
                .filter(allergy -> !allergy.equalsIgnoreCase("None recorded")
                        && prescriptionLower.contains(allergy.toLowerCase()))
                .toList();

        boolean hasAlert = !matched.isEmpty();
        String message = hasAlert
                ? "ALERT: Prescription contains allergen(s): " + String.join(", ", matched)
                : "No known allergy conflicts detected.";
        return new AllergyCheckResponse(hasAlert, matched, message);
    }

    @Transactional(readOnly = true)
    public ReportOverviewResponse getOverview() {
        List<Patient> patients = patientRepository.findAll();
        List<AppUser> users = appUserRepository.findAll();

        long totalVisits = patients.stream().mapToLong(patient -> patient.getRecords().size()).sum();
        long chronicPatients = patients.stream()
                .filter(patient -> patient.getChronicConditions() != null && !patient.getChronicConditions().isEmpty())
                .count();

        LinkedHashSet<String> facilities = new LinkedHashSet<>();
        patients.stream().map(Patient::getFacilityName).forEach(facilities::add);
        users.stream().map(AppUser::getFacilityName).forEach(facilities::add);

        return new ReportOverviewResponse(
                patients.size(),
                users.size(),
                facilities.size(),
                totalVisits,
                chronicPatients,
                new ArrayList<>(facilities)
        );
    }

    public SyncResponse queueSync(String facilityName) {
        return new SyncResponse("Sync event queued for " + facilityName.trim(), Instant.now());
    }

    private List<String> cleanList(List<String> values) {
        if (values == null) {
            return List.of();
        }

        return values.stream()
                .filter(value -> value != null && !value.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
