package com.nexushr.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * We never store the raw refresh token — only a SHA-256 hash of it — so that
 * a database dump alone can never be used to mint valid sessions.
 * Rotation: on every /auth/refresh call the token used is revoked and a new
 * row is inserted. If a revoked token is presented again, it signals token
 * reuse (theft) and we revoke the entire token family for that user.
 */
@Entity
@Table(name = "refresh_tokens", indexes = {
        @Index(name = "idx_refresh_token_hash", columnList = "token_hash", unique = true)
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "token_hash", nullable = false, unique = true, length = 128)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    @Builder.Default
    private boolean revoked = false;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
