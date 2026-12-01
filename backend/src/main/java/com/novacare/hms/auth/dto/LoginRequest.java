package com.novacare.hms.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

        @NotBlank
        @Email
        @Size(max = 120)
        String email,

        @NotBlank
        @Size(max = 72)
        String password) {

    /** Trims accidental spaces before validation runs. */
    public LoginRequest {
        email = email == null ? null : email.trim();
    }

    /** Hides the password if the request is ever logged. */
    @Override
    public String toString() {
        return "LoginRequest[email=" + email + ", password=****]";
    }
}
