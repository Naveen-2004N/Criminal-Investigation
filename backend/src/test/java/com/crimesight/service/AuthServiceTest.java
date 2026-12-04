package com.crimesight.service;

import com.crimesight.dto.AuthResponse;
import com.crimesight.dto.LoginRequest;
import com.crimesight.dto.RegisterRequest;
import com.crimesight.entity.User;
import com.crimesight.exception.BadRequestException;
import com.crimesight.repository.UserRepository;
import com.crimesight.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthenticationManager authenticationManager;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService("test-secret-key", 86400000L);
        authService = new AuthService(userRepository, passwordEncoder, jwtService, authenticationManager);
    }

    @Test
    void registerCreatesUserAndReturnsJwtToken() {
        when(userRepository.existsByEmail("officer@crimesight.gov")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });

        AuthResponse response = authService.register(
                new RegisterRequest("Officer Maya", "officer@crimesight.gov", "Secret123", "CS-1042")
        );

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.email()).isEqualTo("officer@crimesight.gov");
        assertThat(response.badgeNumber()).isEqualTo("CS-1042");
        assertThat(response.token()).isNotBlank();
        assertThat(jwtService.extractUsername(response.token())).isEqualTo("officer@crimesight.gov");
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("dup@crimesight.gov")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("Dup User", "dup@crimesight.gov", "Secret123", null)
        )).isInstanceOf(BadRequestException.class)
          .hasMessageContaining("already exists");
    }

    @Test
    void loginAuthenticatesAndReturnsToken() {
        User user = new User();
        user.setId(7L);
        user.setName("Det. Arjun");
        user.setEmail("arjun@crimesight.gov");
        user.setPassword(passwordEncoder.encode("Pass1234"));
        user.setRole("INVESTIGATOR");
        user.setBadgeNumber("CS-2001");

        when(userRepository.findByEmail("arjun@crimesight.gov")).thenReturn(Optional.of(user));

        AuthResponse response = authService.login(new LoginRequest("arjun@crimesight.gov", "Pass1234"));

        assertThat(response.id()).isEqualTo(7L);
        assertThat(response.name()).isEqualTo("Det. Arjun");
        assertThat(response.token()).isNotBlank();
    }
}
