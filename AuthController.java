package com.nexushr.controller;

import com.nexushr.constants.SecurityConstants;
import com.nexushr.dto.request.LoginRequest;
import com.nexushr.dto.request.RefreshTokenRequest;
import com.nexushr.dto.request.RegisterRequest;
import com.nexushr.dto.response.AuthResponse;
import com.nexushr.exception.InvalidTokenException;
import com.nexushr.service.AuthService;
import com.nexushr.util.CookieUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Registration, login, token refresh, and logout")
public class AuthController {

    private final AuthService authService;
    private final CookieUtil cookieUtil;

    @PostMapping("/register")
    @Operation(summary = "Register a new local account and send an email verification link")
    public ResponseEntity<AuthService.UserResponseWrapper> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @GetMapping("/verify-email")
    @Operation(summary = "Verify a user's email address using the token emailed to them")
    public ResponseEntity<Void> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email/password and receive an access token + refresh-token cookie")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        AuthResponse authResponse = authService.login(request);
        cookieUtil.addRefreshTokenCookie(response, authResponse.refreshToken());
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Exchange a refresh token (cookie or body) for a new access/refresh token pair")
    public ResponseEntity<AuthResponse> refresh(
            @CookieValue(value = SecurityConstants.REFRESH_COOKIE_NAME, required = false) String cookieToken,
            @RequestBody(required = false) RefreshTokenRequest body,
            HttpServletResponse response) {

        String rawToken = cookieToken != null ? cookieToken : (body != null ? body.refreshToken() : null);
        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidTokenException("No refresh token provided");
        }

        AuthResponse authResponse = authService.refresh(rawToken);
        cookieUtil.addRefreshTokenCookie(response, authResponse.refreshToken());
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the current refresh token and clear the cookie")
    public ResponseEntity<Void> logout(
            @CookieValue(value = SecurityConstants.REFRESH_COOKIE_NAME, required = false) String cookieToken,
            HttpServletResponse response) {

        if (cookieToken != null && !cookieToken.isBlank()) {
            authService.logout(cookieToken);
        }
        cookieUtil.clearRefreshTokenCookie(response);
        return ResponseEntity.noContent().build();
    }
}
