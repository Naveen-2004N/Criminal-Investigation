package com.crimesight.controller;

import com.crimesight.dto.DetectionLogResponse;
import com.crimesight.dto.DetectionRequest;
import com.crimesight.service.DetectionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DetectionController {

    private final DetectionService detectionService;

    public DetectionController(DetectionService detectionService) {
        this.detectionService = detectionService;
    }

    @GetMapping("/detections")
    public ResponseEntity<List<DetectionLogResponse>> getRecentDetections() {
        return ResponseEntity.ok(detectionService.getRecentDetections());
    }

    @PostMapping("/detections")
    public ResponseEntity<DetectionLogResponse> logDetection(
            @Valid @RequestBody DetectionRequest request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(detectionService.recordDetection(request, email));
    }

    @PostMapping("/detect")
    public ResponseEntity<Map<String, String>> deprecatedDetect() {
        return ResponseEntity.badRequest().body(Map.of(
                "message", "Face descriptor matching is performed on the client; use POST /api/detections to log detections."
        ));
    }
}
