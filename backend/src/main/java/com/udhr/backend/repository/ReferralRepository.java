package com.udhr.backend.repository;

import com.udhr.backend.model.Referral;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReferralRepository extends JpaRepository<Referral, Long> {
    List<Referral> findByPatientIdNumberOrderByReferralDateDesc(String patientIdNumber);
    List<Referral> findAllByOrderByReferralDateDescCreatedAtDesc();
}
