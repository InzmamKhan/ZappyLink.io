package io.zappylink.dto;

public record AuthResponse(
        String token,
        AccountSummary account
) {
    public record AccountSummary(
            String accId,
            String fullName,
            String email
    ) {}
}
