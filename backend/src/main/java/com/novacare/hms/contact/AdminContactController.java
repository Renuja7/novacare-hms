package com.novacare.hms.contact;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.contact.dto.ContactMessageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contact form inbox for admins. Access is restricted to ADMIN in SecurityConfig.
 */
@Tag(name = "Admin - Contact messages")
@RestController
@RequestMapping("/api/v1/admin/contact-messages")
@RequiredArgsConstructor
public class AdminContactController {

    private final ContactService contactService;

    @Operation(summary = "Contact messages, newest first (read=false for unread only)")
    @GetMapping
    public PageResponse<ContactMessageResponse> list(
            @RequestParam(required = false) Boolean read,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return contactService.list(read, page, size);
    }

    @Operation(summary = "Mark a message as read")
    @PatchMapping("/{id}/read")
    public ContactMessageResponse markRead(@PathVariable Long id) {
        return contactService.markRead(id);
    }
}
