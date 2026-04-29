package com.udhr.backend.dto;

import java.util.List;

public record DrugInteractionResponse(
        boolean hasInteractions,
        List<DrugInteraction> interactions
) {
    public record DrugInteraction(String drug1, String drug2, String severity, String description) {}
}
