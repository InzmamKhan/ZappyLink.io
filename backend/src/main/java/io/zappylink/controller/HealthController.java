package io.zappylink.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/**
 * Wake-up heartbeat endpoint called by the React frontend on initial page load
 * to reduce Render cold-start latency.
 */
@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "ZappyLink.io",
                "timestamp", Instant.now().toString()
        ));
    }

    @PostMapping("/heartbeat")
    public ResponseEntity<Map<String, Object>> heartbeat(
            @RequestBody(required = false) Map<String, Object> ignoredPayload
    ) {
        return ResponseEntity.ok(Map.of(
                "status", "ALIVE",
                "timestamp", Instant.now().toString()
        ));
    }
}
