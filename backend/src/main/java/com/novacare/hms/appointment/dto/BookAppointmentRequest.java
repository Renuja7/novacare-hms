package com.novacare.hms.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Patient booking request.
 * <ul>
 *   <li>Option A: {@code doctorId} (+ date and a free slot time) gives an ASSIGNED appointment.</li>
 *   <li>Option B: only {@code departmentId} (+ preferred date/time) gives a PENDING request
 *       until an admin assigns a doctor.</li>
 * </ul>
 * Times are sent as "09:20".
 */
public record BookAppointmentRequest(

        Long doctorId,

        Long departmentId,

        @NotNull
        LocalDate date,

        @NotNull
        LocalTime time,

        @Size(max = 500)
        String reason) {
}
