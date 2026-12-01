package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.BookAppointmentRequest;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.SlotService;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * One test per booking rule (docs/PROJECT-SPEC.md, section 4).
 * "Now" is fixed to Tuesday 2026-12-01 10:00 (Asia/Colombo).
 */
@ExtendWith(MockitoExtension.class)
class PatientAppointmentServiceTest {

    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-12-01T04:30:00Z"), ZoneId.of("Asia/Colombo"));
    private static final Long PATIENT_ID = 10L;
    private static final Long DOCTOR_ID = 5L;
    private static final Long DEPARTMENT_ID = 2L;
    private static final LocalDate DATE = LocalDate.of(2026, 12, 7);
    private static final LocalTime TIME = LocalTime.of(9, 20);
    private static final AppointmentStatus CANCELLED = AppointmentStatus.CANCELLED;

    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private AppointmentStatusHistoryRepository historyRepository;
    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private DepartmentRepository departmentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SlotService slotService;

    private PatientAppointmentService service;
    private User patient;
    private Department cardiology;
    private Doctor doctor;

    @BeforeEach
    void setUp() {
        service = new PatientAppointmentService(appointmentRepository, historyRepository, doctorRepository,
                departmentRepository, userRepository, slotService, CLOCK);
        patient = new User("Nimal Perera", "nimal@example.com", "hash", null, Role.PATIENT);
        cardiology = new Department("Cardiology", null, "heart-pulse");
        User doctorUser = new User("Dr. Kamal Silva", "silva@novacare.dev", "hash", null, Role.DOCTOR);
        doctor = new Doctor(doctorUser, cardiology, "Cardiologist", new BigDecimal("2500.00"));

        lenient().when(userRepository.findByIdForUpdate(PATIENT_ID)).thenReturn(Optional.of(patient));
        lenient().when(appointmentRepository.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));
    }

    private static BookAppointmentRequest withDoctor(LocalDate date, LocalTime time) {
        return new BookAppointmentRequest(DOCTOR_ID, null, date, time, "Chest pain");
    }

    private static BookAppointmentRequest forDepartment(LocalDate date, LocalTime time) {
        return new BookAppointmentRequest(null, DEPARTMENT_ID, date, time, "Checkup");
    }

    private void givenBookableDoctorWithFreeSlot() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        when(slotService.isWorkingSlot(DOCTOR_ID, DATE, TIME)).thenReturn(true);
    }

    // ---------- Successful bookings ----------

    @Test
    void bookingWithDoctorIsAssignedWithFeeSnapshotAndHistory() {
        givenBookableDoctorWithFreeSlot();

        AppointmentResponse response = service.book(PATIENT_ID, withDoctor(DATE, TIME));

        assertThat(response.status()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(response.fee()).isEqualByComparingTo("2500.00");
        assertThat(response.doctor().fullName()).isEqualTo("Dr. Kamal Silva");
        assertThat(response.department().name()).isEqualTo("Cardiology");
        assertThat(response.reason()).isEqualTo("Chest pain");

        ArgumentCaptor<Appointment> saved = ArgumentCaptor.forClass(Appointment.class);
        verify(appointmentRepository).saveAndFlush(saved.capture());
        assertThat(saved.getValue().getActiveFlag()).isEqualTo((byte) 1);

        ArgumentCaptor<AppointmentStatusHistory> history = ArgumentCaptor.forClass(AppointmentStatusHistory.class);
        verify(historyRepository).save(history.capture());
        assertThat(history.getValue().getOldStatus()).isNull();
        assertThat(history.getValue().getNewStatus()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(history.getValue().getChangedBy()).isSameAs(patient);
    }

    @Test
    void departmentOnlyBookingIsPendingWithoutDoctorOrFee() {
        when(departmentRepository.findById(DEPARTMENT_ID)).thenReturn(Optional.of(cardiology));

        AppointmentResponse response = service.book(PATIENT_ID, forDepartment(DATE, TIME));

        assertThat(response.status()).isEqualTo(AppointmentStatus.PENDING);
        assertThat(response.doctor()).isNull();
        assertThat(response.fee()).isNull();
        verify(slotService, never()).isWorkingSlot(any(), any(), any());
    }

    @Test
    void feeSnapshotDoesNotChangeWhenDoctorFeeChangesLater() {
        givenBookableDoctorWithFreeSlot();
        service.book(PATIENT_ID, withDoctor(DATE, TIME));
        ArgumentCaptor<Appointment> saved = ArgumentCaptor.forClass(Appointment.class);
        verify(appointmentRepository).saveAndFlush(saved.capture());

        doctor.setConsultationFee(new BigDecimal("4000.00"));

        assertThat(saved.getValue().getFee()).isEqualByComparingTo("2500.00");
    }

    // ---------- Request rules ----------

    @Test
    void doctorOrDepartmentIsRequired() {
        assertThatThrownBy(() -> service.book(PATIENT_ID, new BookAppointmentRequest(null, null, DATE, TIME, null)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Choose a doctor or a department");
    }

    @Test
    void doctorMustBelongToTheGivenDepartment() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(doctor));

        assertThatThrownBy(() -> service.book(PATIENT_ID, new BookAppointmentRequest(DOCTOR_ID, 99L, DATE, TIME, null)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("The selected doctor does not work in this department");
    }

    // ---------- Rule 3: valid date and slot ----------

    @Test
    void pastDateTimeIsRejected() {
        // Today 09:40 is before "now" (10:00)
        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(LocalDate.of(2026, 12, 1), LocalTime.of(9, 40))))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Appointment date and time must be in the future");
        assertThatThrownBy(() -> service.book(PATIENT_ID, forDepartment(LocalDate.of(2026, 11, 30), TIME)))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void timeOutsideScheduleOrOffBoundaryOrOnLeaveIsRejected() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        when(slotService.isWorkingSlot(DOCTOR_ID, DATE, LocalTime.of(9, 10))).thenReturn(false);

        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(DATE, LocalTime.of(9, 10))))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Not a valid time slot for this doctor");
        verify(appointmentRepository, never()).saveAndFlush(any());
    }

    @Test
    void timeWithSecondsIsRejected() {
        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(DATE, LocalTime.of(9, 20, 30))))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Time must be whole minutes, for example 09:20");
    }

    // ---------- Doctor / department must be active ----------

    @Test
    void unavailableDoctorIsNotFound() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(DATE, TIME)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void inactiveOrMissingDepartmentIsRejected() {
        Department closed = new Department("Closed", null, null);
        closed.setActive(false);
        when(departmentRepository.findById(DEPARTMENT_ID)).thenReturn(Optional.of(closed));

        assertThatThrownBy(() -> service.book(PATIENT_ID, forDepartment(DATE, TIME)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Department is not active");

        when(departmentRepository.findById(DEPARTMENT_ID)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.book(PATIENT_ID, forDepartment(DATE, TIME)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    // ---------- Rule 1: doctor double booking ----------

    @Test
    void doctorDoubleBookingIsRejected() {
        givenBookableDoctorWithFreeSlot();
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                DOCTOR_ID, DATE, TIME, CANCELLED)).thenReturn(true);

        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(DATE, TIME)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("This time slot is already booked for the doctor");
        verify(appointmentRepository, never()).saveAndFlush(any());
    }

    // ---------- Rule 2: patient double booking ----------

    @Test
    void patientDoubleBookingWithDoctorIsRejected() {
        givenBookableDoctorWithFreeSlot();
        when(appointmentRepository.existsByPatientIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                PATIENT_ID, DATE, TIME, CANCELLED)).thenReturn(true);

        assertThatThrownBy(() -> service.book(PATIENT_ID, withDoctor(DATE, TIME)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("You already have an appointment at this time");
    }

    @Test
    void patientDoubleBookingForDepartmentIsRejected() {
        when(departmentRepository.findById(DEPARTMENT_ID)).thenReturn(Optional.of(cardiology));
        when(appointmentRepository.existsByPatientIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                PATIENT_ID, DATE, TIME, CANCELLED)).thenReturn(true);

        assertThatThrownBy(() -> service.book(PATIENT_ID, forDepartment(DATE, TIME)))
                .isInstanceOf(ConflictException.class)
                .hasMessage("You already have an appointment at this time");
        verify(historyRepository, never()).save(any());
    }

    @Test
    void patientRowIsLockedBeforeChecking() {
        givenBookableDoctorWithFreeSlot();

        service.book(PATIENT_ID, withDoctor(DATE, TIME));

        verify(userRepository).findByIdForUpdate(PATIENT_ID);
    }
}
