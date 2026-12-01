package com.novacare.hms.department;

import com.novacare.hms.department.dto.DepartmentResponse;

public final class DepartmentMapper {

    private DepartmentMapper() {
    }

    public static DepartmentResponse toResponse(Department department) {
        return new DepartmentResponse(
                department.getId(),
                department.getName(),
                department.getDescription(),
                department.getIcon(),
                department.isActive());
    }
}
