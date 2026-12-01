package com.novacare.hms.security;

import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * The logged-in user as seen by Spring Security.
 * Controllers get it with {@code @AuthenticationPrincipal UserPrincipal principal}.
 */
public record UserPrincipal(
        Long id,
        String email,
        String passwordHash,
        Role role,
        boolean active) implements UserDetails {

    public static UserPrincipal from(User user) {
        return new UserPrincipal(user.getId(), user.getEmail(), user.getPasswordHash(), user.getRole(), user.isActive());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }

    /** Never print the password hash. */
    @Override
    public String toString() {
        return "UserPrincipal[id=" + id + ", email=" + email + ", role=" + role + ", active=" + active + "]";
    }
}
