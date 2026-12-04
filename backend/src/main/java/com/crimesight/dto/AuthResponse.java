package com.crimesight.dto;

public record AuthResponse(
        Long id,
        String name,
        String email,
        String role,
        String badgeNumber,
        String token
) {}
