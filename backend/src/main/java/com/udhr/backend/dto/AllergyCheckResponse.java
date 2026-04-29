package com.udhr.backend.dto;

import java.util.List;

public record AllergyCheckResponse(
        boolean hasAlert,
        List<String> matchedAllergens,
        String message
) {}
