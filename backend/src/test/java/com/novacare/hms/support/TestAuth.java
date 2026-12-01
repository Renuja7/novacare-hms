package com.novacare.hms.support;

import com.novacare.hms.security.JwtService;
import com.novacare.hms.security.UserPrincipal;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import org.springframework.boot.test.context.TestComponent;

/**
 * Test helper: creates a user with the given role and returns an
 * "Authorization" header value with a valid JWT for that user.
 * Use with {@code @Import(TestAuth.class)}.
 */
@TestComponent
public class TestAuth {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    public TestAuth(UserRepository userRepository, JwtService jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public String bearerFor(Role role) {
        String email = role.name().toLowerCase() + "-" + System.nanoTime() + "@test.dev";
        User user = userRepository.save(new User("Test " + role, email, "not-used", null, role));
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(user));
    }
}
