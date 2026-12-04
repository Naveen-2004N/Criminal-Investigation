package com.crimesight.controller;

import com.crimesight.dto.CriminalRequest;
import com.crimesight.dto.CriminalResponse;
import com.crimesight.dto.CriminalUpdateRequest;
import com.crimesight.dto.DashboardStatsResponse;
import com.crimesight.dto.FaceDescriptorResponse;
import com.crimesight.service.CriminalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/criminals")
public class CriminalController {

    private final CriminalService criminalService;

    public CriminalController(CriminalService criminalService) {
        this.criminalService = criminalService;
    }

    @PostMapping
    public ResponseEntity<CriminalResponse> registerCriminal(@Valid @RequestBody CriminalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(criminalService.registerCriminal(request));
    }

    @GetMapping
    public ResponseEntity<List<CriminalResponse>> getCriminals(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String riskLevel,
            @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(criminalService.getCriminals(search, status, riskLevel, limit));
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(criminalService.getDashboardStats());
    }

    @GetMapping("/descriptors")
    public ResponseEntity<List<FaceDescriptorResponse>> getFaceDescriptors() {
        return ResponseEntity.ok(criminalService.getFaceDescriptors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CriminalResponse> getCriminalById(@PathVariable Long id) {
        return ResponseEntity.ok(criminalService.getCriminalById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CriminalResponse> updateCriminal(
            @PathVariable Long id,
            @RequestBody CriminalUpdateRequest request
    ) {
        return ResponseEntity.ok(criminalService.updateCriminal(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCriminal(@PathVariable Long id) {
        criminalService.deleteCriminal(id);
        return ResponseEntity.ok(Map.of("message", "Criminal removed"));
    }
}
