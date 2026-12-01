package com.novacare.hms.doctor.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Admin updates doctor details. Email and password cannot be changed here.
 */
public record DoctorUpdateRequest(

        @NotBlank @Size(max = 100)
        String fullName,

        @Size(max = 20)
        @Pattern(regexp = "^[0-9+\\-\\s]*$", message = "may contain only digits, spaces, + and -")
        String phone,

        @NotNull
        Long departmentId,

        @NotBlank @Size(max = 100)
        String specialization,

        @Size(max = 255)
        String qualifications,

        @NotNull @Min(0) @Max(70)
        Integer experienceYears,

        @NotNull
        @DecimalMin("0.00")
        @Digits(integer = 8, fraction = 2)
        BigDecimal consultationFee,

        @Size(max = 2000)
        String bio,

        @Size(max = 255)
        @Pattern(regexp = "^https?://\\S+$", message = "must be an http or https URL")
        String photoUrl) {
}
