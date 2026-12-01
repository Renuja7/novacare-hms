package com.novacare.hms.doctor.dto;

import com.novacare.hms.department.dto.DepartmentSummary;
import java.math.BigDecimal;

/**
 * Full doctor view for admins (includes contact details and status flags).
 */
public record DoctorResponse(
        Long id,
        Long userId,
        String fullName,
        String email,
        String phone,
        DepartmentSummary department,
        String specialization,
        String qualifications,
        int experienceYears,
        BigDecimal consultationFee,
        String bio,
        String photoUrl,
        boolean available,
        boolean active) {
}
