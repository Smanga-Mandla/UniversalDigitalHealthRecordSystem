package com.udhr.backend.service;

import com.udhr.backend.dto.ReferralRequest;
import com.udhr.backend.dto.ReferralResponse;
import com.udhr.backend.model.Referral;
import com.udhr.backend.model.ReferralStatus;
import com.udhr.backend.repository.ReferralRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class ReferralService {

    private final ReferralRepository referralRepository;
    private final AuditService auditService;

    public ReferralService(ReferralRepository referralRepository, AuditService auditService) {
        this.referralRepository = referralRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<ReferralResponse> getAll() {
        return referralRepository.findAllByOrderByReferralDateDescCreatedAtDesc()
                .stream().map(ReferralResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public List<ReferralResponse> getForPatient(String patientIdNumber) {
        return referralRepository.findByPatientIdNumberOrderByReferralDateDesc(patientIdNumber)
                .stream().map(ReferralResponse::fromEntity).toList();
    }

    public ReferralResponse create(ReferralRequest request, String username) {
        Referral referral = new Referral();
        referral.setPatientIdNumber(request.patientIdNumber().trim());
        referral.setPatientName(request.patientName().trim());
        referral.setFromFacility(request.fromFacility().trim());
        referral.setToFacility(request.toFacility().trim());
        referral.setDepartment(request.department().trim());
        referral.setClinicalReason(request.clinicalReason().trim());
        referral.setReferredBy(request.referredBy().trim());
        referral.setReferralDate(request.referralDate());
        referral.setStatus(ReferralStatus.PENDING);
        Referral saved = referralRepository.save(referral);
        auditService.log(username, "REFERRAL_CREATED",
                "Referral for " + request.patientName() + " to " + request.toFacility() + " (" + request.department() + ")",
                request.patientIdNumber());
        return ReferralResponse.fromEntity(saved);
    }

    public ReferralResponse updateStatus(Long id, ReferralStatus status, String feedback, String username) {
        Referral referral = referralRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Referral not found"));
        referral.setStatus(status);
        if (feedback != null && !feedback.isBlank()) {
            referral.setFeedback(feedback.trim());
        }
        auditService.log(username, "REFERRAL_STATUS_CHANGED",
                "Referral " + id + " changed to " + status, referral.getPatientIdNumber());
        return ReferralResponse.fromEntity(referralRepository.save(referral));
    }
}
