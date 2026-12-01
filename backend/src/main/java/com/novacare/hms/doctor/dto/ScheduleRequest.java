package com.novacare.hms.doctor.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * The full weekly schedule. Replaces the existing one; days not listed are days off.
 */
public record ScheduleRequest(

        @NotNull
        @Size(max = 7)
        List<@Valid @NotNull ScheduleDayRequest> days) {
}
