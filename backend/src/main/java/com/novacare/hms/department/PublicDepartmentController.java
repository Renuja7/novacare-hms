package com.novacare.hms.department;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.department.dto.DepartmentResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Public - Departments")
@SecurityRequirements
@RestController
@RequestMapping("/api/v1/public/departments")
@RequiredArgsConstructor
public class PublicDepartmentController {

    private final DepartmentService departmentService;

    @Operation(summary = "List active departments (no login needed)")
    @GetMapping
    public PageResponse<DepartmentResponse> listActive(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return departmentService.listActive(page, size);
    }
}
