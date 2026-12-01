package com.novacare.hms.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.novacare.hms.user.Role;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Base64;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SECRET =
            Base64.getEncoder().encodeToString("unit-test-secret-key-for-novacare-hms-jwt!!".getBytes());
    private static final String OTHER_SECRET =
            Base64.getEncoder().encodeToString("another-secret-key-that-is-long-enough-1234".getBytes());
    private static final Instant NOW = Instant.parse("2026-12-01T04:00:00Z");
    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");
    private static final long ONE_HOUR_MS = 3_600_000;

    private final UserPrincipal patient =
            new UserPrincipal(7L, "patient@novacare.dev", "hash", Role.PATIENT, true);

    private static JwtService service(String secret, Instant now) {
        return new JwtService(new JwtProperties(secret, ONE_HOUR_MS), Clock.fixed(now, ZONE));
    }

    @Test
    void validTokenReturnsEmail() {
        JwtService jwtService = service(SECRET, NOW);

        String token = jwtService.generateToken(patient);

        assertThat(jwtService.extractEmail(token)).contains("patient@novacare.dev");
        assertThat(jwtService.getExpirationSeconds()).isEqualTo(3600);
    }

    @Test
    void expiredTokenIsRejected() {
        String token = service(SECRET, NOW).generateToken(patient);

        JwtService twoHoursLater = service(SECRET, NOW.plus(Duration.ofHours(2)));

        assertThat(twoHoursLater.extractEmail(token)).isEmpty();
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwtService = service(SECRET, NOW);
        String token = jwtService.generateToken(patient);
        String[] parts = token.split("\\.");
        // Change the payload (claims) but keep the original signature
        String fakePayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"iss\":\"novacare-hms\",\"sub\":\"admin@novacare.dev\",\"role\":\"ADMIN\"}".getBytes());

        assertThat(jwtService.extractEmail(parts[0] + "." + fakePayload + "." + parts[2])).isEmpty();
    }

    @Test
    void tokenSignedWithAnotherKeyIsRejected() {
        String token = service(OTHER_SECRET, NOW).generateToken(patient);

        assertThat(service(SECRET, NOW).extractEmail(token)).isEmpty();
    }

    @Test
    void garbageTokenIsRejected() {
        assertThat(service(SECRET, NOW).extractEmail("not-a-jwt")).isEmpty();
        assertThat(service(SECRET, NOW).extractEmail("")).isEmpty();
    }

    @Test
    void shortSecretStopsTheApplication() {
        String shortSecret = Base64.getEncoder().encodeToString("too-short".getBytes());

        assertThatThrownBy(() -> service(shortSecret, NOW))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("too short");
    }

    @Test
    void nonBase64SecretStopsTheApplication() {
        assertThatThrownBy(() -> service("this is not base64 !!!", NOW))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Base64");
    }
}
