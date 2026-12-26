package io.zappylink.model;

public enum EncodingTech {
    BASE62("Base62"),
    BASE64("Base64"),
    BASE58("Base58"),
    BASE85("Base85");

    private final String displayName;

    EncodingTech(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static EncodingTech fromString(String value) {
        if (value == null || value.isBlank()) {
            return BASE62;
        }
        String normalized = value.trim().replaceAll("\\s+", "").toUpperCase();
        return switch (normalized) {
            case "BASE62" -> BASE62;
            case "BASE64" -> BASE64;
            case "BASE58" -> BASE58;
            case "BASE85" -> BASE85;
            default -> throw new IllegalArgumentException(
                    "Unsupported encoding technique '" + value + "'. Allowed: Base62, Base64, Base58, Base85."
            );
        };
    }
}
