package com.udhr.backend.service;

import com.udhr.backend.dto.DrugInteractionRequest;
import com.udhr.backend.dto.DrugInteractionResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class DrugSafetyService {

    private static final class Rule {
        final String severity;
        final String description;

        Rule(String severity, String description) {
            this.severity = severity;
            this.description = description;
        }
    }

    private final Map<String, Rule> interactionRules = new HashMap<>();

    public DrugSafetyService() {
        putRule("warfarin", "aspirin", "HIGH", "Increased bleeding risk.");
        putRule("warfarin", "ibuprofen", "HIGH", "Increased bleeding risk.");
        putRule("metformin", "contrast dye", "MODERATE", "Risk of lactic acidosis around contrast imaging.");
        putRule("lisinopril", "spironolactone", "MODERATE", "Risk of hyperkalemia.");
        putRule("amlodipine", "simvastatin", "MODERATE", "May increase simvastatin blood levels.");
    }

    public DrugInteractionResponse checkInteractions(DrugInteractionRequest request) {
        List<String> drugs = request.drugNames().stream()
                .filter(name -> name != null && !name.isBlank())
                .map(name -> name.trim().toLowerCase())
                .distinct()
                .toList();

        List<DrugInteractionResponse.DrugInteraction> found = new ArrayList<>();
        Set<String> seenPairs = new HashSet<>();

        for (int i = 0; i < drugs.size(); i++) {
            for (int j = i + 1; j < drugs.size(); j++) {
                String key = pairKey(drugs.get(i), drugs.get(j));
                Rule rule = interactionRules.get(key);
                if (rule != null && seenPairs.add(key)) {
                    found.add(new DrugInteractionResponse.DrugInteraction(
                            drugs.get(i),
                            drugs.get(j),
                            rule.severity,
                            rule.description
                    ));
                }
            }
        }

        return new DrugInteractionResponse(!found.isEmpty(), found);
    }

    private void putRule(String a, String b, String severity, String description) {
        interactionRules.put(pairKey(a, b), new Rule(severity, description));
    }

    private String pairKey(String a, String b) {
        return a.compareTo(b) <= 0 ? a + "|" + b : b + "|" + a;
    }
}
