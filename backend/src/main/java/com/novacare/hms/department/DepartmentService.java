package com.novacare.hms.department;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.dto.DepartmentRequest;
import com.novacare.hms.department.dto.DepartmentResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Department management. Departments are never deleted, only deactivated,
 * so old appointments keep a valid department.
 */
@Service
@RequiredArgsConstructor
public class DepartmentService {

    private static final Sort BY_NAME = Sort.by("name");
    private static final String DUPLICATE_NAME = "A department with this name already exists";

    private final DepartmentRepository departmentRepository;

    @Transactional(readOnly = true)
    public PageResponse<DepartmentResponse> listActive(int page, int size) {
        return PageResponse.of(
                departmentRepository.findByActiveTrue(PageRequest.of(page, size, BY_NAME)),
                DepartmentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public PageResponse<DepartmentResponse> search(String query, Boolean active, int page, int size) {
        String q = query == null || query.isBlank() ? null : query.trim();
        return PageResponse.of(
                departmentRepository.search(q, active, PageRequest.of(page, size, BY_NAME)),
                DepartmentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public DepartmentResponse get(Long id) {
        return DepartmentMapper.toResponse(findOrThrow(id));
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        String name = request.name().trim();
        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException(DUPLICATE_NAME);
        }
        Department department = new Department(name, blankToNull(request.description()), blankToNull(request.icon()));
        return DepartmentMapper.toResponse(departmentRepository.save(department));
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department department = findOrThrow(id);
        String name = request.name().trim();
        if (departmentRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ConflictException(DUPLICATE_NAME);
        }
        department.setName(name);
        department.setDescription(blankToNull(request.description()));
        department.setIcon(blankToNull(request.icon()));
        return DepartmentMapper.toResponse(department);
    }

    /** "Delete" = deactivate. Hidden from the public list and from new bookings. */
    @Transactional
    public void deactivate(Long id) {
        findOrThrow(id).setActive(false);
    }

    @Transactional
    public DepartmentResponse activate(Long id) {
        Department department = findOrThrow(id);
        department.setActive(true);
        return DepartmentMapper.toResponse(department);
    }

    private Department findOrThrow(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", id));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
