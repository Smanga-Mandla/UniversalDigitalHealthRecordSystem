package com.udhr.backend.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record DrugInteractionRequest(
        @NotEmpty List<String> drugNames
) {}
