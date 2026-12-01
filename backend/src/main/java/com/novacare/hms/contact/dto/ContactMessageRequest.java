package com.novacare.hms.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Message from the public contact form.
 */
public record ContactMessageRequest(

        @NotBlank @Size(max = 100)
        String name,

        @NotBlank @Email @Size(max = 120)
        String email,

        @NotBlank @Size(max = 150)
        String subject,

        @NotBlank @Size(max = 2000)
        String message) {

    public ContactMessageRequest {
        email = email == null ? null : email.trim();
    }
}
