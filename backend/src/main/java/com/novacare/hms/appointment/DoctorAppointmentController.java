package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The logged-in doctor's appointments. The doctor id always comes from the token.
 */
@Tag(name = "Doctor - Appointments")
@RestController
@RequestMapping("/api/v1/doctor/appointments")
@RequiredArgsConstructor
public class DoctorAppointmentController {

    private final DoctorAppointmentService appointmentService;

    @Operation(summary = "My appointments in time order, optional date and status filters")
    @GetMapping
    public PageResponse<AppointmentResponse> listMine(
            @AuthenticationPrincipal UserPrincipal doctor,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return appointmentService.listMine(doctor.id(), date, status, page, size);
    }

    @Operation(summary = "One of my appointments")
    @GetMapping("/{id}")
    public AppointmentResponse getMine(@AuthenticationPrincipal UserPrincipal doctor, @PathVariable Long id) {
        return appointmentService.getMine(doctor.id(), id);
    }

    @Operation(summary = "Confirm an appointment (ASSIGNED to CONFIRMED)")
    @PatchMapping("/{id}/confirm")
    public AppointmentResponse confirm(@AuthenticationPrincipal UserPrincipal doctor, @PathVariable Long id) {
        return appointmentService.confirm(doctor.id(), id);
    }

    @Operation(summary = "Complete an appointment (CONFIRMED to COMPLETED)")
    @PatchMapping("/{id}/complete")
    public AppointmentResponse complete(@AuthenticationPrincipal UserPrincipal doctor, @PathVariable Long id) {
        return appointmentService.complete(doctor.id(), id);
    }
}
