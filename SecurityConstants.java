package com.nexushr.constants;

public final class SecurityConstants {

    private SecurityConstants() {
        // utility class
    }

    public static final String AUTH_HEADER = "Authorization";
    public static final String TOKEN_PREFIX = "Bearer ";
    public static final String REFRESH_COOKIE_NAME = "nexushr_refresh_token";
    public static final String ROLE_CLAIM = "roles";

    public static final String[] PUBLIC_ENDPOINTS = {
            "/api/v1/auth/**",
            "/oauth2/**",
            "/login/oauth2/**",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/actuator/health"
    };
}
