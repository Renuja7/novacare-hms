package com.novacare.hms.appointment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelAppointmentRequest(@NotBlank @Size(max = 255) String reason) {
}
