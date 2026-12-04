package com.crimesight.dto;

public record CriminalUpdateRequest(
        String status,
        String riskLevel,
        String crimesDone,
        String identificationMark
) {}
