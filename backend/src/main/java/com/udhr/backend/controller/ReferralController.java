package com.udhr.backend.controller;

import com.udhr.backend.dto.ReferralRequest;
import com.udhr.backend.dto.ReferralResponse;
import com.udhr.backend.model.ReferralStatus;
import com.udhr.backend.service.ReferralService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/referrals")
public class ReferralController {

    private final ReferralService referralService;

    public ReferralController(ReferralService referralService) {
        this.referralService = referralService;
    }

    @GetMapping
    public List<ReferralResponse> getAll() {
        return referralService.getAll();
    }

    @GetMapping("/patient/{idNumber}")
    public List<ReferralResponse> getForPatient(@PathVariable String idNumber) {
        return referralService.getForPatient(idNumber);
    }

    @PostMapping
    public ReferralResponse create(@Valid @RequestBody ReferralRequest request, Authentication auth) {
        return referralService.create(request, auth.getName());
    }

    @PatchMapping("/{id}/status")
    public ReferralResponse updateStatus(
            @PathVariable Long id,
            @RequestParam ReferralStatus status,
            @RequestParam(required = false) String feedback,
            Authentication auth) {
        return referralService.updateStatus(id, status, feedback, auth.getName());
    }
}
