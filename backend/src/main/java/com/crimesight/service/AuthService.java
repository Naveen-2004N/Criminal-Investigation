package com.crimesight.service;

import com.crimesight.dto.AuthResponse;
import com.crimesight.dto.LoginRequest;
import com.crimesight.dto.RegisterRequest;
import com.crimesight.entity.User;
import com.crimesight.exception.BadRequestException;
import com.crimesight.exception.ResourceNotFoundException;
import com.crimesight.repository.UserRepository;
import com.crimesight.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("User already exists");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole("INVESTIGATOR");
        user.setBadgeNumber(
                request.badgeNumber() != null && !request.badgeNumber().isBlank()
                        ? request.badgeNumber().trim()
                        : "CS-" + (1000 + (int) (Math.random() * 9000))
        );

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getEmail(), Map.of("id", saved.getId(), "role", saved.getRole()));
        return toAuthResponse(saved, token);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = jwtService.generateToken(user.getEmail(), Map.of("id", user.getId(), "role", user.getRole()));
        return toAuthResponse(user, token);
    }

    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toAuthResponse(user, null);
    }

    private AuthResponse toAuthResponse(User user, String token) {
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getBadgeNumber(),
                token
        );
    }
}
