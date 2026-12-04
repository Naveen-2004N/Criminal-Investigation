package com.crimesight.dto;

import java.util.List;

public record FaceDescriptorResponse(
        Long id,
        String name,
        List<List<Double>> faceDescriptors
) {}
