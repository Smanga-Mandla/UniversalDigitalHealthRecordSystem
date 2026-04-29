package com.udhr.backend.repository;

import com.udhr.backend.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, String> {

    @Query("""
        select p from Patient p
        where lower(concat(p.firstName, ' ', p.lastName)) like lower(concat('%', :searchTerm, '%'))
           or p.idNumber like concat('%', :searchTerm, '%')
        order by p.lastName asc, p.firstName asc
        """)
    List<Patient> search(String searchTerm);
}
