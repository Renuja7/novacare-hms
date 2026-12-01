package com.novacare.hms.doctor.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * A day off for a doctor. The "not in the past" rule is checked in the service
 * with the hospital clock (Asia/Colombo).
 */
public record LeaveRequest(

        @NotNull
        LocalDate leaveDate,

        @Size(max = 255)
        String reason) {
}
