package com.udhr.backend.dto;

import java.time.Instant;

public record SyncResponse(
        String message,
        Instant timestamp
) {
}
