package com.novacare.hms.security;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * JWT settings bound from {@code app.jwt.*} (JWT_SECRET, JWT_EXPIRATION_MS).
 * The application refuses to start when the secret is missing.
 *
 * @param secret       Base64-encoded HMAC key, at least 32 bytes after decoding
 * @param expirationMs token lifetime in milliseconds
 */
@Validated
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        @NotBlank(message = "JWT_SECRET must be set") String secret,
        @Positive long expirationMs) {

    /** Hides the secret if the properties are ever logged. */
    @Override
    public String toString() {
        return "JwtProperties[secret=****, expirationMs=" + expirationMs + "]";
    }
}
