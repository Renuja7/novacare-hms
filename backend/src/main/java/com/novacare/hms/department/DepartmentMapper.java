package com.novacare.hms.department;

import com.novacare.hms.department.dto.DepartmentResponse;
import com.novacare.hms.department.dto.DepartmentSummary;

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

    public static DepartmentSummary toSummary(Department department) {
        return new DepartmentSummary(department.getId(), department.getName());
    }
}
