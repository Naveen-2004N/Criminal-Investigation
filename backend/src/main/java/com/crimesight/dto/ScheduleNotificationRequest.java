package com.crimesight.dto;

public record ScheduleNotificationRequest(
        String message,
        String token
) {}
