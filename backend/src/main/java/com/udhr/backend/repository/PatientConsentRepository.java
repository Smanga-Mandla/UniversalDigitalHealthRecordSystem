package com.udhr.backend.repository;

import com.udhr.backend.model.PatientConsent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatientConsentRepository extends JpaRepository<PatientConsent, Long> {
    List<PatientConsent> findByPatientIdNumberOrderByRecordedAtDesc(String patientIdNumber);
}
