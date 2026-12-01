package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.AssignDoctorRequest;
import com.novacare.hms.appointment.dto.CancelAppointmentRequest;
import com.novacare.hms.appointment.dto.StatusHistoryResponse;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Appointment management for admins. Access is restricted to ADMIN in SecurityConfig.
 */
@Tag(name = "Admin - Appointments")
@RestController
@RequestMapping("/api/v1/admin/appointments")
@RequiredArgsConstructor
public class AdminAppointmentController {

    private final AdminAppointmentService appointmentService;

    @Operation(summary = "All appointments with optional filters, newest first")
    @GetMapping
    public PageResponse<AppointmentResponse> search(
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return appointmentService.search(status, departmentId, doctorId, date, page, size);
    }

    @Operation(summary = "Assign or reassign a doctor (same department, free at that time)")
    @PatchMapping("/{id}/assign")
    public AppointmentResponse assign(@PathVariable Long id,
                                      @AuthenticationPrincipal UserPrincipal admin,
                                      @Valid @RequestBody AssignDoctorRequest request) {
        return appointmentService.assign(id, admin.id(), request);
    }

    @Operation(summary = "Cancel an appointment (admin can cancel any non-final appointment)")
    @PatchMapping("/{id}/cancel")
    public AppointmentResponse cancel(@PathVariable Long id,
                                      @AuthenticationPrincipal UserPrincipal admin,
                                      @Valid @RequestBody CancelAppointmentRequest request) {
        return appointmentService.cancel(id, admin.id(), request);
    }

    @Operation(summary = "Status history of an appointment, oldest first")
    @GetMapping("/{id}/history")
    public List<StatusHistoryResponse> history(@PathVariable Long id) {
        return appointmentService.history(id);
    }
}
