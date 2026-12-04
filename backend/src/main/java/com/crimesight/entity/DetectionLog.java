package com.crimesight.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "detection_logs")
public class DetectionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "criminal_id")
    private Criminal criminal;

    @Column(name = "criminal_name", nullable = false, length = 150)
    private String criminalName;

    @Column(nullable = false, length = 150)
    private String location = "Surveillance Feed";

    @Column
    private Double confidence;

    @Column(nullable = false, length = 50)
    private String source = "LIVE_SURVEILLANCE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "detected_by_user_id")
    private User detectedBy;

    @Column(name = "detected_at", nullable = false, updatable = false)
    private LocalDateTime detectedAt;

    @PrePersist
    protected void onCreate() {
        if (this.detectedAt == null) {
            this.detectedAt = LocalDateTime.now();
        }
        if (this.location == null || this.location.isBlank()) {
            this.location = "Surveillance Feed";
        }
        if (this.source == null || this.source.isBlank()) {
            this.source = "LIVE_SURVEILLANCE";
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Criminal getCriminal() {
        return criminal;
    }

    public void setCriminal(Criminal criminal) {
        this.criminal = criminal;
    }

    public String getCriminalName() {
        return criminalName;
    }

    public void setCriminalName(String criminalName) {
        this.criminalName = criminalName;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Double getConfidence() {
        return confidence;
    }

    public void setConfidence(Double confidence) {
        this.confidence = confidence;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public User getDetectedBy() {
        return detectedBy;
    }

    public void setDetectedBy(User detectedBy) {
        this.detectedBy = detectedBy;
    }

    public LocalDateTime getDetectedAt() {
        return detectedAt;
    }

    public void setDetectedAt(LocalDateTime detectedAt) {
        this.detectedAt = detectedAt;
    }
}
