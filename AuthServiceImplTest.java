package com.nexushr.service;

import com.nexushr.dto.request.LoginRequest;
import com.nexushr.dto.request.RegisterRequest;
import com.nexushr.dto.response.AuthResponse;
import com.nexushr.dto.response.UserResponse;
import com.nexushr.entity.RefreshToken;
import com.nexushr.entity.Role;
import com.nexushr.entity.User;
import com.nexushr.enums.RoleName;
import com.nexushr.exception.DuplicateResourceException;
import com.nexushr.exception.InvalidTokenException;
import com.nexushr.mapper.UserMapper;
import com.nexushr.repository.AuditLogRepository;
import com.nexushr.repository.RefreshTokenRepository;
import com.nexushr.repository.RoleRepository;
import com.nexushr.repository.UserRepository;
import com.nexushr.repository.VerificationTokenRepository;
import com.nexushr.security.JwtService;
import com.nexushr.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private VerificationTokenRepository verificationTokenRepository;
    @Mock private AuditLogRepository auditLogRepository;
    @Mock private BCryptPasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;
    @Mock private EmailService emailService;
    @Mock private UserMapper userMapper;

    @InjectMocks
    private AuthServiceImpl authService;

    private User employeeUser;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "frontendBaseUrl", "http://localhost:5173");
        ReflectionTestUtils.setField(authService, "refreshTokenExpirationMs", 604_800_000L);

        Role employeeRole = Role.builder().id(4L).name(RoleName.ROLE_EMPLOYEE).build();
        employeeUser = User.builder()
                .id(1L)
                .firstName("Jane")
                .lastName("Doe")
                .email("jane.doe@nexushr.com")
                .passwordHash("hashed-password")
                .emailVerified(true)
                .enabled(true)
                .authProvider("LOCAL")
                .roles(Set.of(employeeRole))
                .build();
    }

    @Test
    void register_shouldCreateUser_whenEmailNotTaken() {
        RegisterRequest request = new RegisterRequest("Jane", "Doe", "jane.doe@nexushr.com", "StrongP@ss1");

        when(userRepository.existsByEmail(request.email())).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_EMPLOYEE))
                .thenReturn(Optional.of(Role.builder().id(4L).name(RoleName.ROLE_EMPLOYEE).build()));
        when(passwordEncoder.encode(request.password())).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenReturn(employeeUser);
        when(userMapper.toResponse(employeeUser))
                .thenReturn(new UserResponse(1L, "Jane", "Doe", "jane.doe@nexushr.com", false, Set.of("ROLE_EMPLOYEE")));

        AuthService.UserResponseWrapper result = authService.register(request);

        assertThat(result.user().email()).isEqualTo("jane.doe@nexushr.com");
        verify(emailService).sendVerificationEmail(eq("jane.doe@nexushr.com"), eq("Jane"), anyString());
        verify(verificationTokenRepository).save(any());
    }

    @Test
    void register_shouldThrowDuplicateResourceException_whenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest("Jane", "Doe", "jane.doe@nexushr.com", "StrongP@ss1");
        when(userRepository.existsByEmail(request.email())).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already exists");

        verify(userRepository, never()).save(any());
    }

    @Test
    void login_shouldReturnAuthResponse_whenCredentialsValid() {
        LoginRequest request = new LoginRequest("jane.doe@nexushr.com", "StrongP@ss1");

        when(userRepository.findByEmail(request.email())).thenReturn(Optional.of(employeeUser));
        when(jwtService.generateAccessToken(employeeUser)).thenReturn("access-token-value");
        when(jwtService.getAccessTokenExpirationSeconds()).thenReturn(900L);
        when(userMapper.toResponse(employeeUser))
                .thenReturn(new UserResponse(1L, "Jane", "Doe", "jane.doe@nexushr.com", true, Set.of("ROLE_EMPLOYEE")));

        AuthResponse response = authService.login(request);

        assertThat(response.accessToken()).isEqualTo("access-token-value");
        assertThat(response.refreshToken()).isNotBlank();
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void login_shouldPropagateBadCredentials_whenAuthenticationFails() {
        LoginRequest request = new LoginRequest("jane.doe@nexushr.com", "wrong-password");
        doThrow(new BadCredentialsException("Bad credentials"))
                .when(authenticationManager).authenticate(any());

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BadCredentialsException.class);

        verify(auditLogRepository).save(argThat(log -> log.getAction().equals("LOGIN_FAILED")));
    }

    @Test
    void refresh_shouldRotateToken_whenTokenValidAndNotRevoked() {
        RefreshToken storedToken = RefreshToken.builder()
                .id(10L)
                .user(employeeUser)
                .tokenHash("some-hash")
                .revoked(false)
                .expiresAt(Instant.now().plus(1, ChronoUnit.DAYS))
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(storedToken));
        when(jwtService.generateAccessToken(employeeUser)).thenReturn("new-access-token");
        when(jwtService.getAccessTokenExpirationSeconds()).thenReturn(900L);
        when(userMapper.toResponse(employeeUser))
                .thenReturn(new UserResponse(1L, "Jane", "Doe", "jane.doe@nexushr.com", true, Set.of("ROLE_EMPLOYEE")));

        AuthResponse response = authService.refresh("raw-refresh-token");

        assertThat(response.accessToken()).isEqualTo("new-access-token");
        assertThat(storedToken.isRevoked()).isTrue();
        verify(refreshTokenRepository, times(2)).save(any(RefreshToken.class)); // rotate old + persist new
    }

    @Test
    void refresh_shouldRevokeAllUserTokensAndThrow_whenReusedTokenDetected() {
        RefreshToken revokedToken = RefreshToken.builder()
                .id(11L)
                .user(employeeUser)
                .tokenHash("already-used-hash")
                .revoked(true)
                .expiresAt(Instant.now().plus(1, ChronoUnit.DAYS))
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(revokedToken));

        assertThatThrownBy(() -> authService.refresh("stolen-refresh-token"))
                .isInstanceOf(InvalidTokenException.class)
                .hasMessageContaining("All sessions revoked");

        verify(refreshTokenRepository).revokeAllByUserId(employeeUser.getId());
    }

    @Test
    void refresh_shouldThrow_whenTokenExpired() {
        RefreshToken expiredToken = RefreshToken.builder()
                .id(12L)
                .user(employeeUser)
                .tokenHash("expired-hash")
                .revoked(false)
                .expiresAt(Instant.now().minus(1, ChronoUnit.DAYS))
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(expiredToken));

        assertThatThrownBy(() -> authService.refresh("expired-refresh-token"))
                .isInstanceOf(InvalidTokenException.class)
                .hasMessageContaining("expired");
    }

    @Test
    void logout_shouldRevokeToken_whenTokenExists() {
        RefreshToken storedToken = RefreshToken.builder()
                .id(13L)
                .user(employeeUser)
                .tokenHash("logout-hash")
                .revoked(false)
                .expiresAt(Instant.now().plus(1, ChronoUnit.DAYS))
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(storedToken));

        authService.logout("raw-token-to-logout");

        assertThat(storedToken.isRevoked()).isTrue();
        verify(refreshTokenRepository).save(storedToken);
    }
}
