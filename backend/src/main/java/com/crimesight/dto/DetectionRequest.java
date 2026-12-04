package com.crimesight.dto;

import jakarta.validation.constraints.NotBlank;

public record DetectionRequest(
        Long criminalId,
        @NotBlank(message = "Criminal name is required") String criminalName,
        String location,
        Double confidence,
        String source
) {}
