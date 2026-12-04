package com.crimesight.dto;

import java.util.List;

public record DashboardStatsResponse(
        long totalCriminals,
        long highRiskCount,
        long mediumRiskCount,
        long lowRiskCount,
        long wantedCount,
        long atLargeCount,
        long underInvestigationCount,
        long capturedCount,
        long biometricEnrolledCount,
        long totalDetections,
        List<DetectionLogResponse> recentDetections
) {}
