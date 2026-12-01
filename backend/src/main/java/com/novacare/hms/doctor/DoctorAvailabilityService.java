package com.novacare.hms.doctor;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.dto.DoctorResponse;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Finds the doctors an admin can assign to a department appointment at a given time.
 */
@Service
@RequiredArgsConstructor
public class DoctorAvailabilityService {

    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final SlotService slotService;
    private final Clock clock;

    /**
     * Bookable doctors of the department who work at that time (schedule, slot boundary,
     * no leave) and have no active appointment then.
     */
    @Transactional(readOnly = true)
    public List<DoctorResponse> findAvailable(Long departmentId, LocalDate date, LocalTime time) {
        if (!departmentRepository.existsById(departmentId)) {
            throw new ResourceNotFoundException("Department", departmentId);
        }
        if (!LocalDateTime.of(date, time).isAfter(LocalDateTime.now(clock))) {
            throw new BusinessRuleException("Date and time must be in the future");
        }
        return doctorRepository.findBookableByDepartment(departmentId).stream()
                .filter(doctor -> slotService.isWorkingSlot(doctor.getId(), date, time))
                .filter(doctor -> !appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                        doctor.getId(), date, time, AppointmentStatus.CANCELLED))
                .map(DoctorMapper::toResponse)
                .toList();
    }
}
