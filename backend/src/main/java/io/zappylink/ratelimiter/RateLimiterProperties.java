package io.zappylink.ratelimiter;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.rate-limit")
public class RateLimiterProperties {

    private int requestsPerMinute = 60;
    private long windowSeconds = 60;
    private long maxTrackedIps = 50_000;

    public int getRequestsPerMinute() {
        return requestsPerMinute;
    }

    public void setRequestsPerMinute(int requestsPerMinute) {
        this.requestsPerMinute = requestsPerMinute;
    }

    public long getWindowSeconds() {
        return windowSeconds;
    }

    public void setWindowSeconds(long windowSeconds) {
        this.windowSeconds = windowSeconds;
    }

    public long getMaxTrackedIps() {
        return maxTrackedIps;
    }

    public void setMaxTrackedIps(long maxTrackedIps) {
        this.maxTrackedIps = maxTrackedIps;
    }
}
