package com.novacare.hms.support;

import com.novacare.hms.security.JwtService;
import com.novacare.hms.security.UserPrincipal;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import org.springframework.boot.test.context.TestComponent;

/**
 * Test helper: creates users and returns "Authorization" header values with a valid JWT.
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

    public User createUser(Role role) {
        String email = role.name().toLowerCase() + "-" + System.nanoTime() + "@test.dev";
        return userRepository.save(new User("Test " + role, email, "not-used", null, role));
    }

    public String bearerFor(Role role) {
        return bearerFor(createUser(role));
    }

    public String bearerFor(User user) {
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(user));
    }
}
