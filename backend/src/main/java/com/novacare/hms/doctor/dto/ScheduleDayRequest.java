package com.novacare.hms.doctor.dto;

import com.novacare.hms.doctor.WeekDay;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;

/**
 * Working hours for one weekday. Times are sent as "09:00".
 */
public record ScheduleDayRequest(

        @NotNull
        WeekDay dayOfWeek,

        @NotNull
        LocalTime startTime,

        @NotNull
        LocalTime endTime,

        @NotNull @Min(5) @Max(240)
        Integer slotMinutes) {
}
