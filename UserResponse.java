package com.nexushr.dto.response;

import java.util.Set;

public record UserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        boolean emailVerified,
        Set<String> roles
) {
}
