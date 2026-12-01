package com.novacare.hms.auth;

import static org.hamcrest.Matchers.emptyOrNullString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.novacare.hms.user.PatientProfileRepository;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * End-to-end auth flow and URL security rules on the H2 test database.
 * Each test runs in a transaction that is rolled back afterwards.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AuthIntegrationTest {

    private static final String PASSWORD = "Patient@123";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // ---------- Helpers ----------

    private String registerJson(String email, String password) {
        return """
                {"fullName": "Nimal Perera", "email": "%s", "password": "%s", "phone": "+94 77 123 4567"}
                """.formatted(email, password);
    }

    private String loginJson(String email, String password) {
        return """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);
    }

    private String register(String email) throws Exception {
        String body = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson(email, PASSWORD)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.accessToken");
    }

    private String tokenForNewUser(String email, Role role) throws Exception {
        userRepository.save(new User("Test " + role, email, passwordEncoder.encode(PASSWORD), null, role));
        String body = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(email, PASSWORD)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.accessToken");
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    // ---------- Register ----------

    @Test
    void registerCreatesPatientWithProfileAndReturnsToken() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson("  Nimal@Example.COM ", PASSWORD)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken", not(emptyOrNullString())))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(3600))
                .andExpect(jsonPath("$.user.email").value("nimal@example.com"))
                .andExpect(jsonPath("$.user.role").value("PATIENT"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());

        User saved = userRepository.findByEmailIgnoreCase("nimal@example.com").orElseThrow();
        org.assertj.core.api.Assertions.assertThat(saved.getPasswordHash()).startsWith("$2").isNotEqualTo(PASSWORD);
        org.assertj.core.api.Assertions.assertThat(patientProfileRepository.findByUserId(saved.getId())).isPresent();
    }

    @Test
    void registerIgnoresRoleFieldAndAlwaysCreatesPatient() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName": "Hacker", "email": "hacker@example.com",
                                 "password": "Hacker@123", "role": "ADMIN"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("PATIENT"));
    }

    @Test
    void registerWithExistingEmailReturns409() throws Exception {
        register("dup@example.com");

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson("DUP@example.com", PASSWORD)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email is already registered"));
    }

    @Test
    void registerWithInvalidDataReturnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName": "", "email": "bad-email", "password": "short"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void passwordWithoutNumberIsRejected() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson("weak@example.com", "onlyletters")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.password").value("must contain at least one letter and one number"));
    }

    // ---------- Login ----------

    @Test
    void loginWithCorrectPasswordReturnsToken() throws Exception {
        register("login@example.com");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("LOGIN@example.com", PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", not(emptyOrNullString())))
                .andExpect(jsonPath("$.user.email").value("login@example.com"));
    }

    @Test
    void loginWithWrongPasswordOrUnknownEmailGivesSameMessage() throws Exception {
        register("known@example.com");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("known@example.com", "Wrong@123")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("nobody@example.com", PASSWORD)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void deactivatedUserCannotLogIn() throws Exception {
        register("inactive@example.com");
        userRepository.findByEmailIgnoreCase("inactive@example.com").orElseThrow().setActive(false);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("inactive@example.com", PASSWORD)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    // ---------- Me + token handling ----------

    @Test
    void meReturnsCurrentUser() throws Exception {
        String token = register("me@example.com");

        mockMvc.perform(get("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("me@example.com"))
                .andExpect(jsonPath("$.fullName").value("Nimal Perera"))
                .andExpect(jsonPath("$.role").value("PATIENT"));
    }

    @Test
    void meWithoutTokenReturns401InApiErrorFormat() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Authentication is required"))
                .andExpect(jsonPath("$.path").value("/api/v1/auth/me"));
    }

    @Test
    void invalidTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, bearer("invalid.token.value")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenOfDeactivatedUserStopsWorking() throws Exception {
        String token = register("blocked@example.com");
        userRepository.findByEmailIgnoreCase("blocked@example.com").orElseThrow().setActive(false);

        mockMvc.perform(get("/api/v1/auth/me").header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isUnauthorized());
    }

    // ---------- Role rules ----------

    @Test
    void patientCannotCallAdminOrDoctorEndpoints() throws Exception {
        String token = register("patient-role@example.com");

        mockMvc.perform(get("/api/v1/admin/appointments").header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("You do not have permission to perform this action"));

        mockMvc.perform(get("/api/v1/doctor/appointments").header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isForbidden());
    }

    @Test
    void eachRolePassesSecurityForItsOwnArea() throws Exception {
        // Passing security means the request reaches the controller layer: anything but 401/403
        mockMvc.perform(get("/api/v1/patient/appointments")
                        .header(HttpHeaders.AUTHORIZATION, bearer(register("p@example.com"))))
                .andExpect(AuthIntegrationTest::notBlockedBySecurity);
        mockMvc.perform(get("/api/v1/doctor/appointments")
                        .header(HttpHeaders.AUTHORIZATION, bearer(tokenForNewUser("d@example.com", Role.DOCTOR))))
                .andExpect(AuthIntegrationTest::notBlockedBySecurity);
        mockMvc.perform(get("/api/v1/admin/appointments")
                        .header(HttpHeaders.AUTHORIZATION, bearer(tokenForNewUser("a@example.com", Role.ADMIN))))
                .andExpect(AuthIntegrationTest::notBlockedBySecurity);
    }

    private static void notBlockedBySecurity(org.springframework.test.web.servlet.MvcResult result) {
        org.assertj.core.api.Assertions.assertThat(result.getResponse().getStatus()).isNotIn(401, 403);
    }

    @Test
    void adminCannotCallPatientEndpoints() throws Exception {
        String token = tokenForNewUser("admin-role@example.com", Role.ADMIN);

        mockMvc.perform(get("/api/v1/patient/appointments").header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isForbidden());
    }

    @Test
    void publicEndpointsDoNotNeedToken() throws Exception {
        mockMvc.perform(get("/api/v1/public/departments"))
                .andExpect(status().isOk());
    }

    @Test
    void healthAndSwaggerArePublic() throws Exception {
        mockMvc.perform(get("/actuator/health")).andExpect(status().isOk());
        mockMvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
    }

    // ---------- CORS ----------

    @Test
    void corsAllowsConfiguredFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/v1/auth/login")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
    }

    @Test
    void corsRejectsUnknownOrigin() throws Exception {
        mockMvc.perform(options("/api/v1/auth/login")
                        .header(HttpHeaders.ORIGIN, "https://evil.example.com")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }
}
