package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.AssignDoctorRequest;
import com.novacare.hms.appointment.dto.CancelAppointmentRequest;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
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
 * Assign / reassign (booking rule 4) and admin cancel rules.
 * "Now" is fixed to Tuesday 2026-12-01 10:00 (Asia/Colombo).
 */
@ExtendWith(MockitoExtension.class)
class AdminAppointmentServiceTest {

    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-12-01T04:30:00Z"), ZoneId.of("Asia/Colombo"));
    private static final Long APPOINTMENT_ID = 100L;
    private static final Long ADMIN_ID = 1L;
    private static final Long DOCTOR_ID = 5L;
    private static final LocalDate DATE = LocalDate.of(2026, 12, 7);
    private static final LocalTime TIME = LocalTime.of(9, 20);

    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private AppointmentStatusHistoryRepository historyRepository;
    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SlotService slotService;

    private AdminAppointmentService service;
    private User admin;
    private Department cardiology;
    private Doctor drSilva;
    private Doctor drFernando;
    private Appointment pending;

    @BeforeEach
    void setUp() {
        service = new AdminAppointmentService(appointmentRepository, historyRepository, doctorRepository,
                userRepository, slotService, CLOCK);
        admin = new User("Admin", "admin@novacare.dev", "hash", null, Role.ADMIN);
        cardiology = new Department("Cardiology", null, null);
        drSilva = doctor("Dr. Kamal Silva", cardiology, "2500.00");
        drFernando = doctor("Dr. Anne Fernando", cardiology, "3000.00");
        User patient = new User("Nimal Perera", "nimal@example.com", "hash", null, Role.PATIENT);
        pending = new Appointment(patient, cardiology, DATE, TIME, AppointmentStatus.PENDING);

        lenient().when(appointmentRepository.findWithDetailsById(APPOINTMENT_ID)).thenReturn(Optional.of(pending));
        lenient().when(userRepository.getReferenceById(ADMIN_ID)).thenReturn(admin);
        lenient().when(appointmentRepository.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));
    }

    private static Doctor doctor(String name, Department department, String fee) {
        User user = new User(name, name.replace(" ", "") + "@novacare.dev", "hash", null, Role.DOCTOR);
        return new Doctor(user, department, "Cardiologist", new BigDecimal(fee));
    }

    private void givenDoctorCanTakeTheSlot(Doctor doctor) {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        when(slotService.isWorkingSlot(DOCTOR_ID, DATE, TIME)).thenReturn(true);
    }

    private AppointmentResponse assign() {
        return service.assign(APPOINTMENT_ID, ADMIN_ID, new AssignDoctorRequest(DOCTOR_ID));
    }

    // ---------- Assign ----------

    @Test
    void assigningPendingAppointmentSetsDoctorFeeAdminAndHistory() {
        givenDoctorCanTakeTheSlot(drFernando);

        AppointmentResponse response = assign();

        assertThat(response.status()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(response.doctor().fullName()).isEqualTo("Dr. Anne Fernando");
        assertThat(response.fee()).isEqualByComparingTo("3000.00");
        assertThat(pending.getAssignedBy()).isSameAs(admin);
        assertThat(pending.getActiveFlag()).isEqualTo((byte) 1);

        ArgumentCaptor<AppointmentStatusHistory> history = ArgumentCaptor.forClass(AppointmentStatusHistory.class);
        verify(historyRepository).save(history.capture());
        assertThat(history.getValue().getOldStatus()).isEqualTo(AppointmentStatus.PENDING);
        assertThat(history.getValue().getNewStatus()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(history.getValue().getChangedBy()).isSameAs(admin);
        assertThat(history.getValue().getNote()).isEqualTo("Assigned to Dr. Anne Fernando");
    }

    @Test
    void reassigningUpdatesDoctorAndFeeAndWritesNote() {
        pending.setDoctor(drSilva);
        pending.setStatus(AppointmentStatus.ASSIGNED);
        pending.setFee(new BigDecimal("2500.00"));
        givenDoctorCanTakeTheSlot(drFernando);

        AppointmentResponse response = assign();

        assertThat(response.doctor().fullName()).isEqualTo("Dr. Anne Fernando");
        assertThat(response.fee()).isEqualByComparingTo("3000.00");
        ArgumentCaptor<AppointmentStatusHistory> history = ArgumentCaptor.forClass(AppointmentStatusHistory.class);
        verify(historyRepository).save(history.capture());
        assertThat(history.getValue().getOldStatus()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(history.getValue().getNote())
                .isEqualTo("Reassigned from Dr. Kamal Silva to Dr. Anne Fernando");
    }

    @Test
    void doctorFromAnotherDepartmentIsRejected() {
        Doctor neurologist = doctor("Dr. Brain", new Department("Neurology", null, null), "2000.00");
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(neurologist));

        assertThatThrownBy(this::assign)
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("The doctor does not work in the appointment's department");
    }

    @Test
    void unavailableDoctorIsNotFound() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(this::assign).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void doctorMustWorkAtThatTime() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(drFernando));
        when(slotService.isWorkingSlot(DOCTOR_ID, DATE, TIME)).thenReturn(false);

        assertThatThrownBy(this::assign)
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("The doctor does not work at this time (schedule or leave day)");
    }

    @Test
    void busyDoctorIsRejectedWithConflict() {
        givenDoctorCanTakeTheSlot(drFernando);
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                DOCTOR_ID, DATE, TIME, AppointmentStatus.CANCELLED)).thenReturn(true);

        assertThatThrownBy(this::assign)
                .isInstanceOf(ConflictException.class)
                .hasMessage("This time slot is already booked for the doctor");
        verify(appointmentRepository, never()).saveAndFlush(any());
        verify(historyRepository, never()).save(any());
    }

    @Test
    void sameDoctorCannotBeAssignedAgain() {
        pending.setDoctor(drFernando);
        pending.setStatus(AppointmentStatus.ASSIGNED);
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(drFernando));

        assertThatThrownBy(this::assign)
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("The appointment is already assigned to this doctor");
    }

    @Test
    void confirmedCompletedAndCancelledCannotBeAssigned() {
        for (AppointmentStatus status : new AppointmentStatus[] {
                AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED}) {
            pending.setStatus(status);
            assertThatThrownBy(this::assign)
                    .isInstanceOf(BusinessRuleException.class)
                    .hasMessageStartingWith("Only PENDING or ASSIGNED appointments can be assigned");
        }
    }

    @Test
    void pastAppointmentCannotBeAssigned() {
        Appointment past = new Appointment(pending.getPatient(), cardiology,
                LocalDate.of(2026, 12, 1), LocalTime.of(9, 0), AppointmentStatus.PENDING);
        when(appointmentRepository.findWithDetailsById(APPOINTMENT_ID)).thenReturn(Optional.of(past));

        assertThatThrownBy(this::assign)
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("The appointment time has already passed");
    }

    @Test
    void unknownAppointmentIsNotFound() {
        when(appointmentRepository.findWithDetailsById(APPOINTMENT_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(this::assign).isInstanceOf(ResourceNotFoundException.class);
    }

    // ---------- Cancel ----------

    @Test
    void cancelFreesTheSlotAndRecordsWhoAndWhy() {
        pending.setDoctor(drSilva);
        pending.setStatus(AppointmentStatus.CONFIRMED);

        AppointmentResponse response = service.cancel(APPOINTMENT_ID, ADMIN_ID,
                new CancelAppointmentRequest("  Doctor is sick  "));

        assertThat(response.status()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(response.cancelReason()).isEqualTo("Doctor is sick");
        assertThat(pending.getActiveFlag()).isNull();
        assertThat(pending.getCancelledBy()).isSameAs(admin);

        ArgumentCaptor<AppointmentStatusHistory> history = ArgumentCaptor.forClass(AppointmentStatusHistory.class);
        verify(historyRepository).save(history.capture());
        assertThat(history.getValue().getOldStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
        assertThat(history.getValue().getNewStatus()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(history.getValue().getNote()).isEqualTo("Cancelled by admin: Doctor is sick");
    }

    @Test
    void finalAppointmentsCannotBeCancelled() {
        pending.setStatus(AppointmentStatus.COMPLETED);
        assertThatThrownBy(() -> service.cancel(APPOINTMENT_ID, ADMIN_ID, new CancelAppointmentRequest("x")))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Appointment is already COMPLETED and cannot be cancelled");

        pending.setStatus(AppointmentStatus.CANCELLED);
        assertThatThrownBy(() -> service.cancel(APPOINTMENT_ID, ADMIN_ID, new CancelAppointmentRequest("x")))
                .isInstanceOf(BusinessRuleException.class);
        verify(historyRepository, never()).save(any());
    }

    @Test
    void historyOfUnknownAppointmentIsNotFound() {
        when(appointmentRepository.existsById(APPOINTMENT_ID)).thenReturn(false);

        assertThatThrownBy(() -> service.history(APPOINTMENT_ID)).isInstanceOf(ResourceNotFoundException.class);
    }
}
