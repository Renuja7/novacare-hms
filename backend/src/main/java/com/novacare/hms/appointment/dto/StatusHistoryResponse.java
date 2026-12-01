package com.novacare.hms.appointment.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.user.Role;
import java.time.LocalDateTime;

/**
 * One status change of an appointment. {@code oldStatus} is null for the first row.
 */
public record StatusHistoryResponse(
        Long id,
        AppointmentStatus oldStatus,
        AppointmentStatus newStatus,
        ChangedBy changedBy,
        String note,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime changedAt) {

    public record ChangedBy(Long id, String fullName, Role role) {
    }
}
