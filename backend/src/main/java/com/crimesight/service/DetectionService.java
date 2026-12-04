package com.crimesight.service;

import com.crimesight.dto.DetectionLogResponse;
import com.crimesight.dto.DetectionRequest;
import com.crimesight.entity.Criminal;
import com.crimesight.entity.DetectionLog;
import com.crimesight.entity.User;
import com.crimesight.repository.CriminalRepository;
import com.crimesight.repository.DetectionLogRepository;
import com.crimesight.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DetectionService {

    private final DetectionLogRepository detectionLogRepository;
    private final CriminalRepository criminalRepository;
    private final UserRepository userRepository;

    public DetectionService(
            DetectionLogRepository detectionLogRepository,
            CriminalRepository criminalRepository,
            UserRepository userRepository
    ) {
        this.detectionLogRepository = detectionLogRepository;
        this.criminalRepository = criminalRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public DetectionLogResponse recordDetection(DetectionRequest request, String userEmail) {
        DetectionLog log = new DetectionLog();
        log.setCriminalName(request.criminalName().trim());
        log.setLocation(request.location() != null && !request.location().isBlank()
                ? request.location().trim()
                : "Surveillance Feed");
        log.setConfidence(request.confidence());
        log.setSource(request.source() != null && !request.source().isBlank()
                ? request.source().trim()
                : "LIVE_SURVEILLANCE");

        if (request.criminalId() != null) {
            criminalRepository.findById(request.criminalId()).ifPresent(log::setCriminal);
        } else {
            criminalRepository.findFirstByNameIgnoreCase(request.criminalName().trim())
                    .ifPresent(log::setCriminal);
        }

        if (userEmail != null) {
            userRepository.findByEmail(userEmail).ifPresent(log::setDetectedBy);
        }

        DetectionLog saved = detectionLogRepository.save(log);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DetectionLogResponse> getRecentDetections() {
        return detectionLogRepository.findTop20ByOrderByDetectedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    private DetectionLogResponse toResponse(DetectionLog log) {
        Criminal criminal = log.getCriminal();
        User user = log.getDetectedBy();
        return new DetectionLogResponse(
                log.getId(),
                criminal != null ? criminal.getId() : null,
                log.getCriminalName(),
                log.getLocation(),
                log.getConfidence(),
                log.getSource(),
                log.getDetectedAt()
        );
    }
}
