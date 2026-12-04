package com.crimesight.dto;

public record NotificationRequest(
        String criminalName,
        String location,
        Double confidence,
        String source
) {}
