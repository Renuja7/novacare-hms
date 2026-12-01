package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.AssignDoctorRequest;
import com.novacare.hms.appointment.dto.CancelAppointmentRequest;
import com.novacare.hms.appointment.dto.StatusHistoryResponse;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.SlotService;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin work on appointments: list, assign/reassign a doctor, cancel, and status history.
 */
@Service
@RequiredArgsConstructor
public class AdminAppointmentService {

    private static final Sort NEWEST_FIRST =
            Sort.by(Sort.Order.desc("appointmentDate"), Sort.Order.desc("appointmentTime"));

    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final SlotService slotService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> search(AppointmentStatus status, Long departmentId, Long doctorId,
                                                    LocalDate date, int page, int size) {
        return PageResponse.of(
                appointmentRepository.findForAdmin(status, departmentId, doctorId, date,
                        PageRequest.of(page, size, NEWEST_FIRST)),
                AppointmentMapper::toResponse);
    }

    /**
     * Assigns (PENDING) or reassigns (ASSIGNED) a doctor, following booking rule 4:
     * same department, doctor available, a valid working slot, and no other active
     * appointment of that doctor at the same time. The fee is copied from the new doctor.
     */
    @Transactional
    public AppointmentResponse assign(Long appointmentId, Long adminId, AssignDoctorRequest request) {
        Appointment appointment = findOrThrow(appointmentId);
        AppointmentStatus oldStatus = appointment.getStatus();

        if (oldStatus != AppointmentStatus.PENDING && oldStatus != AppointmentStatus.ASSIGNED) {
            throw new BusinessRuleException(
                    "Only PENDING or ASSIGNED appointments can be assigned. Current status: " + oldStatus);
        }
        if (!LocalDateTime.of(appointment.getAppointmentDate(), appointment.getAppointmentTime())
                .isAfter(LocalDateTime.now(clock))) {
            throw new BusinessRuleException("The appointment time has already passed");
        }

        Long doctorId = request.doctorId();
        Doctor doctor = doctorRepository.findBookableById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", doctorId));
        if (!doctor.getDepartment().equals(appointment.getDepartment())) {
            throw new BusinessRuleException("The doctor does not work in the appointment's department");
        }
        Doctor previous = appointment.getDoctor();
        if (doctor.equals(previous)) {
            throw new BusinessRuleException("The appointment is already assigned to this doctor");
        }
        // Rule 3: a real working slot of the new doctor
        if (!slotService.isWorkingSlot(doctorId, appointment.getAppointmentDate(), appointment.getAppointmentTime())) {
            throw new BusinessRuleException("The doctor does not work at this time (schedule or leave day)");
        }
        // Rule 1: the new doctor must be free (the unique index protects against races)
        if (appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                doctorId, appointment.getAppointmentDate(), appointment.getAppointmentTime(),
                AppointmentStatus.CANCELLED)) {
            throw new ConflictException(PatientAppointmentService.DOCTOR_SLOT_TAKEN);
        }

        User admin = userRepository.getReferenceById(adminId);
        appointment.setDoctor(doctor);
        appointment.setStatus(AppointmentStatus.ASSIGNED);
        appointment.setAssignedBy(admin);
        appointment.setFee(doctor.getConsultationFee());
        Appointment saved = appointmentRepository.saveAndFlush(appointment);

        String doctorName = doctor.getUser().getFullName();
        String note = previous == null
                ? "Assigned to " + doctorName
                : "Reassigned from " + previous.getUser().getFullName() + " to " + doctorName;
        historyRepository.save(new AppointmentStatusHistory(saved, oldStatus, AppointmentStatus.ASSIGNED, admin, note));
        return AppointmentMapper.toResponse(saved);
    }

    /** Admin may cancel at any time, except appointments that are already COMPLETED or CANCELLED. */
    @Transactional
    public AppointmentResponse cancel(Long appointmentId, Long adminId, CancelAppointmentRequest request) {
        Appointment appointment = findOrThrow(appointmentId);
        AppointmentStatus oldStatus = appointment.getStatus();
        if (oldStatus.isFinal()) {
            throw new BusinessRuleException("Appointment is already " + oldStatus + " and cannot be cancelled");
        }

        User admin = userRepository.getReferenceById(adminId);
        String reason = request.reason().trim();
        // setStatus(CANCELLED) also sets active_flag to NULL, so the slot becomes free again
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancelReason(reason);
        appointment.setCancelledBy(admin);
        Appointment saved = appointmentRepository.saveAndFlush(appointment);

        historyRepository.save(new AppointmentStatusHistory(
                saved, oldStatus, AppointmentStatus.CANCELLED, admin, "Cancelled by admin: " + abbreviate(reason)));
        return AppointmentMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> history(Long appointmentId) {
        if (!appointmentRepository.existsById(appointmentId)) {
            throw new ResourceNotFoundException("Appointment", appointmentId);
        }
        return historyRepository.findByAppointmentIdOrderByChangedAtAscIdAsc(appointmentId).stream()
                .map(row -> new StatusHistoryResponse(
                        row.getId(),
                        row.getOldStatus(),
                        row.getNewStatus(),
                        new StatusHistoryResponse.ChangedBy(
                                row.getChangedBy().getId(), row.getChangedBy().getFullName(), row.getChangedBy().getRole()),
                        row.getNote(),
                        row.getChangedAt()))
                .toList();
    }

    private Appointment findOrThrow(Long id) {
        return appointmentRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
    }

    /** History notes are limited to 255 characters. */
    private static String abbreviate(String text) {
        int max = 255 - "Cancelled by admin: ".length();
        return text.length() <= max ? text : text.substring(0, max - 3) + "...";
    }
}
