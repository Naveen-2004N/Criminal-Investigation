package com.crimesight.controller;

import com.crimesight.config.SecurityConfig;
import com.crimesight.dto.CriminalResponse;
import com.crimesight.dto.DashboardStatsResponse;
import com.crimesight.security.CustomUserDetailsService;
import com.crimesight.security.JwtAuthenticationFilter;
import com.crimesight.security.JwtService;
import com.crimesight.service.CriminalService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CriminalController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class})
class CriminalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CriminalService criminalService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void unauthenticatedRequestReturns401() throws Exception {
        mockMvc.perform(get("/api/criminals"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "admin@crimesight.gov", roles = "ADMIN")
    void authenticatedRequestReturnsCriminals() throws Exception {
        CriminalResponse sample = new CriminalResponse(
                1L,
                "Vikram Rathore",
                "Rajesh Rathore",
                "Sunita Rathore",
                "Male",
                LocalDate.of(1988, 3, 21),
                "B+",
                "Scorpion tattoo",
                "Indian",
                "Hindu",
                "Extortion",
                List.of("https://placehold.co/400x400"),
                List.of(),
                "Wanted",
                "High",
                LocalDateTime.now(),
                LocalDateTime.now()
        );

        when(criminalService.getCriminals(null, null, null, 50)).thenReturn(List.of(sample));

        mockMvc.perform(get("/api/criminals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Vikram Rathore"))
                .andExpect(jsonPath("$[0].riskLevel").value("High"));
    }

    @Test
    @WithMockUser(username = "admin@crimesight.gov", roles = "ADMIN")
    void statsEndpointReturnsAggregatedMetrics() throws Exception {
        when(criminalService.getDashboardStats()).thenReturn(
                new DashboardStatsResponse(10, 4, 4, 2, 3, 4, 3, 0, 2, 5, List.of())
        );

        mockMvc.perform(get("/api/criminals/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCriminals").value(10))
                .andExpect(jsonPath("$.highRiskCount").value(4))
                .andExpect(jsonPath("$.totalDetections").value(5));
    }
}
