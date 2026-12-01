package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.BookAppointmentRequest;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Booking and "my appointments" for the logged-in patient.
 * The patient id always comes from the token, never from the request.
 */
@Tag(name = "Patient - Appointments")
@RestController
@RequestMapping("/api/v1/patient/appointments")
@RequiredArgsConstructor
public class PatientAppointmentController {

    private final PatientAppointmentService appointmentService;

    @Operation(summary = "Book an appointment with a doctor (ASSIGNED) or for a department only (PENDING)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse book(@AuthenticationPrincipal UserPrincipal principal,
                                    @Valid @RequestBody BookAppointmentRequest request) {
        return appointmentService.book(principal.id(), request);
    }

    @Operation(summary = "My appointments, newest first, optional status filter")
    @GetMapping
    public PageResponse<AppointmentResponse> listMine(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return appointmentService.listMine(principal.id(), status, page, size);
    }
}
