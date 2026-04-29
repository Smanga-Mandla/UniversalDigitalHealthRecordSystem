package com.udhr.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserCreateRequest(
        @NotBlank String fullName,
        @NotBlank String username,
        @NotBlank @Size(min = 8) String password,
        @NotBlank String role,
        @NotBlank String facilityName
) {
}
