package com.crimesight.controller;

import com.crimesight.dto.DeviceTokenRequest;
import com.crimesight.dto.NotificationRequest;
import com.crimesight.dto.ScheduleNotificationRequest;
import com.crimesight.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping("/api/notify/register-device")
    public ResponseEntity<Map<String, String>> registerDevice(
            @Valid @RequestBody DeviceTokenRequest request,
            Authentication authentication
    ) {
        notificationService.registerDeviceToken(request.token(), authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Device registered successfully"));
    }

    @PostMapping("/api/notify/detection")
    public ResponseEntity<Map<String, Object>> sendDetectionNotification(
            @RequestBody NotificationRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(notificationService.recordAndNotifyDetection(request, authentication.getName()));
    }

    @PostMapping({"/schedule-notification", "/api/notify/schedule"})
    public ResponseEntity<Map<String, String>> scheduleNotification(
            @RequestBody ScheduleNotificationRequest request
    ) {
        return ResponseEntity.ok(notificationService.scheduleNotification(request.message(), request.token()));
    }
}
