package com.novacare.hms.appointment.dto;

import jakarta.validation.constraints.NotNull;

public record AssignDoctorRequest(@NotNull Long doctorId) {
}
