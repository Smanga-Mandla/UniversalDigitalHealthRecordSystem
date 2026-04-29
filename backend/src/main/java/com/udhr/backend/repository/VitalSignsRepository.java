package com.udhr.backend.repository;

import com.udhr.backend.model.VitalSigns;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VitalSignsRepository extends JpaRepository<VitalSigns, Long> {
    List<VitalSigns> findByPatientIdNumberOrderByRecordedAtDesc(String patientIdNumber);
}
