package com.udhr.backend.dto;

import java.util.List;

public record ReportOverviewResponse(
        long totalPatients,
        long totalUsers,
        long totalFacilities,
        long totalVisits,
        long chronicPatients,
        List<String> facilities
) {
}
