package com.crimesight.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CriminalResponse(
        Long id,
        String name,
        String fatherName,
        String motherName,
        String gender,
        LocalDate dob,
        String bloodGroup,
        String identificationMark,
        String nationality,
        String religion,
        String crimesDone,
        List<String> images,
        List<List<Double>> faceDescriptors,
        String status,
        String riskLevel,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
