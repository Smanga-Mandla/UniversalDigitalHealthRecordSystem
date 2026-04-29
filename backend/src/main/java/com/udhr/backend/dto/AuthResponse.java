package com.udhr.backend.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {
}
