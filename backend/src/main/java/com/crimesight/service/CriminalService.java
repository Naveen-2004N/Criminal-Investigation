package com.crimesight.service;

import com.crimesight.dto.CriminalRequest;
import com.crimesight.dto.CriminalResponse;
import com.crimesight.dto.CriminalUpdateRequest;
import com.crimesight.dto.DashboardStatsResponse;
import com.crimesight.dto.DetectionLogResponse;
import com.crimesight.dto.FaceDescriptorResponse;
import com.crimesight.entity.Criminal;
import com.crimesight.entity.DetectionLog;
import com.crimesight.exception.ResourceNotFoundException;
import com.crimesight.repository.CriminalRepository;
import com.crimesight.repository.DetectionLogRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

@Service
public class CriminalService {

    private static final TypeReference<List<List<Double>>> DESCRIPTORS_TYPE = new TypeReference<>() {};

    private final CriminalRepository criminalRepository;
    private final DetectionLogRepository detectionLogRepository;
    private final ObjectMapper objectMapper;

    public CriminalService(
            CriminalRepository criminalRepository,
            DetectionLogRepository detectionLogRepository,
            ObjectMapper objectMapper
    ) {
        this.criminalRepository = criminalRepository;
        this.detectionLogRepository = detectionLogRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public CriminalResponse registerCriminal(CriminalRequest request) {
        Criminal criminal = new Criminal();
        criminal.setName(request.name().trim());
        criminal.setFatherName(request.fatherName().trim());
        criminal.setMotherName(request.motherName().trim());
        criminal.setGender(request.gender().trim());
        criminal.setDob(request.dob());
        criminal.setBloodGroup(request.bloodGroup().trim());
        criminal.setIdentificationMark(request.identificationMark().trim());
        criminal.setNationality(request.nationality().trim());
        criminal.setReligion(request.religion().trim());
        criminal.setCrimesDone(request.crimesDone().trim());
        criminal.setImages(request.images());
        criminal.setFaceDescriptorsJson(serializeDescriptors(request.faceDescriptors()));
        if (request.status() != null && !request.status().isBlank()) {
            criminal.setStatus(request.status().trim());
        }
        if (request.riskLevel() != null && !request.riskLevel().isBlank()) {
            criminal.setRiskLevel(request.riskLevel().trim());
        }

        Criminal saved = criminalRepository.save(criminal);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CriminalResponse> getCriminals(String search, String status, String riskLevel, int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 100));
        return criminalRepository.searchCriminals(
                        emptyToNull(search),
                        emptyToNull(status),
                        emptyToNull(riskLevel),
                        PageRequest.of(0, safeLimit)
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CriminalResponse getCriminalById(Long id) {
        Criminal criminal = criminalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Criminal not found"));
        return toResponse(criminal);
    }

    @Transactional
    public CriminalResponse updateCriminal(Long id, CriminalUpdateRequest request) {
        Criminal criminal = criminalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Criminal not found"));

        if (request.status() != null && !request.status().isBlank()) {
            criminal.setStatus(request.status().trim());
        }
        if (request.riskLevel() != null && !request.riskLevel().isBlank()) {
            criminal.setRiskLevel(request.riskLevel().trim());
        }
        if (request.crimesDone() != null && !request.crimesDone().isBlank()) {
            criminal.setCrimesDone(request.crimesDone().trim());
        }
        if (request.identificationMark() != null && !request.identificationMark().isBlank()) {
            criminal.setIdentificationMark(request.identificationMark().trim());
        }

        return toResponse(criminalRepository.save(criminal));
    }

    @Transactional
    public void deleteCriminal(Long id) {
        Criminal criminal = criminalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Criminal not found"));
        // Preserve historical detection logs while removing the foreign key reference
        detectionLogRepository.detachCriminal(id);
        criminalRepository.delete(criminal);
    }

    @Transactional(readOnly = true)
    public List<FaceDescriptorResponse> getFaceDescriptors() {
        return criminalRepository.findAllWithFaceDescriptors().stream()
                .map(c -> new FaceDescriptorResponse(
                        c.getId(),
                        c.getName(),
                        deserializeDescriptors(c.getFaceDescriptorsJson())
                ))
                .filter(d -> !d.faceDescriptors().isEmpty())
                .toList();
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long total = criminalRepository.count();
        long high = criminalRepository.countByRiskLevelIgnoreCase("High");
        long medium = criminalRepository.countByRiskLevelIgnoreCase("Medium");
        long low = criminalRepository.countByRiskLevelIgnoreCase("Low");
        long wanted = criminalRepository.countByStatusIgnoreCase("Wanted");
        long atLarge = criminalRepository.countByStatusIgnoreCase("At Large");
        long underInvestigation = criminalRepository.countByStatusIgnoreCase("Under Investigation");
        long captured = criminalRepository.countByStatusIgnoreCase("Captured");
        long biometricEnrolled = criminalRepository.findAllWithFaceDescriptors().size();
        long totalDetections = detectionLogRepository.count();

        List<DetectionLogResponse> recentDetections = detectionLogRepository.findTop20ByOrderByDetectedAtDesc()
                .stream()
                .limit(6)
                .map(this::toDetectionResponse)
                .toList();

        return new DashboardStatsResponse(
                total,
                high,
                medium,
                low,
                wanted,
                atLarge,
                underInvestigation,
                captured,
                biometricEnrolled,
                totalDetections,
                recentDetections
        );
    }

    private CriminalResponse toResponse(Criminal c) {
        return new CriminalResponse(
                c.getId(),
                c.getName(),
                c.getFatherName(),
                c.getMotherName(),
                c.getGender(),
                c.getDob(),
                c.getBloodGroup(),
                c.getIdentificationMark(),
                c.getNationality(),
                c.getReligion(),
                c.getCrimesDone(),
                c.getImages(),
                deserializeDescriptors(c.getFaceDescriptorsJson()),
                c.getStatus(),
                c.getRiskLevel(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }

    private DetectionLogResponse toDetectionResponse(DetectionLog log) {
        return new DetectionLogResponse(
                log.getId(),
                log.getCriminal() != null ? log.getCriminal().getId() : null,
                log.getCriminalName(),
                log.getLocation(),
                log.getConfidence(),
                log.getSource(),
                log.getDetectedAt()
        );
    }

    private String serializeDescriptors(List<List<Double>> descriptors) {
        if (descriptors == null || descriptors.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(descriptors);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to serialize face descriptors", e);
        }
    }

    private List<List<Double>> deserializeDescriptors(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, DESCRIPTORS_TYPE);
        } catch (JsonProcessingException e) {
            return Collections.emptyList();
        }
    }

    private String emptyToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
