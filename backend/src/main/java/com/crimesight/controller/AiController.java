package com.crimesight.controller;

import com.crimesight.dto.SketchRequest;
import com.crimesight.dto.SketchResponse;
import com.crimesight.service.AiSketchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiSketchService aiSketchService;

    public AiController(AiSketchService aiSketchService) {
        this.aiSketchService = aiSketchService;
    }

    @PostMapping("/generate-sketch")
    public ResponseEntity<SketchResponse> generateSketch(@Valid @RequestBody SketchRequest request) {
        return ResponseEntity.ok(aiSketchService.generateSketch(request.prompt()));
    }
}
