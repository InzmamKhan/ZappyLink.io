package io.zappylink.controller;

import io.zappylink.dto.LinkRequests;
import io.zappylink.dto.LinkResponse;
import io.zappylink.service.LinkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/links")
public class LinkController {

    private final LinkService linkService;

    public LinkController(LinkService linkService) {
        this.linkService = linkService;
    }

    @PostMapping
    public ResponseEntity<LinkResponse> createLink(
            Authentication authentication,
            @Valid @RequestBody LinkRequests.CreateLinkRequest request
    ) {
        String accId = (String) authentication.getPrincipal();
        LinkResponse created = linkService.createShortLink(accId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/top")
    public ResponseEntity<List<LinkResponse>> getTopLinks(Authentication authentication) {
        String accId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(linkService.getTopLinksForOwner(accId));
    }

    @GetMapping
    public ResponseEntity<List<LinkResponse>> getAllLinks(
            Authentication authentication,
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(name = "tech", required = false) String tech
    ) {
        String accId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(linkService.getAllLinksForOwner(accId, query, tech));
    }

    @PutMapping("/{linkId}")
    public ResponseEntity<LinkResponse> updateLink(
            Authentication authentication,
            @PathVariable Long linkId,
            @Valid @RequestBody LinkRequests.UpdateLinkRequest request
    ) {
        String accId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(linkService.updateLink(accId, linkId, request));
    }

    @DeleteMapping("/{linkId}")
    public ResponseEntity<Void> deleteLink(
            Authentication authentication,
            @PathVariable Long linkId
    ) {
        String accId = (String) authentication.getPrincipal();
        linkService.deleteLink(accId, linkId);
        return ResponseEntity.noContent().build();
    }
}
