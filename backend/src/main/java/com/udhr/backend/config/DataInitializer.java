package com.udhr.backend.config;

import com.udhr.backend.model.AppUser;
import com.udhr.backend.model.MedicalRecord;
import com.udhr.backend.model.Patient;
import com.udhr.backend.model.UserRole;
import com.udhr.backend.repository.AppUserRepository;
import com.udhr.backend.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final AppUserRepository appUserRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(AppUserRepository appUserRepository, PatientRepository patientRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        if (patientRepository.count() == 0) {
            seedPatients();
        }
    }

    private void seedUsers() {
        upsertUser("Admin Dlamini", "admin.dlamini", UserRole.ADMIN, "Mbombela District Clinic");
        upsertUser("Dr Maseko", "dr.maseko", UserRole.DOCTOR, "Nelspruit Provincial Hospital");
        upsertUser("Nurse Mokoena", "nurse.mokoena", UserRole.NURSE, "Bushbuckridge CHC");
    }

    private void upsertUser(String fullName, String username, UserRole role, String facilityName) {
        AppUser user = appUserRepository.findByUsername(username)
                .orElseGet(AppUser::new);
        user.setFullName(fullName);
        user.setUsername(username);
        user.setRole(role);
        user.setFacilityName(facilityName);
        user.setPasswordHash(passwordEncoder.encode("Pass@123"));
        appUserRepository.save(user);
    }

    private void seedPatients() {
        Patient lindiwe = new Patient();
        lindiwe.setIdNumber("9001015800086");
        lindiwe.setFirstName("Lindiwe");
        lindiwe.setLastName("Mahlangu");
        lindiwe.setDob(LocalDate.of(1990, 1, 1));
        lindiwe.setSex("Female");
        lindiwe.setFacilityName("Nelspruit Provincial Hospital");
        lindiwe.setChronicConditions(List.of("Hypertension"));
        lindiwe.setAllergies(List.of("Penicillin"));
        lindiwe.addRecord(record(LocalDate.of(2026, 4, 5), "Routine blood pressure review", "Lifestyle counseling", "Amlodipine 5mg daily", "BP 142/93"));

        Patient sibusiso = new Patient();
        sibusiso.setIdNumber("8709235523084");
        sibusiso.setFirstName("Sibusiso");
        sibusiso.setLastName("Nkosi");
        sibusiso.setDob(LocalDate.of(1987, 9, 23));
        sibusiso.setSex("Male");
        sibusiso.setFacilityName("Bushbuckridge CHC");
        sibusiso.setChronicConditions(List.of("Type 2 Diabetes"));
        sibusiso.setAllergies(List.of("None recorded"));
        sibusiso.addRecord(record(LocalDate.of(2026, 3, 21), "Elevated glucose follow-up", "Diet adjustment and exercise plan", "Metformin 500mg twice daily", "HbA1c 8.2%"));

        patientRepository.save(lindiwe);
        patientRepository.save(sibusiso);
    }

    private MedicalRecord record(LocalDate visitDate, String diagnosis, String treatment, String prescription, String labResult) {
        MedicalRecord record = new MedicalRecord();
        record.setVisitDate(visitDate);
        record.setDiagnosis(diagnosis);
        record.setTreatment(treatment);
        record.setPrescription(prescription);
        record.setLabResult(labResult);
        return record;
    }
}
