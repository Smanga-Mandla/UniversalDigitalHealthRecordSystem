package com.udhr.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lab_results")
public class LabResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 13)
    private String patientIdNumber;

    @Column(nullable = false)
    private String testName;

    private Double numericValue;

    private String unit;

    private Double refRangeLow;

    private Double refRangeHigh;

    private String notes;

    @Column(nullable = false)
    private String recordedBy;

    @Column(nullable = false)
    private Instant recordedAt = Instant.now();

    public boolean isAbnormal() {
        if (numericValue == null) return false;
        if (refRangeLow != null && numericValue < refRangeLow) return true;
        if (refRangeHigh != null && numericValue > refRangeHigh) return true;
        return false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPatientIdNumber() { return patientIdNumber; }
    public void setPatientIdNumber(String patientIdNumber) { this.patientIdNumber = patientIdNumber; }
    public String getTestName() { return testName; }
    public void setTestName(String testName) { this.testName = testName; }
    public Double getNumericValue() { return numericValue; }
    public void setNumericValue(Double numericValue) { this.numericValue = numericValue; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public Double getRefRangeLow() { return refRangeLow; }
    public void setRefRangeLow(Double refRangeLow) { this.refRangeLow = refRangeLow; }
    public Double getRefRangeHigh() { return refRangeHigh; }
    public void setRefRangeHigh(Double refRangeHigh) { this.refRangeHigh = refRangeHigh; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getRecordedBy() { return recordedBy; }
    public void setRecordedBy(String recordedBy) { this.recordedBy = recordedBy; }
    public Instant getRecordedAt() { return recordedAt; }
    public void setRecordedAt(Instant recordedAt) { this.recordedAt = recordedAt; }
}
