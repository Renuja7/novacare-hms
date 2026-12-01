package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.BookAppointmentRequest;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.SlotService;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Patient booking and "my appointments".
 * <p>
 * Booking rules (docs/PROJECT-SPEC.md, section 4) are all checked in one transaction:
 * future date/time, valid slot, no doctor double booking (service check + the
 * uq_doctor_slot unique index), no patient double booking (service check while the
 * patient row is locked), fee snapshot and the first status history row.
 */
@Service
@RequiredArgsConstructor
public class PatientAppointmentService {

    static final String DOCTOR_SLOT_TAKEN = "This time slot is already booked for the doctor";
    static final String PATIENT_BUSY = "You already have an appointment at this time";

    private static final Sort NEWEST_FIRST =
            Sort.by(Sort.Order.desc("appointmentDate"), Sort.Order.desc("appointmentTime"));

    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final SlotService slotService;
    private final Clock clock;

    @Transactional
    public AppointmentResponse book(Long patientId, BookAppointmentRequest request) {
        // Lock the patient row: parallel bookings of the same patient now run one after another,
        // so the patient double-booking check below cannot be bypassed by a race.
        User patient = userRepository.findByIdForUpdate(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("User", patientId));

        LocalDate date = request.date();
        LocalTime time = request.time();
        validateCommon(request, date, time);

        Appointment appointment = request.doctorId() != null
                ? withDoctor(patient, request, date, time)
                : forDepartment(patient, request.departmentId(), date, time);

        // Rule 2: patient double booking (also counts PENDING requests)
        if (appointmentRepository.existsByPatientIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                patientId, date, time, AppointmentStatus.CANCELLED)) {
            throw new ConflictException(PATIENT_BUSY);
        }

        appointment.setReason(blankToNull(request.reason()));
        // saveAndFlush: a uq_doctor_slot violation (two requests at the same moment)
        // is raised here and returned as 409 by GlobalExceptionHandler
        Appointment saved = appointmentRepository.saveAndFlush(appointment);
        historyRepository.save(new AppointmentStatusHistory(
                saved, null, saved.getStatus(), patient, "Booked by patient"));
        return AppointmentMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> listMine(Long patientId, AppointmentStatus status, int page, int size) {
        return PageResponse.of(
                appointmentRepository.findForPatient(patientId, status, PageRequest.of(page, size, NEWEST_FIRST)),
                AppointmentMapper::toResponse);
    }

    // ---------- Rules ----------

    private void validateCommon(BookAppointmentRequest request, LocalDate date, LocalTime time) {
        if (request.doctorId() == null && request.departmentId() == null) {
            throw new BusinessRuleException("Choose a doctor or a department");
        }
        if (time.getSecond() != 0 || time.getNano() != 0) {
            throw new BusinessRuleException("Time must be whole minutes, for example 09:20");
        }
        if (!LocalDateTime.of(date, time).isAfter(LocalDateTime.now(clock))) {
            throw new BusinessRuleException("Appointment date and time must be in the future");
        }
    }

    /** Option A: a specific doctor. Status ASSIGNED, fee copied from the doctor now. */
    private Appointment withDoctor(User patient, BookAppointmentRequest request, LocalDate date, LocalTime time) {
        Long doctorId = request.doctorId();
        Doctor doctor = doctorRepository.findBookableById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", doctorId));

        if (request.departmentId() != null && !request.departmentId().equals(doctor.getDepartment().getId())) {
            throw new BusinessRuleException("The selected doctor does not work in this department");
        }
        // Rule 3: inside the schedule, on a slot boundary, not a leave day
        if (!slotService.isWorkingSlot(doctorId, date, time)) {
            throw new BusinessRuleException("Not a valid time slot for this doctor");
        }
        // Rule 1: doctor double booking (the unique index is the second line of defence)
        if (appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                doctorId, date, time, AppointmentStatus.CANCELLED)) {
            throw new ConflictException(DOCTOR_SLOT_TAKEN);
        }

        Appointment appointment = new Appointment(patient, doctor.getDepartment(), date, time, AppointmentStatus.ASSIGNED);
        appointment.setDoctor(doctor);
        appointment.setFee(doctor.getConsultationFee());
        return appointment;
    }

    /** Option B: department only. Status PENDING, no doctor and no fee until an admin assigns one. */
    private Appointment forDepartment(User patient, Long departmentId, LocalDate date, LocalTime time) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department", departmentId));
        if (!department.isActive()) {
            throw new BusinessRuleException("Department is not active");
        }
        return new Appointment(patient, department, date, time, AppointmentStatus.PENDING);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
