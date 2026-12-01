package com.novacare.hms.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/**
 * Prints the useful links and demo accounts once the demo profile is ready,
 * so anyone trying the project knows what to open next.
 */
@Slf4j
@Component
@Profile("demo")
@Order(Ordered.LOWEST_PRECEDENCE)
@RequiredArgsConstructor
public class DemoStartupInfo implements ApplicationRunner {

    private final Environment environment;

    @Override
    public void run(ApplicationArguments args) {
        String port = environment.getProperty("local.server.port", environment.getProperty("server.port", "8080"));
        String base = publicUrl(port);
        log.info("""

                ============================================================
                 NovaCare HMS is running with the DEMO profile (no MySQL)
                ------------------------------------------------------------
                 Frontend:    {} (after "npm run dev" in frontend/)
                 API docs:    {}/swagger-ui.html
                 Health:      {}/actuator/health
                 H2 console:  {}/h2-console
                              JDBC URL jdbc:h2:mem:novacare_demo, user sa, no password
                 Demo accounts (public, demo only):
                   admin@novacare.dev   / Admin@123
                   doctor@novacare.dev  / Doctor@123
                   patient@novacare.dev / Patient@123
                 Data is in memory and resets when the app stops.
                ============================================================""",
                publicUrl("5173") + "/novacare-hms/", base, base, base);
    }

    /**
     * localhost on a normal machine; the forwarded https URL inside GitHub Codespaces,
     * where the browser cannot open localhost links.
     */
    private String publicUrl(String port) {
        String codespace = environment.getProperty("CODESPACE_NAME");
        String domain = environment.getProperty("GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN");
        if (codespace != null && !codespace.isBlank() && domain != null && !domain.isBlank()) {
            return "https://" + codespace + "-" + port + "." + domain;
        }
        return "http://localhost:" + port;
    }
}
