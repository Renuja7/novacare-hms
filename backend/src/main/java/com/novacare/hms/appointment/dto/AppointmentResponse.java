package com.novacare.hms.appointment.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.department.dto.DepartmentSummary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Appointment view. {@code doctor} and {@code fee} are null while the appointment is PENDING.
 */
public record AppointmentResponse(
        Long id,
        LocalDate date,
        @JsonFormat(pattern = "HH:mm") LocalTime time,
        AppointmentStatus status,
        PatientSummary patient,
        DoctorSummary doctor,
        DepartmentSummary department,
        BigDecimal fee,
        String reason,
        String cancelReason,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime createdAt) {

    public record PatientSummary(Long id, String fullName) {
    }

    public record DoctorSummary(Long id, String fullName, String specialization) {
    }
}
