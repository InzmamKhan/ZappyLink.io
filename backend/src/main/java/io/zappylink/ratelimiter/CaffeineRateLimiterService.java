package io.zappylink.ratelimiter;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Pure Caffeine-backed DDoS rate limiter.
 * Tracks per-client fixed-window request counters in memory with automatic expiration.
 */
@Service
public class CaffeineRateLimiterService {

    private final int maxRequests;
    private final long windowSeconds;
    private final Cache<String, WindowCounter> requestCache;

    public CaffeineRateLimiterService(RateLimiterProperties properties) {
        this.maxRequests = properties.getRequestsPerMinute();
        this.windowSeconds = properties.getWindowSeconds();
        this.requestCache = Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofSeconds(this.windowSeconds))
                .maximumSize(properties.getMaxTrackedIps())
                .build();
    }

    public RateLimitResult tryConsume(String clientKey) {
        long nowEpochSeconds = Instant.now().getEpochSecond();
        WindowCounter counter = requestCache.get(clientKey, key -> new WindowCounter(nowEpochSeconds));
        int currentCount = counter.count.incrementAndGet();

        long elapsed = Math.max(0L, nowEpochSeconds - counter.windowStartEpochSeconds);
        long retryAfterSeconds = Math.max(1L, windowSeconds - elapsed);
        int remaining = Math.max(0, maxRequests - currentCount);

        return new RateLimitResult(
                currentCount <= maxRequests,
                maxRequests,
                remaining,
                retryAfterSeconds
        );
    }

    private static final class WindowCounter {
        final long windowStartEpochSeconds;
        final AtomicInteger count = new AtomicInteger(0);

        WindowCounter(long windowStartEpochSeconds) {
            this.windowStartEpochSeconds = windowStartEpochSeconds;
        }
    }

    public record RateLimitResult(
            boolean allowed,
            int limit,
            int remaining,
            long retryAfterSeconds
    ) {}
}
