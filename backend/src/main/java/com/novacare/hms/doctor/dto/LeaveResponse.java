package com.novacare.hms.doctor.dto;

import java.time.LocalDate;

public record LeaveResponse(Long id, LocalDate leaveDate, String reason) {
}
