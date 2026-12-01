package com.novacare.hms.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Single source of "now" for the application, always in the hospital's timezone.
 * Inject {@link Clock} instead of calling {@code LocalDateTime.now()} so that
 * business rules (future dates, 24-hour cancel rule) are consistent and testable.
 */
@Configuration
public class TimeConfig {

    public static final ZoneId HOSPITAL_ZONE = ZoneId.of("Asia/Colombo");

    @Bean
    Clock clock() {
        return Clock.system(HOSPITAL_ZONE);
    }
}
