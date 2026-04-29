package com.udhr.backend.dto;

import com.udhr.backend.model.Referral;
import com.udhr.backend.model.ReferralStatus;

import java.time.LocalDate;

public record ReferralResponse(
        Long id,
        String patientIdNumber,
        String patientName,
        String fromFacility,
        String toFacility,
        String department,
        String clinicalReason,
        String referredBy,
        LocalDate referralDate,
        ReferralStatus status,
        String feedback
) {
    public static ReferralResponse fromEntity(Referral r) {
        return new ReferralResponse(
                r.getId(),
                r.getPatientIdNumber(),
                r.getPatientName(),
                r.getFromFacility(),
                r.getToFacility(),
                r.getDepartment(),
                r.getClinicalReason(),
                r.getReferredBy(),
                r.getReferralDate(),
                r.getStatus(),
                r.getFeedback()
        );
    }
}
