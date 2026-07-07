package com.nexushr.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

/**
 * Fixed-window distributed rate limiter backed by Redis. Each Redis key is
 * scoped to (client IP + minute bucket) so counters naturally expire and no
 * cleanup job is required. Applied only to the public, unauthenticated auth
 * endpoints — authenticated traffic is protected by normal JWT auth instead.
 */
@Component
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {

    private final RedisTemplate<String, String> redisTemplate;

    @Value("${nexushr.rate-limit.requests-per-minute}")
    private int requestsPerMinute;

    private static final String[] RATE_LIMITED_PATHS = {
            "/api/v1/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/refresh"
    };

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        boolean shouldLimit = false;
        for (String limitedPath : RATE_LIMITED_PATHS) {
            if (path.equals(limitedPath)) {
                shouldLimit = true;
                break;
            }
        }

        if (!shouldLimit) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientIp = extractClientIp(request);
        long currentMinuteBucket = System.currentTimeMillis() / 60_000;
        String redisKey = "ratelimit:%s:%s:%d".formatted(path, clientIp, currentMinuteBucket);

        Long count = redisTemplate.opsForValue().increment(redisKey);
        if (count != null && count == 1L) {
            redisTemplate.expire(redisKey, Duration.ofMinutes(1));
        }

        if (count != null && count > requestsPerMinute) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.getWriter().write(
                    "{\"title\":\"TOO_MANY_REQUESTS\",\"status\":429,\"detail\":\"Rate limit exceeded. Please try again shortly.\"}"
            );
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
