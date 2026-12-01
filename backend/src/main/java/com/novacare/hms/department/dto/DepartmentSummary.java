package com.novacare.hms.department.dto;

/**
 * Short department reference used inside other responses (doctors, appointments).
 */
public record DepartmentSummary(Long id, String name) {
}
