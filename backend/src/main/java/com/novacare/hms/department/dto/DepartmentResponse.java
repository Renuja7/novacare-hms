package com.novacare.hms.department.dto;

public record DepartmentResponse(
        Long id,
        String name,
        String description,
        String icon,
        boolean active) {
}
