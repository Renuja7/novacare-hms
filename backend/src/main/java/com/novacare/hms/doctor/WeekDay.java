package com.novacare.hms.doctor;

import java.time.DayOfWeek;

/**
 * Weekday codes stored in {@code doctor_schedules.day_of_week} (MON to SUN).
 */
public enum WeekDay {
    MON,
    TUE,
    WED,
    THU,
    FRI,
    SAT,
    SUN;

    /** Converts a {@link DayOfWeek}, for example from {@code LocalDate.getDayOfWeek()}. */
    public static WeekDay from(DayOfWeek dayOfWeek) {
        return values()[dayOfWeek.getValue() - 1];
    }

    public DayOfWeek toDayOfWeek() {
        return DayOfWeek.of(ordinal() + 1);
    }
}
