package com.udhr.backend.repository;

import com.udhr.backend.model.LabResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LabResultRepository extends JpaRepository<LabResult, Long> {
    List<LabResult> findByPatientIdNumberOrderByRecordedAtDesc(String patientIdNumber);
}
