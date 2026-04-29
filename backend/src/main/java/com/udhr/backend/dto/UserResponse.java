package com.udhr.backend.dto;

import com.udhr.backend.model.AppUser;

public record UserResponse(
        Long id,
        String fullName,
        String username,
        String role,
    String facilityName,
    boolean mfaEnabled
) {
    public static UserResponse fromEntity(AppUser user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getRole().name(),
                user.getFacilityName(),
                user.isMfaEnabled()
        );
    }
}
