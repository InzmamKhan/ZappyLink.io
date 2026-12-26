package io.zappylink.service;

import io.zappylink.dto.LinkRequests;
import io.zappylink.dto.LinkResponse;
import io.zappylink.model.Account;
import io.zappylink.model.EncodingTech;
import io.zappylink.model.Link;
import io.zappylink.repository.LinkRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.UUID;

@Service
public class LinkService {

    private final LinkRepository linkRepository;
    private final AccountService accountService;
    private final EncodingService encodingService;
    private final String shortUrlBase;

    public LinkService(
            LinkRepository linkRepository,
            AccountService accountService,
            EncodingService encodingService,
            @Value("${app.short-url.base-url}") String shortUrlBase
    ) {
        this.linkRepository = linkRepository;
        this.accountService = accountService;
        this.encodingService = encodingService;
        this.shortUrlBase = shortUrlBase;
    }

    @Transactional
    public LinkResponse createShortLink(String ownerAccId, LinkRequests.CreateLinkRequest request) {
        Account owner = accountService.getAccountOrThrow(ownerAccId);
        String normalizedUrl = normalizeAndValidateUrl(request.url());
        EncodingTech tech = EncodingTech.fromString(request.encodingTech());

        // Step 1: persist with a temporary unique placeholder to obtain the DB-generated numeric ID.
        String tempCode = "tmp-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        Link link = new Link(normalizedUrl, tempCode, owner, tech);
        link = linkRepository.saveAndFlush(link);

        // Step 2: encode the numeric ID into a genuinely short code using the chosen technique.
        String finalCode = assignUniqueEncodedCode(link.getId(), tech);
        link.setEncodedLink(finalCode);
        link = linkRepository.save(link);

        return LinkResponse.from(link, shortUrlBase);
    }

    @Transactional(readOnly = true)
    public List<LinkResponse> getTopLinksForOwner(String ownerAccId) {
        return linkRepository.findTop5ByOwnerAccIdOrderByCountDescTimestampDesc(ownerAccId)
                .stream()
                .map(link -> LinkResponse.from(link, shortUrlBase))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LinkResponse> getAllLinksForOwner(String ownerAccId, String query, String encodingTechParam) {
        EncodingTech techFilter = (encodingTechParam == null || encodingTechParam.isBlank()
                || "ALL".equalsIgnoreCase(encodingTechParam.trim()))
                ? null
                : EncodingTech.fromString(encodingTechParam);

        String trimmedQuery = (query == null) ? "" : query.trim();

        return linkRepository.searchByOwner(ownerAccId, techFilter, trimmedQuery)
                .stream()
                .map(link -> LinkResponse.from(link, shortUrlBase))
                .toList();
    }

    @Transactional
    public LinkResponse updateLink(String ownerAccId, Long linkId, LinkRequests.UpdateLinkRequest request) {
        Link link = linkRepository.findByIdAndOwnerAccId(linkId, ownerAccId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Link not found or you do not have permission to edit it."
                ));

        String normalizedUrl = normalizeAndValidateUrl(request.url());
        link.setOriginalLink(normalizedUrl);

        if (request.encodingTech() != null && !request.encodingTech().isBlank()) {
            EncodingTech newTech = EncodingTech.fromString(request.encodingTech());
            if (newTech != link.getEncodingTech()) {
                link.setEncodingTech(newTech);
                link.setEncodedLink(assignUniqueEncodedCode(link.getId(), newTech));
            }
        }

        link = linkRepository.save(link);
        return LinkResponse.from(link, shortUrlBase);
    }

    @Transactional
    public void deleteLink(String ownerAccId, Long linkId) {
        Link link = linkRepository.findByIdAndOwnerAccId(linkId, ownerAccId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Link not found or you do not have permission to delete it."
                ));
        linkRepository.delete(link);
    }

    @Transactional
    public String resolveAndIncrement(String encodedCode) {
        if (encodedCode == null || encodedCode.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Shortened link code is required.");
        }

        Link link = linkRepository.findByEncodedLink(encodedCode.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shortened link '" + encodedCode + "' was not found."
                ));

        linkRepository.incrementClickCount(link.getId());
        return link.getOriginalLink();
    }

    private String assignUniqueEncodedCode(Long numericId, EncodingTech tech) {
        for (int attempt = 0; attempt < 25; attempt++) {
            String candidate = encodingService.encodeWithSalt(numericId, tech, attempt);
            if (!linkRepository.existsByEncodedLink(candidate)) {
                return candidate;
            }
        }
        throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Could not generate a unique short code. Please try again."
        );
    }

    private String normalizeAndValidateUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid URL.");
        }
        String candidate = rawUrl.trim();
        if (!candidate.matches("^[a-zA-Z][a-zA-Z0-9+.-]*://.*$")) {
            candidate = "https://" + candidate;
        }

        try {
            URI uri = new URI(candidate);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https"))) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Only http:// and https:// URLs are allowed."
                );
            }
            if (uri.getHost() == null || uri.getHost().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "URL must include a valid domain name (e.g., example.com)."
                );
            }
            return uri.toASCIIString();
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The provided URL format is invalid."
            );
        }
    }
}
