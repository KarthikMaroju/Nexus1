package com.nexushr.security;

import com.nexushr.dto.response.AuthResponse;
import com.nexushr.entity.Role;
import com.nexushr.entity.User;
import com.nexushr.enums.RoleName;
import com.nexushr.repository.RoleRepository;
import com.nexushr.repository.UserRepository;
import com.nexushr.service.AuthService;
import com.nexushr.util.CookieUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AuthService authService;
    private final CookieUtil cookieUtil;

    @Value("${nexushr.frontend.base-url}")
    private String frontendBaseUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                         Authentication authentication) throws IOException, ServletException {

        OAuth2User oauthUser = authentication.getPrincipal() instanceof OAuth2User
                ? (OAuth2User) authentication.getPrincipal()
                : null;

        if (oauthUser == null) {
            response.sendRedirect(frontendBaseUrl + "/login?error=oauth_failed");
            return;
        }

        String email = oauthUser.getAttribute("email");
        String firstName = oauthUser.getAttribute("given_name");
        String lastName = oauthUser.getAttribute("family_name");

        User user = userRepository.findByEmail(email).orElseGet(() -> createGoogleUser(email, firstName, lastName));

        AuthResponse authResponse = authService.issueTokensForOAuthUser(user);
        cookieUtil.addRefreshTokenCookie(response, authResponse.refreshToken());

        String redirectUrl = UriComponentsBuilder.fromUriString(frontendBaseUrl + "/oauth2/callback")
                .queryParam("accessToken", authResponse.accessToken())
                .build()
                .toUriString();

        response.sendRedirect(redirectUrl);
    }

    private User createGoogleUser(String email, String firstName, String lastName) {
        Role employeeRole = roleRepository.findByName(RoleName.ROLE_EMPLOYEE)
                .orElseThrow(() -> new IllegalStateException("ROLE_EMPLOYEE not seeded — check Flyway migrations"));

        Set<Role> roles = new HashSet<>();
        roles.add(employeeRole);

        User user = User.builder()
                .firstName(firstName != null ? firstName : "Google")
                .lastName(lastName != null ? lastName : "User")
                .email(email)
                .passwordHash(null)
                .emailVerified(true) // Google has already verified this address
                .enabled(true)
                .authProvider("GOOGLE")
                .roles(roles)
                .build();

        return userRepository.save(user);
    }
}
