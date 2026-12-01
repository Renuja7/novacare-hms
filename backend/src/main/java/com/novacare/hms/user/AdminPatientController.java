package com.novacare.hms.user;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.user.dto.PatientSummaryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Read-only patient list for admins. Access is restricted to ADMIN in SecurityConfig.
 */
@Tag(name = "Admin - Patients")
@RestController
@RequestMapping("/api/v1/admin/patients")
@RequiredArgsConstructor
public class AdminPatientController {

    private final PatientAdminService patientAdminService;

    @Operation(summary = "Search patients by name, email or phone")
    @GetMapping
    public PageResponse<PatientSummaryResponse> search(
            @RequestParam(required = false) @Size(max = 100) String q,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return patientAdminService.search(q, page, size);
    }
}
