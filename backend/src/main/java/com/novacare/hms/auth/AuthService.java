package com.novacare.hms.auth;

import com.novacare.hms.auth.dto.AuthResponse;
import com.novacare.hms.auth.dto.LoginRequest;
import com.novacare.hms.auth.dto.RegisterRequest;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.security.JwtService;
import com.novacare.hms.security.UserPrincipal;
import com.novacare.hms.user.PatientProfile;
import com.novacare.hms.user.PatientProfileRepository;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserMapper;
import com.novacare.hms.user.UserRepository;
import com.novacare.hms.user.dto.UserResponse;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Patient registration, login and current-user lookup.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    public static final String INVALID_CREDENTIALS = "Invalid email or password";

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    /** Creates a PATIENT account (never any other role) and logs the patient in. */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered");
        }

        User user = new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                blankToNull(request.phone()),
                Role.PATIENT);
        userRepository.save(user);
        patientProfileRepository.save(new PatientProfile(user));

        return toAuthResponse(user);
    }

    /**
     * Wrong email, wrong password and deactivated accounts all get the same message,
     * so the API never reveals which emails are registered.
     */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizeEmail(request.email()), request.password()));
        } catch (AuthenticationException ex) {
            throw new BadCredentialsException(INVALID_CREDENTIALS, ex);
        }

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.id())
                .orElseThrow(() -> new BadCredentialsException(INVALID_CREDENTIALS));
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse currentUser(UserPrincipal principal) {
        return userRepository.findById(principal.id())
                .map(UserMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.id()));
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtService.generateToken(UserPrincipal.from(user));
        return AuthResponse.bearer(token, jwtService.getExpirationSeconds(), UserMapper.toResponse(user));
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
