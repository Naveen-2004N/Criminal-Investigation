package com.crimesight.dto;

import jakarta.validation.constraints.NotBlank;

public record SketchRequest(
        @NotBlank(message = "Prompt is required") String prompt
) {}
