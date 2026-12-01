package com.novacare.hms.doctor;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.doctor.dto.LeaveRequest;
import com.novacare.hms.doctor.dto.LeaveResponse;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Doctor leave days. No free slots are offered on a leave day.
 */
@Service
@RequiredArgsConstructor
public class DoctorLeaveService {

    private final DoctorLeaveRepository leaveRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorService doctorService;
    private final Clock clock;

    /** Leave days from today onwards, sorted by date. */
    @Transactional(readOnly = true)
    public List<LeaveResponse> listUpcoming(Long doctorId) {
        doctorService.ensureExists(doctorId);
        return leaveRepository.findByDoctorIdAndLeaveDateGreaterThanEqualOrderByLeaveDate(doctorId, LocalDate.now(clock))
                .stream()
                .map(DoctorMapper::toLeaveResponse)
                .toList();
    }

    @Transactional
    public LeaveResponse addLeave(Long doctorId, LeaveRequest request) {
        doctorService.ensureExists(doctorId);
        LocalDate date = request.leaveDate();

        if (date.isBefore(LocalDate.now(clock))) {
            throw new BusinessRuleException("Leave date cannot be in the past");
        }
        if (leaveRepository.existsByDoctorIdAndLeaveDate(doctorId, date)) {
            throw new ConflictException("The doctor already has a leave day on this date");
        }
        long active = appointmentRepository.countByDoctorIdAndAppointmentDateAndStatusIn(
                doctorId, date, DoctorService.UPCOMING);
        if (active > 0) {
            throw new ConflictException("Doctor has " + active
                    + " active appointment(s) on this date. Reassign or cancel them first");
        }

        String reason = request.reason() == null || request.reason().isBlank() ? null : request.reason().trim();
        DoctorLeave leave = new DoctorLeave(doctorRepository.getReferenceById(doctorId), date, reason);
        return DoctorMapper.toLeaveResponse(leaveRepository.save(leave));
    }

    @Transactional
    public void removeLeave(Long doctorId, Long leaveId) {
        DoctorLeave leave = leaveRepository.findByIdAndDoctorId(leaveId, doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave day", leaveId));
        leaveRepository.delete(leave);
    }
}
