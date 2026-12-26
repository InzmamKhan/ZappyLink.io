package io.zappylink.dto;

import io.zappylink.model.Link;

import java.time.Instant;

public record LinkResponse(
        Long urlId,
        String url,
        String encodedCode,
        String shortenedUrl,
        String ownerId,
        long counter,
        String encodingTech,
        Instant timestamp
) {
    public static LinkResponse from(Link link, String shortUrlBase) {
        String base = shortUrlBase.endsWith("/")
                ? shortUrlBase.substring(0, shortUrlBase.length() - 1)
                : shortUrlBase;
        return new LinkResponse(
                link.getId(),
                link.getOriginalLink(),
                link.getEncodedLink(),
                base + "/" + link.getEncodedLink(),
                link.getOwner().getAccId(),
                link.getCount(),
                link.getEncodingTech().getDisplayName(),
                link.getTimestamp()
        );
    }
}
