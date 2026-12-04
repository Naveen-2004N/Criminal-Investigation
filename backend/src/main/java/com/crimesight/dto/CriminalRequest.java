package com.crimesight.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record CriminalRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Father's name is required") String fatherName,
        @NotBlank(message = "Mother's name is required") String motherName,
        @NotBlank(message = "Gender is required") String gender,
        @NotNull(message = "Date of birth is required") LocalDate dob,
        @NotBlank(message = "Blood group is required") String bloodGroup,
        @NotBlank(message = "Identification mark is required") String identificationMark,
        @NotBlank(message = "Nationality is required") String nationality,
        @NotBlank(message = "Religion is required") String religion,
        @NotBlank(message = "Crimes are required") String crimesDone,
        @NotEmpty(message = "At least one image is required") List<String> images,
        @NotEmpty(message = "Face descriptors could not be generated from the images.") List<List<Double>> faceDescriptors,
        String status,
        String riskLevel
) {}
