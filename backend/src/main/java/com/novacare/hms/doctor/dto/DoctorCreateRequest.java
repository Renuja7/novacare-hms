package com.novacare.hms.doctor.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Admin creates a doctor: a DOCTOR user account and the doctor details together.
 */
public record DoctorCreateRequest(

        @NotBlank @Size(max = 100)
        String fullName,

        @NotBlank @Email @Size(max = 120)
        String email,

        /* Initial password set by the admin (same rules as patient registration). */
        @NotBlank
        @Size(min = 8, max = 72, message = "must be between 8 and 72 characters")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
                message = "must contain at least one letter and one number")
        String password,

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

        /* Only http(s) links, so values like "javascript:..." are rejected. */
        @Size(max = 255)
        @Pattern(regexp = "^https?://\\S+$", message = "must be an http or https URL")
        String photoUrl) {

    public DoctorCreateRequest {
        email = email == null ? null : email.trim();
    }

    /** Hides the password if the request is ever logged. */
    @Override
    public String toString() {
        return "DoctorCreateRequest[fullName=" + fullName + ", email=" + email + ", password=****, departmentId="
                + departmentId + ", specialization=" + specialization + "]";
    }
}
