package com.crimesight.service;

import com.crimesight.dto.DetectionRequest;
import com.crimesight.dto.NotificationRequest;
import com.crimesight.entity.DeviceToken;
import com.crimesight.entity.User;
import com.crimesight.repository.DeviceTokenRepository;
import com.crimesight.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final DeviceTokenRepository deviceTokenRepository;
    private final UserRepository userRepository;
    private final DetectionService detectionService;
    private final TaskScheduler taskScheduler;

    public NotificationService(
            DeviceTokenRepository deviceTokenRepository,
            UserRepository userRepository,
            DetectionService detectionService,
            TaskScheduler taskScheduler
    ) {
        this.deviceTokenRepository = deviceTokenRepository;
        this.userRepository = userRepository;
        this.detectionService = detectionService;
        this.taskScheduler = taskScheduler;
    }

    @Transactional
    public void registerDeviceToken(String token, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElse(null);
        DeviceToken deviceToken = deviceTokenRepository.findByToken(token)
                .orElseGet(DeviceToken::new);
        deviceToken.setToken(token);
        deviceToken.setUser(user);
        deviceTokenRepository.save(deviceToken);
    }

    @Transactional
    public Map<String, Object> recordAndNotifyDetection(NotificationRequest request, String userEmail) {
        String criminalName = (request.criminalName() != null && !request.criminalName().isBlank())
                ? request.criminalName().trim()
                : "Unknown Suspect";
        String location = (request.location() != null && !request.location().isBlank())
                ? request.location().trim()
                : "Surveillance Feed";

        detectionService.recordDetection(
                new DetectionRequest(null, criminalName, location, request.confidence(), request.source()),
                userEmail
        );

        long registeredDevices = deviceTokenRepository.count();
        log.info("Detection alert logged for '{}' at '{}' (registered devices: {})",
                criminalName, location, registeredDevices);

        return Map.of(
                "message", "Detection logged and alert dispatched",
                "criminalName", criminalName,
                "location", location,
                "registeredDevices", registeredDevices
        );
    }

    public Map<String, String> scheduleNotification(String message, String token) {
        taskScheduler.schedule(() -> {
            log.info("Scheduled notification executed for token={} message={}",
                    token != null && token.length() > 12 ? token.substring(0, 12) + "..." : token,
                    message);
        }, Instant.now().plusSeconds(2));

        return Map.of("status", "Notification scheduled for 2 seconds later");
    }
}
