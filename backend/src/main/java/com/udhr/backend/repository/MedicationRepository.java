package com.udhr.backend.repository;

import com.udhr.backend.model.Medication;
import com.udhr.backend.model.MedicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicationRepository extends JpaRepository<Medication, Long> {
    List<Medication> findByPatientIdNumberOrderByStartDateDescCreatedAtDesc(String patientIdNumber);
    List<Medication> findByPatientIdNumberAndStatus(String patientIdNumber, MedicationStatus status);
}
