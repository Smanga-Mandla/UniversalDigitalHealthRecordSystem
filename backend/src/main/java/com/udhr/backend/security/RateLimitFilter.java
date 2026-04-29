package com.udhr.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final class Window {
        volatile int count;
        volatile long startedAtEpochSec;

        Window(long startedAtEpochSec) {
            this.startedAtEpochSec = startedAtEpochSec;
            this.count = 0;
        }
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private static final int LIMIT_PER_MINUTE = 120;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String clientKey = request.getRemoteAddr();
        long now = Instant.now().getEpochSecond();

        Window window = windows.computeIfAbsent(clientKey, key -> new Window(now));
        synchronized (window) {
            if (now - window.startedAtEpochSec >= 60) {
                window.startedAtEpochSec = now;
                window.count = 0;
            }
            window.count++;

            if (window.count > LIMIT_PER_MINUTE) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType("application/json");
                response.getWriter().write("{\"message\":\"Too many requests\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
