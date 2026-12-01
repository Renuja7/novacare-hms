package com.novacare.hms.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Patient self-registration. There is intentionally no role field:
 * this endpoint can only create PATIENT accounts.
 */
public record RegisterRequest(

        @NotBlank
        @Size(max = 100)
        String fullName,

        @NotBlank
        @Email
        @Size(max = 120)
        String email,

        // BCrypt only uses the first 72 bytes, so longer passwords are rejected
        @NotBlank
        @Size(min = 8, max = 72, message = "must be between 8 and 72 characters")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
                message = "must contain at least one letter and one number")
        String password,

        @Size(max = 20)
        @Pattern(regexp = "^[0-9+\\-\\s]*$", message = "may contain only digits, spaces, + and -")
        String phone) {

    /** Trims accidental spaces before validation runs. */
    public RegisterRequest {
        email = email == null ? null : email.trim();
    }

    /** Hides the password if the request is ever logged. */
    @Override
    public String toString() {
        return "RegisterRequest[fullName=" + fullName + ", email=" + email + ", password=****, phone=" + phone + "]";
    }
}
