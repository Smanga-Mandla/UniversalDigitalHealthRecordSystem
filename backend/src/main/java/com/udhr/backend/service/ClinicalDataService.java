package com.udhr.backend.service;

import com.udhr.backend.dto.*;
import com.udhr.backend.model.*;
import com.udhr.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class ClinicalDataService {

    private final PatientRepository patientRepository;
    private final VitalSignsRepository vitalSignsRepository;
    private final LabResultRepository labResultRepository;
    private final MedicationRepository medicationRepository;
    private final PatientConsentRepository patientConsentRepository;
    private final AuditService auditService;

    public ClinicalDataService(
            PatientRepository patientRepository,
            VitalSignsRepository vitalSignsRepository,
            LabResultRepository labResultRepository,
            MedicationRepository medicationRepository,
            PatientConsentRepository patientConsentRepository,
            AuditService auditService
    ) {
        this.patientRepository = patientRepository;
        this.vitalSignsRepository = vitalSignsRepository;
        this.labResultRepository = labResultRepository;
        this.medicationRepository = medicationRepository;
        this.patientConsentRepository = patientConsentRepository;
        this.auditService = auditService;
    }

    public VitalSignsResponse addVitals(VitalSignsRequest request, String username) {
        ensurePatientExists(request.patientIdNumber());
        VitalSigns v = new VitalSigns();
        v.setPatientIdNumber(request.patientIdNumber().trim());
        v.setSystolicBp(request.systolicBp());
        v.setDiastolicBp(request.diastolicBp());
        v.setPulse(request.pulse());
        v.setTemperature(request.temperature());
        v.setWeight(request.weight());
        v.setHeight(request.height());
        v.setSpO2(request.spO2());
        v.setRecordedBy(username);

        VitalSigns saved = vitalSignsRepository.save(v);
        auditService.log(username, "VITALS_RECORDED", "Vitals recorded", saved.getPatientIdNumber());
        return VitalSignsResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<VitalSignsResponse> getVitals(String patientIdNumber) {
        return vitalSignsRepository.findByPatientIdNumberOrderByRecordedAtDesc(patientIdNumber)
                .stream().map(VitalSignsResponse::fromEntity).toList();
    }

    public LabResultResponse addLabResult(LabResultRequest request, String username) {
        ensurePatientExists(request.patientIdNumber());
        if (request.refRangeLow() != null && request.refRangeHigh() != null && request.refRangeLow() > request.refRangeHigh()) {
            throw new ResponseStatusException(BAD_REQUEST, "Reference range low cannot exceed high");
        }

        LabResult l = new LabResult();
        l.setPatientIdNumber(request.patientIdNumber().trim());
        l.setTestName(request.testName().trim());
        l.setNumericValue(request.numericValue());
        l.setUnit(blankToNull(request.unit()));
        l.setRefRangeLow(request.refRangeLow());
        l.setRefRangeHigh(request.refRangeHigh());
        l.setNotes(blankToNull(request.notes()));
        l.setRecordedBy(username);

        LabResult saved = labResultRepository.save(l);
        String detail = saved.getTestName() + "=" + saved.getNumericValue() + (saved.isAbnormal() ? " (abnormal)" : " (normal)");
        auditService.log(username, "LAB_RESULT_ADDED", detail, saved.getPatientIdNumber());
        return LabResultResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<LabResultResponse> getLabResults(String patientIdNumber) {
        return labResultRepository.findByPatientIdNumberOrderByRecordedAtDesc(patientIdNumber)
                .stream().map(LabResultResponse::fromEntity).toList();
    }

    public MedicationResponse addMedication(MedicationRequest request, String username) {
        ensurePatientExists(request.patientIdNumber());
        Medication m = new Medication();
        m.setPatientIdNumber(request.patientIdNumber().trim());
        m.setDrugName(request.drugName().trim());
        m.setDosage(blankToNull(request.dosage()));
        m.setFrequency(blankToNull(request.frequency()));
        m.setStartDate(request.startDate());
        m.setEndDate(request.endDate());
        m.setPrescribedBy(request.prescribedBy().trim());

        Medication saved = medicationRepository.save(m);
        auditService.log(username, "MEDICATION_ADDED", saved.getDrugName(), saved.getPatientIdNumber());
        return MedicationResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<MedicationResponse> getMedications(String patientIdNumber) {
        return medicationRepository.findByPatientIdNumberOrderByStartDateDescCreatedAtDesc(patientIdNumber)
                .stream().map(MedicationResponse::fromEntity).toList();
    }

    public MedicationResponse updateMedicationStatus(Long id, String status, String username) {
        Medication m = medicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Medication not found"));
        try {
            m.setStatus(MedicationStatus.valueOf(status.trim().toUpperCase()));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "Invalid medication status");
        }
        Medication saved = medicationRepository.save(m);
        auditService.log(username, "MEDICATION_STATUS_UPDATED", saved.getDrugName() + " -> " + saved.getStatus(), saved.getPatientIdNumber());
        return MedicationResponse.fromEntity(saved);
    }

    public ConsentResponse saveConsent(ConsentRequest request, String username) {
        ensurePatientExists(request.patientIdNumber());
        ConsentType consentType;
        try {
            consentType = ConsentType.valueOf(request.consentType().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "Invalid consent type");
        }

        PatientConsent c = new PatientConsent();
        c.setPatientIdNumber(request.patientIdNumber().trim());
        c.setConsentType(consentType);
        c.setGranted(request.granted());
        c.setClinician(username);
        c.setNotes(blankToNull(request.notes()));

        PatientConsent saved = patientConsentRepository.save(c);
        auditService.log(username, "CONSENT_RECORDED", consentType + "=" + request.granted(), saved.getPatientIdNumber());
        return ConsentResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ConsentResponse> getConsents(String patientIdNumber) {
        return patientConsentRepository.findByPatientIdNumberOrderByRecordedAtDesc(patientIdNumber)
                .stream().map(ConsentResponse::fromEntity).toList();
    }

    private void ensurePatientExists(String patientIdNumber) {
        if (!patientRepository.existsById(patientIdNumber)) {
            throw new ResponseStatusException(NOT_FOUND, "Patient not found");
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
