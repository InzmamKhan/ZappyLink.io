package io.zappylink.controller;

import io.zappylink.service.LinkService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.Map;

/**
 * Public redirect endpoints. Accessible to both logged-in and logged-out users.
 */
@RestController
public class RedirectController {

    private final LinkService linkService;

    public RedirectController(LinkService linkService) {
        this.linkService = linkService;
    }

    /**
     * JSON resolve endpoint used by the React SPA (clean client-side /{code} routes).
     */
    @GetMapping("/api/redirect/{encodedCode}")
    public ResponseEntity<Map<String, String>> resolveJson(@PathVariable String encodedCode) {
        String targetUrl = linkService.resolveAndIncrement(encodedCode);
        return ResponseEntity.ok(Map.of(
                "encodedCode", encodedCode,
                "originalUrl", targetUrl
        ));
    }

    /**
     * Direct HTTP 302 redirect endpoint for direct backend links (/r/{code}).
     */
    @GetMapping("/r/{encodedCode}")
    public ResponseEntity<Void> redirectDirect(@PathVariable String encodedCode) {
        String targetUrl = linkService.resolveAndIncrement(encodedCode);
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, URI.create(targetUrl).toASCIIString())
                .build();
    }
}
