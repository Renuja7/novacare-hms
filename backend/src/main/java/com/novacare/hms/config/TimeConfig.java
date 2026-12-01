package com.novacare.hms.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The hospital works in one timezone (Asia/Colombo), wherever the server runs.
 * <ul>
 *   <li>Inject {@link Clock} instead of calling {@code LocalDateTime.now()} so business rules
 *       (future dates, 24-hour cancel rule) are consistent and testable.</li>
 *   <li>{@code HmsApplication.main} sets the JVM default timezone to the hospital zone
 *       before anything starts, so Hibernate timestamps ({@code created_at}) are in
 *       hospital time even on a UTC server (cloud hosts).</li>
 * </ul>
 */
@Configuration
public class TimeConfig {

    public static final ZoneId HOSPITAL_ZONE = ZoneId.of("Asia/Colombo");

    @Bean
    Clock clock() {
        return Clock.system(HOSPITAL_ZONE);
    }
}
