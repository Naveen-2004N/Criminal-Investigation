package com.crimesight.config;

import com.crimesight.entity.Criminal;
import com.crimesight.entity.DetectionLog;
import com.crimesight.entity.User;
import com.crimesight.repository.CriminalRepository;
import com.crimesight.repository.DetectionLogRepository;
import com.crimesight.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CriminalRepository criminalRepository;
    private final UserRepository userRepository;
    private final DetectionLogRepository detectionLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;
    private final boolean seedEnabled;

    public DataSeeder(
            CriminalRepository criminalRepository,
            UserRepository userRepository,
            DetectionLogRepository detectionLogRepository,
            PasswordEncoder passwordEncoder,
            ObjectMapper objectMapper,
            @Value("${app.seed.enabled:true}") boolean seedEnabled
    ) {
        this.criminalRepository = criminalRepository;
        this.userRepository = userRepository;
        this.detectionLogRepository = detectionLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
        this.seedEnabled = seedEnabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        User defaultAdmin = seedDefaultInvestigator();
        seedOrPatchSampleCriminals();
        seedSampleDetections(defaultAdmin);
    }

    private User seedDefaultInvestigator() {
        return userRepository.findByEmail("admin@crimesight.gov").orElseGet(() -> {
            User admin = new User();
            admin.setName("Chief Investigator");
            admin.setEmail("admin@crimesight.gov");
            admin.setPassword(passwordEncoder.encode("CrimeSight@2026"));
            admin.setRole("ADMIN");
            admin.setBadgeNumber("CS-0001");
            User saved = userRepository.save(admin);
            log.info("Seeded default investigator account: admin@crimesight.gov");
            return saved;
        });
    }

    private void seedOrPatchSampleCriminals() {
        ClassPathResource resource = new ClassPathResource("data/criminals.json");
        if (!resource.exists()) {
            log.warn("No criminals.json seed file found at classpath:data/criminals.json");
            return;
        }

        try (InputStream is = resource.getInputStream()) {
            List<Map<String, String>> templates = objectMapper.readValue(is, new TypeReference<>() {});
            if (templates.isEmpty()) {
                return;
            }

            int inserted = 0;
            int patched = 0;

            for (Map<String, String> tpl : templates) {
                String name = tpl.get("name");
                var existingOpt = criminalRepository.findFirstByNameIgnoreCase(name);

                if (existingOpt.isPresent()) {
                    Criminal existing = existingOpt.get();
                    if (hasUnknownFields(existing)) {
                        applyTemplateFields(existing, tpl);
                        criminalRepository.save(existing);
                        patched++;
                    }
                } else {
                    Criminal criminal = new Criminal();
                    applyTemplateFields(criminal, tpl);
                    criminal.setImages(List.of(buildAvatarUrl(name, tpl.get("riskLevel"))));
                    criminalRepository.save(criminal);
                    inserted++;
                }
            }

            if (inserted > 0 || patched > 0) {
                log.info("Criminal seed sync complete (inserted: {}, patched: {}).", inserted, patched);
            }
        } catch (Exception e) {
            log.error("Failed to seed criminal records: {}", e.getMessage());
        }
    }

    private void seedSampleDetections(User defaultAdmin) {
        if (detectionLogRepository.count() > 0) {
            return;
        }

        List<String[]> sampleAlerts = List.of(
                new String[]{"Vikram Rathore", "Terminal 3 - Gate B", "94.2", "LIVE_SURVEILLANCE"},
                new String[]{"Alisha Petrov", "Central Metro Camera #14", "91.8", "LIVE_SURVEILLANCE"},
                new String[]{"Carlos Rodriguez", "Harbor Checkpoint East", "89.5", "IMAGE_UPLOAD"},
                new String[]{"Liam O'Connell", "Downtown Plaza Cam #07", "87.1", "LIVE_SURVEILLANCE"}
        );

        for (String[] alert : sampleAlerts) {
            criminalRepository.findFirstByNameIgnoreCase(alert[0]).ifPresent(criminal -> {
                DetectionLog logEntry = new DetectionLog();
                logEntry.setCriminal(criminal);
                logEntry.setCriminalName(criminal.getName());
                logEntry.setLocation(alert[1]);
                logEntry.setConfidence(Double.parseDouble(alert[2]));
                logEntry.setSource(alert[3]);
                logEntry.setDetectedBy(defaultAdmin);
                detectionLogRepository.save(logEntry);
            });
        }
    }

    private boolean hasUnknownFields(Criminal c) {
        return isUnknown(c.getFatherName())
                || isUnknown(c.getMotherName())
                || isUnknown(c.getBloodGroup())
                || isUnknown(c.getNationality())
                || isUnknown(c.getReligion())
                || "No distinguishing marks".equalsIgnoreCase(c.getIdentificationMark());
    }

    private boolean isUnknown(String val) {
        return val == null || val.isBlank() || "Unknown".equalsIgnoreCase(val.trim());
    }

    private void applyTemplateFields(Criminal criminal, Map<String, String> tpl) {
        criminal.setName(tpl.get("name"));
        criminal.setFatherName(tpl.get("fatherName"));
        criminal.setMotherName(tpl.get("motherName"));
        criminal.setGender(tpl.get("gender"));
        criminal.setDob(LocalDate.parse(tpl.get("dob").substring(0, 10)));
        criminal.setBloodGroup(tpl.get("bloodGroup"));
        criminal.setIdentificationMark(tpl.get("identificationMark"));
        criminal.setNationality(tpl.get("nationality"));
        criminal.setReligion(tpl.get("religion"));
        criminal.setCrimesDone(tpl.get("crimesDone"));
        criminal.setStatus(tpl.getOrDefault("status", "Under Investigation"));
        criminal.setRiskLevel(tpl.getOrDefault("riskLevel", "Medium"));
        if (criminal.getImages() == null || criminal.getImages().isEmpty()) {
            criminal.setImages(List.of(buildAvatarUrl(tpl.get("name"), tpl.get("riskLevel"))));
        }
    }

    private String buildAvatarUrl(String name, String riskLevel) {
        String initials = name.replaceAll("[^A-Za-z ]", "").trim();
        String firstName = initials.contains(" ") ? initials.substring(0, initials.indexOf(' ')) : initials;
        String bg = "High".equalsIgnoreCase(riskLevel) ? "7f1d1d"
                : "Medium".equalsIgnoreCase(riskLevel) ? "78350f" : "1e293b";
        return "https://placehold.co/400x400/" + bg + "/f8fafc?text="
                + URLEncoder.encode(firstName, StandardCharsets.UTF_8);
    }
}
