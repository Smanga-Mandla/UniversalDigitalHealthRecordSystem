package com.udhr.backend.model;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "referrals")
public class Referral {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 13)
    private String patientIdNumber;

    @Column(nullable = false)
    private String patientName;

    @Column(nullable = false)
    private String fromFacility;

    @Column(nullable = false)
    private String toFacility;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false, length = 1000)
    private String clinicalReason;

    @Column(nullable = false)
    private String referredBy;

    @Column(nullable = false)
    private LocalDate referralDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReferralStatus status = ReferralStatus.PENDING;

    @Column(length = 1000)
    private String feedback;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPatientIdNumber() { return patientIdNumber; }
    public void setPatientIdNumber(String patientIdNumber) { this.patientIdNumber = patientIdNumber; }
    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    public String getFromFacility() { return fromFacility; }
    public void setFromFacility(String fromFacility) { this.fromFacility = fromFacility; }
    public String getToFacility() { return toFacility; }
    public void setToFacility(String toFacility) { this.toFacility = toFacility; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getClinicalReason() { return clinicalReason; }
    public void setClinicalReason(String clinicalReason) { this.clinicalReason = clinicalReason; }
    public String getReferredBy() { return referredBy; }
    public void setReferredBy(String referredBy) { this.referredBy = referredBy; }
    public LocalDate getReferralDate() { return referralDate; }
    public void setReferralDate(LocalDate referralDate) { this.referralDate = referralDate; }
    public ReferralStatus getStatus() { return status; }
    public void setStatus(ReferralStatus status) { this.status = status; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
