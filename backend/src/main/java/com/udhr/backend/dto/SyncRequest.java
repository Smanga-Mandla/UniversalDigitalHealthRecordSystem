package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record SyncRequest(
        @NotBlank String facilityName
) {
}
