package com.crimesight.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "criminals")
public class Criminal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "father_name", nullable = false, length = 150)
    private String fatherName;

    @Column(name = "mother_name", nullable = false, length = 150)
    private String motherName;

    @Column(nullable = false, length = 30)
    private String gender;

    @Column(nullable = false)
    private LocalDate dob;

    @Column(name = "blood_group", nullable = false, length = 20)
    private String bloodGroup;

    @Column(name = "identification_mark", nullable = false, length = 500)
    private String identificationMark;

    @Column(nullable = false, length = 100)
    private String nationality;

    @Column(nullable = false, length = 100)
    private String religion;

    @Column(name = "crimes_done", nullable = false, columnDefinition = "TEXT")
    private String crimesDone;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "criminal_images", joinColumns = @JoinColumn(name = "criminal_id"))
    @OrderColumn(name = "image_order")
    @Column(name = "image_data", columnDefinition = "LONGTEXT", nullable = false)
    private List<String> images = new ArrayList<>();

    @Column(name = "face_descriptors", columnDefinition = "LONGTEXT")
    private String faceDescriptorsJson;

    @Column(nullable = false, length = 60)
    private String status = "Under Investigation";

    @Column(name = "risk_level", nullable = false, length = 30)
    private String riskLevel = "Low";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.status == null || this.status.isBlank()) {
            this.status = "Under Investigation";
        }
        if (this.riskLevel == null || this.riskLevel.isBlank()) {
            this.riskLevel = "Low";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFatherName() {
        return fatherName;
    }

    public void setFatherName(String fatherName) {
        this.fatherName = fatherName;
    }

    public String getMotherName() {
        return motherName;
    }

    public void setMotherName(String motherName) {
        this.motherName = motherName;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
        this.dob = dob;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getIdentificationMark() {
        return identificationMark;
    }

    public void setIdentificationMark(String identificationMark) {
        this.identificationMark = identificationMark;
    }

    public String getNationality() {
        return nationality;
    }

    public void setNationality(String nationality) {
        this.nationality = nationality;
    }

    public String getReligion() {
        return religion;
    }

    public void setReligion(String religion) {
        this.religion = religion;
    }

    public String getCrimesDone() {
        return crimesDone;
    }

    public void setCrimesDone(String crimesDone) {
        this.crimesDone = crimesDone;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images != null ? images : new ArrayList<>();
    }

    public String getFaceDescriptorsJson() {
        return faceDescriptorsJson;
    }

    public void setFaceDescriptorsJson(String faceDescriptorsJson) {
        this.faceDescriptorsJson = faceDescriptorsJson;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
