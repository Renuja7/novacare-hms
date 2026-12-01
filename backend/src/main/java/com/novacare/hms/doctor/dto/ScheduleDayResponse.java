package com.novacare.hms.doctor.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.novacare.hms.doctor.WeekDay;
import java.time.LocalTime;

public record ScheduleDayResponse(
        WeekDay dayOfWeek,
        @JsonFormat(pattern = "HH:mm") LocalTime startTime,
        @JsonFormat(pattern = "HH:mm") LocalTime endTime,
        int slotMinutes) {
}
