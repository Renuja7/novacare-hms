package com.novacare.hms.doctor.dto;

import com.novacare.hms.department.dto.DepartmentSummary;
import java.math.BigDecimal;

/**
 * Doctor card for the public website. No email or phone (privacy).
 */
public record PublicDoctorResponse(
        Long id,
        String fullName,
        DepartmentSummary department,
        String specialization,
        String qualifications,
        int experienceYears,
        BigDecimal consultationFee,
        String bio,
        String photoUrl) {
}
