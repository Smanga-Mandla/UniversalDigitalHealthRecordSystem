package com.udhr.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {

    // Presentation-only controller stub. No database or business logic is wired.

    @GetMapping("/{idNumber}")
    public ResponseEntity<Map<String, String>> getById(@PathVariable String idNumber) {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(Map.of("message", "Backend is mocked for presentation", "idNumber", idNumber));
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> create(@RequestBody Map<String, Object> payload) {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(Map.of("message", "Patient creation endpoint is stubbed"));
    }

    @PostMapping("/{idNumber}/records")
    public ResponseEntity<Map<String, String>> addRecord(@PathVariable String idNumber,
                                                          @RequestBody Map<String, Object> payload) {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(Map.of("message", "Record endpoint is stubbed", "idNumber", idNumber));
    }
}
