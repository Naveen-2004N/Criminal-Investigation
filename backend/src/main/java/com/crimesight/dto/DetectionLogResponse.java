package com.crimesight.dto;

import java.time.LocalDateTime;

public record DetectionLogResponse(
        Long id,
        Long criminalId,
        String criminalName,
        String location,
        Double confidence,
        String source,
        LocalDateTime detectedAt
) {}
