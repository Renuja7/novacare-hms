package com.novacare.hms;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Smoke test: the Spring application context starts with the H2-based "test" profile.
 */
@SpringBootTest
@ActiveProfiles("test")
class HmsApplicationTests {

    @Test
    void contextLoads() {
    }
}
