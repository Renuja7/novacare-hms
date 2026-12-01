package com.novacare.hms.doctor.dto;

import com.novacare.hms.department.dto.DepartmentSummary;
import java.math.BigDecimal;
import java.util.List;

/**
 * Public doctor profile with the weekly schedule. No email or phone (privacy).
 */
public record PublicDoctorDetailResponse(
        Long id,
        String fullName,
        DepartmentSummary department,
        String specialization,
        String qualifications,
        int experienceYears,
        BigDecimal consultationFee,
        String bio,
        String photoUrl,
        List<ScheduleDayResponse> schedule) {
}
