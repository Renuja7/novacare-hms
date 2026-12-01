package com.novacare.hms.doctor.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * Free time slots of a doctor on a date, as "HH:mm" strings (for example "09:20").
 * Booked times are not listed, so other patients' bookings are not exposed.
 */
public record SlotsResponse(Long doctorId, LocalDate date, List<String> slots) {
}
