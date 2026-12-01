package com.novacare.hms.user;

import com.novacare.hms.user.dto.UserResponse;

/**
 * Converts {@link User} entities to DTOs. Entities are never returned by the API.
 */
public final class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole());
    }
}
