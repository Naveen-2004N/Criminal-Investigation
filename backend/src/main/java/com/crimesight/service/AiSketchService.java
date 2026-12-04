package com.crimesight.service;

import com.crimesight.dto.SketchResponse;
import com.crimesight.exception.BadRequestException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class AiSketchService {

    private final String apiKey;
    private final String apiHost;
    private final String engineId;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AiSketchService(
            @Value("${app.stability.api-key:}") String apiKey,
            @Value("${app.stability.api-host:https://api.stability.ai}") String apiHost,
            @Value("${app.stability.engine-id:stable-diffusion-xl-1024-v1-0}") String engineId,
            ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey;
        this.apiHost = apiHost;
        this.engineId = engineId;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public SketchResponse generateSketch(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new BadRequestException(
                    "STABILITY_API_KEY is not configured. Set the STABILITY_API_KEY environment variable to enable AI sketch generation."
            );
        }

        try {
            String forensicPrompt = "Forensic police pencil sketch portrait, front facing mugshot style, high detail graphite drawing on neutral background: "
                    + prompt.trim();

            Map<String, Object> payload = Map.of(
                    "text_prompts", List.of(Map.of("text", forensicPrompt)),
                    "cfg_scale", 7,
                    "height", 1024,
                    "width", 1024,
                    "steps", 30,
                    "samples", 1
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiHost + "/v1/generation/" + engineId + "/text-to-image"))
                    .timeout(Duration.ofSeconds(60))
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Stability AI error (" + response.statusCode() + "): " + response.body());
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode artifacts = root.path("artifacts");
            if (!artifacts.isArray() || artifacts.isEmpty()) {
                throw new IllegalStateException("Stability AI returned no image artifacts.");
            }

            String base64 = artifacts.get(0).path("base64").asText();
            return new SketchResponse("data:image/png;base64," + base64);
        } catch (BadRequestException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Sketch generation request was interrupted", e);
        } catch (IOException e) {
            throw new IllegalStateException("Error communicating with Stability AI: " + e.getMessage(), e);
        }
    }
}
