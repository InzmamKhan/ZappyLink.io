package io.zappylink.service;

import io.zappylink.model.EncodingTech;
import org.springframework.stereotype.Service;

/**
 * Encodes unique numeric link IDs into genuinely short URL-safe codes
 * using the user-selected numeral base (Base62, Base64, Base58, Base85).
 */
@Service
public class EncodingService {

    // Offset keeps newly created short codes compact (3-4+ chars) and avoids colliding with short route words.
    private static final long ID_OFFSET = 14_776_336L; // 62^4

    private static final String BASE62_ALPHABET =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    private static final String BASE64_URL_ALPHABET =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

    private static final String BASE58_ALPHABET =
            "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

    // URL-path-friendly 85-character alphabet (avoids '/', '?', '#', '%', '\\', '"', and whitespace).
    private static final String BASE85_SAFE_ALPHABET =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-._~!$&'()*+,;=:@^[]{}|";

    public String encodeId(long numericId, EncodingTech tech) {
        if (numericId < 0) {
            throw new IllegalArgumentException("Numeric ID must be non-negative.");
        }
        long value = numericId + ID_OFFSET;
        return switch (tech) {
            case BASE62 -> encodeBase(value, BASE62_ALPHABET);
            case BASE64 -> encodeBase(value, BASE64_URL_ALPHABET);
            case BASE58 -> encodeBase(value, BASE58_ALPHABET);
            case BASE85 -> encodeBase(value, BASE85_SAFE_ALPHABET);
        };
    }

    public String encodeWithSalt(long numericId, EncodingTech tech, int attempt) {
        if (attempt == 0) {
            return encodeId(numericId, tech);
        }
        long salted = numericId + ID_OFFSET + ((long) attempt * 997L);
        return switch (tech) {
            case BASE62 -> encodeBase(salted, BASE62_ALPHABET);
            case BASE64 -> encodeBase(salted, BASE64_URL_ALPHABET);
            case BASE58 -> encodeBase(salted, BASE58_ALPHABET);
            case BASE85 -> encodeBase(salted, BASE85_SAFE_ALPHABET);
        };
    }

    private String encodeBase(long value, String alphabet) {
        int base = alphabet.length();
        if (value == 0) {
            return String.valueOf(alphabet.charAt(0));
        }
        StringBuilder sb = new StringBuilder();
        long current = value;
        while (current > 0) {
            int remainder = (int) (current % base);
            sb.append(alphabet.charAt(remainder));
            current /= base;
        }
        return sb.reverse().toString();
    }
}
