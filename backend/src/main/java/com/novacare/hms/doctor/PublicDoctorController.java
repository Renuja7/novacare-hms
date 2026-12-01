package com.novacare.hms.doctor;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.doctor.dto.PublicDoctorDetailResponse;
import com.novacare.hms.doctor.dto.PublicDoctorResponse;
import com.novacare.hms.doctor.dto.SlotsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Public - Doctors")
@SecurityRequirements
@RestController
@RequestMapping("/api/v1/public/doctors")
@RequiredArgsConstructor
public class PublicDoctorController {

    private final DoctorService doctorService;
    private final SlotService slotService;

    @Operation(summary = "List available doctors, filter by department or name/specialization")
    @GetMapping
    public PageResponse<PublicDoctorResponse> list(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) @Size(max = 100) String q,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "12") @Min(1) @Max(100) int size) {
        return doctorService.searchBookable(departmentId, q, page, size);
    }

    @Operation(summary = "Doctor profile with weekly schedule")
    @GetMapping("/{id}")
    public PublicDoctorDetailResponse get(@PathVariable Long id) {
        return doctorService.getBookable(id);
    }

    @Operation(summary = "Free time slots for a date (schedule, leave days and bookings considered)")
    @GetMapping("/{id}/slots")
    public SlotsResponse slots(@PathVariable Long id,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return slotService.getFreeSlots(id, date);
    }
}
