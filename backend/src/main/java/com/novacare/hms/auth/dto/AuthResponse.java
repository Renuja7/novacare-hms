package com.novacare.hms.auth.dto;

import com.novacare.hms.user.dto.UserResponse;

/**
 * Returned after a successful login or registration.
 *
 * @param accessToken signed JWT to send as {@code Authorization: Bearer <token>}
 * @param tokenType   always "Bearer"
 * @param expiresIn   token lifetime in seconds
 * @param user        the logged-in user
 */
public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user) {

    public static AuthResponse bearer(String accessToken, long expiresIn, UserResponse user) {
        return new AuthResponse(accessToken, "Bearer", expiresIn, user);
    }
}
