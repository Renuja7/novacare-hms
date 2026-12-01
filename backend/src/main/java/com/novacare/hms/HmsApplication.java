package com.novacare.hms;

import com.novacare.hms.config.TimeConfig;
import java.util.TimeZone;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point of the NovaCare HMS backend API.
 */
@SpringBootApplication
public class HmsApplication {

    public static void main(String[] args) {
        // Set before anything starts (database driver, Hibernate), never in the middle of startup
        TimeZone.setDefault(TimeZone.getTimeZone(TimeConfig.HOSPITAL_ZONE));
        SpringApplication.run(HmsApplication.class, args);
    }
}
