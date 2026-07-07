package com.nexushr.service;

import com.nexushr.dto.request.LoginRequest;
import com.nexushr.dto.request.RegisterRequest;
import com.nexushr.dto.response.AuthResponse;
import com.nexushr.entity.User;

public interface AuthService {

    UserResponseWrapper register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refresh(String rawRefreshToken);

    void logout(String rawRefreshToken);

    AuthResponse issueTokensForOAuthUser(User user);

    void verifyEmail(String rawVerificationToken);

    /**
     * Thin wrapper so register() can return a 201 with the created user
     * without forcing an immediate login (email verification is required first).
     */
    record UserResponseWrapper(com.nexushr.dto.response.UserResponse user) {
    }
}
