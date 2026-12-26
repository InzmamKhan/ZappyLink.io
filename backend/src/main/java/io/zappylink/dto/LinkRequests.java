package io.zappylink.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class LinkRequests {

    private LinkRequests() {}

    public record CreateLinkRequest(
            @NotBlank(message = "URL is required.")
            @Size(max = 2048, message = "URL must not exceed 2048 characters.")
            @JsonAlias({"url", "originalLink", "original_url"})
            String url,

            @JsonAlias({"encoding_tech", "encodingTech"})
            String encodingTech
    ) {}

    public record UpdateLinkRequest(
            @NotBlank(message = "URL is required.")
            @Size(max = 2048, message = "URL must not exceed 2048 characters.")
            @JsonAlias({"url", "originalLink", "original_url"})
            String url,

            @JsonAlias({"encoding_tech", "encodingTech"})
            String encodingTech
    ) {}
}
