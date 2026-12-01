package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorService;
import com.novacare.hms.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * A logged-in doctor's work on their own appointments: list, details, confirm, complete.
 * <p>
 * Only the assigned doctor can act. Appointments of other doctors answer 404,
 * so a doctor cannot even find out that another doctor's appointment exists.
 */
@Service
@RequiredArgsConstructor
public class DoctorAppointmentService {

    private static final Sort AGENDA_ORDER =
            Sort.by(Sort.Order.asc("appointmentDate"), Sort.Order.asc("appointmentTime"));

    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final DoctorService doctorService;
    private final UserRepository userRepository;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> listMine(Long doctorUserId, LocalDate date, AppointmentStatus status,
                                                      int page, int size) {
        Long doctorId = doctorService.getDoctorIdForUser(doctorUserId);
        return PageResponse.of(
                appointmentRepository.findForDoctor(doctorId, date, status, PageRequest.of(page, size, AGENDA_ORDER)),
                AppointmentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getMine(Long doctorUserId, Long appointmentId) {
        return AppointmentMapper.toResponse(findOwnOrThrow(doctorUserId, appointmentId));
    }

    /** ASSIGNED to CONFIRMED, only by the assigned doctor. */
    @Transactional
    public AppointmentResponse confirm(Long doctorUserId, Long appointmentId) {
        Appointment appointment = findOwnOrThrow(doctorUserId, appointmentId);
        requireStatus(appointment, AppointmentStatus.ASSIGNED, "confirmed");
        return changeStatus(appointment, AppointmentStatus.CONFIRMED, doctorUserId, "Confirmed by doctor");
    }

    /** CONFIRMED to COMPLETED, only by the assigned doctor and not before the appointment date. */
    @Transactional
    public AppointmentResponse complete(Long doctorUserId, Long appointmentId) {
        Appointment appointment = findOwnOrThrow(doctorUserId, appointmentId);
        requireStatus(appointment, AppointmentStatus.CONFIRMED, "completed");
        if (appointment.getAppointmentDate().isAfter(LocalDate.now(clock))) {
            throw new BusinessRuleException("An appointment cannot be completed before its date");
        }
        return changeStatus(appointment, AppointmentStatus.COMPLETED, doctorUserId, "Completed by doctor");
    }

    // ---------- Helpers ----------

    private Appointment findOwnOrThrow(Long doctorUserId, Long appointmentId) {
        Long doctorId = doctorService.getDoctorIdForUser(doctorUserId);
        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", appointmentId));
        Doctor assigned = appointment.getDoctor();
        if (assigned == null || !doctorId.equals(assigned.getId())) {
            // Same answer as "does not exist": do not reveal other doctors' appointments
            throw new ResourceNotFoundException("Appointment", appointmentId);
        }
        return appointment;
    }

    private static void requireStatus(Appointment appointment, AppointmentStatus required, String action) {
        if (appointment.getStatus() != required) {
            throw new BusinessRuleException("Only " + required + " appointments can be " + action
                    + ". Current status: " + appointment.getStatus());
        }
    }

    private AppointmentResponse changeStatus(Appointment appointment, AppointmentStatus next,
                                             Long doctorUserId, String note) {
        AppointmentStatus oldStatus = appointment.getStatus();
        if (!oldStatus.canChangeTo(next)) {
            throw new BusinessRuleException("Status cannot change from " + oldStatus + " to " + next);
        }
        appointment.setStatus(next);
        historyRepository.save(new AppointmentStatusHistory(
                appointment, oldStatus, next, userRepository.getReferenceById(doctorUserId), note));
        return AppointmentMapper.toResponse(appointment);
    }
}
