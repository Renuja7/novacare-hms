package com.novacare.hms.user;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.user.dto.PatientSummaryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Patient list for admins.
 */
@Service
@RequiredArgsConstructor
public class PatientAdminService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<PatientSummaryResponse> search(String query, int page, int size) {
        String q = query == null || query.isBlank() ? null : query.trim();
        return PageResponse.of(
                userRepository.searchPatients(q, PageRequest.of(page, size, Sort.by("fullName"))),
                patient -> patient);
    }
}
