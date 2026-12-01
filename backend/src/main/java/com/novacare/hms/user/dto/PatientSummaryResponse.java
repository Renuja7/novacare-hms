package com.novacare.hms.user.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDateTime;

/**
 * Patient row in the admin patient list (same shape as the frontend Demo Mode).
 */
public record PatientSummaryResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        boolean active,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime createdAt,
        long appointmentCount) {
}
