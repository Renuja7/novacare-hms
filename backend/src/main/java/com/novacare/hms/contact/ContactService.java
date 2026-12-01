package com.novacare.hms.contact;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.contact.dto.ContactMessageRequest;
import com.novacare.hms.contact.dto.ContactMessageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Public contact form messages and the admin inbox.
 */
@Service
@RequiredArgsConstructor
public class ContactService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final ContactMessageRepository repository;

    @Transactional
    public ContactMessageResponse submit(ContactMessageRequest request) {
        ContactMessage message = new ContactMessage(
                request.name().trim(), request.email().trim(), request.subject().trim(), request.message().trim());
        return toResponse(repository.save(message));
    }

    /** read = null lists all messages. */
    @Transactional(readOnly = true)
    public PageResponse<ContactMessageResponse> list(Boolean read, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, NEWEST_FIRST);
        return PageResponse.of(
                read == null ? repository.findAll(pageable) : repository.findByReadFlag(read, pageable),
                ContactService::toResponse);
    }

    @Transactional
    public ContactMessageResponse markRead(Long id) {
        ContactMessage message = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact message", id));
        message.setReadFlag(true);
        return toResponse(message);
    }

    private static ContactMessageResponse toResponse(ContactMessage message) {
        return new ContactMessageResponse(
                message.getId(),
                message.getName(),
                message.getEmail(),
                message.getSubject(),
                message.getMessage(),
                message.isReadFlag(),
                message.getCreatedAt());
    }
}
