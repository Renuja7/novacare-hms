package com.novacare.hms.user.dto;

import com.novacare.hms.user.Role;

/**
 * Public view of a user. Never contains the password hash.
 */
public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role) {
}
