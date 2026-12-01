package com.novacare.hms.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

/**
 * Starts the real server with the demo profile (no MySQL) and calls it over HTTP,
 * like a visitor or GitHub Codespaces would. The H2 console is a separate servlet,
 * so it can only be checked with a real server (not MockMvc).
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("demo")
class DemoProfileIntegrationTest {

    @LocalServerPort
    private int port;

    private final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> get(String path) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void demoAccountCanLogInWithoutMySql() throws Exception {
        HttpRequest login = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"email\":\"patient@novacare.dev\",\"password\":\"Patient@123\"}"))
                .build();

        HttpResponse<String> response = http.send(login, HttpResponse.BodyHandlers.ofString());

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("\"accessToken\"").contains("\"role\":\"PATIENT\"");
    }

    @Test
    void seededDoctorsAreServed() throws Exception {
        HttpResponse<String> response = get("/api/v1/public/doctors?size=20");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("\"totalElements\":9").contains("Dr. Kamal Silva");
    }

    @Test
    void h2ConsoleIsAvailableAndCannotBeFramedByOtherSites() throws Exception {
        HttpResponse<String> response = get("/h2-console/");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("X-Frame-Options")).contains("SAMEORIGIN");
    }

    @Test
    void healthIsUp() throws Exception {
        assertThat(get("/actuator/health").body()).contains("\"status\":\"UP\"");
    }
}
