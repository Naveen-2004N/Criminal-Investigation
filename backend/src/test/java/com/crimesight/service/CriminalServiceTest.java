package com.crimesight.service;

import com.crimesight.dto.CriminalRequest;
import com.crimesight.dto.CriminalResponse;
import com.crimesight.dto.DashboardStatsResponse;
import com.crimesight.dto.FaceDescriptorResponse;
import com.crimesight.entity.Criminal;
import com.crimesight.repository.CriminalRepository;
import com.crimesight.repository.DetectionLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CriminalServiceTest {

    @Mock
    private CriminalRepository criminalRepository;

    @Mock
    private DetectionLogRepository detectionLogRepository;

    private CriminalService criminalService;

    @BeforeEach
    void setUp() {
        criminalService = new CriminalService(criminalRepository, detectionLogRepository, new ObjectMapper());
    }

    @Test
    void registerCriminalPersistsDescriptorsAndImages() {
        when(criminalRepository.save(any(Criminal.class))).thenAnswer(inv -> {
            Criminal c = inv.getArgument(0);
            c.setId(42L);
            return c;
        });

        CriminalRequest request = new CriminalRequest(
                "Vikram Rathore",
                "Rajesh Rathore",
                "Sunita Rathore",
                "Male",
                LocalDate.of(1988, 3, 21),
                "B+",
                "Scorpion tattoo on neck",
                "Indian",
                "Hindu",
                "Extortion, Arms trafficking",
                List.of("data:image/jpeg;base64,abc"),
                List.of(List.of(0.11, -0.22, 0.33)),
                "Wanted",
                "High"
        );

        CriminalResponse response = criminalService.registerCriminal(request);

        assertThat(response.id()).isEqualTo(42L);
        assertThat(response.status()).isEqualTo("Wanted");
        assertThat(response.riskLevel()).isEqualTo("High");
        assertThat(response.faceDescriptors()).hasSize(1);
        assertThat(response.faceDescriptors().get(0)).containsExactly(0.11, -0.22, 0.33);
    }

    @Test
    void getFaceDescriptorsReturnsEnrolledProfiles() {
        Criminal criminal = new Criminal();
        criminal.setId(5L);
        criminal.setName("Alisha Petrov");
        criminal.setFaceDescriptorsJson("[[0.5,0.25]]");

        when(criminalRepository.findAllWithFaceDescriptors()).thenReturn(List.of(criminal));

        List<FaceDescriptorResponse> descriptors = criminalService.getFaceDescriptors();
        assertThat(descriptors).hasSize(1);
        assertThat(descriptors.get(0).name()).isEqualTo("Alisha Petrov");
        assertThat(descriptors.get(0).faceDescriptors().get(0)).containsExactly(0.5, 0.25);
    }

    @Test
    void getDashboardStatsAggregatesCounts() {
        when(criminalRepository.count()).thenReturn(10L);
        when(criminalRepository.countByRiskLevelIgnoreCase("High")).thenReturn(5L);
        when(criminalRepository.countByRiskLevelIgnoreCase("Medium")).thenReturn(4L);
        when(criminalRepository.countByRiskLevelIgnoreCase("Low")).thenReturn(1L);
        when(criminalRepository.countByStatusIgnoreCase("Wanted")).thenReturn(3L);
        when(criminalRepository.countByStatusIgnoreCase("At Large")).thenReturn(4L);
        when(criminalRepository.countByStatusIgnoreCase("Under Investigation")).thenReturn(3L);
        when(criminalRepository.countByStatusIgnoreCase("Captured")).thenReturn(0L);
        when(criminalRepository.findAllWithFaceDescriptors()).thenReturn(List.of());
        when(detectionLogRepository.count()).thenReturn(2L);
        when(detectionLogRepository.findTop20ByOrderByDetectedAtDesc()).thenReturn(List.of());

        DashboardStatsResponse stats = criminalService.getDashboardStats();
        assertThat(stats.totalCriminals()).isEqualTo(10L);
        assertThat(stats.highRiskCount()).isEqualTo(5L);
        assertThat(stats.totalDetections()).isEqualTo(2L);
    }

    @Test
    void deleteCriminalDetachesDetectionLogsBeforeDeleting() {
        Criminal criminal = new Criminal();
        criminal.setId(17L);
        criminal.setName("Yashwanth");
        when(criminalRepository.findById(17L)).thenReturn(java.util.Optional.of(criminal));

        criminalService.deleteCriminal(17L);

        verify(detectionLogRepository).detachCriminal(17L);
        verify(criminalRepository).delete(criminal);
    }
}
