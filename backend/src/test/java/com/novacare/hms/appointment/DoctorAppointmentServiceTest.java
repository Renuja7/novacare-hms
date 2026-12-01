package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorService;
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
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Status rules for doctor actions. "Today" is fixed to 2026-12-01 (Asia/Colombo).
 */
@ExtendWith(MockitoExtension.class)
class DoctorAppointmentServiceTest {

    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-12-01T04:30:00Z"), ZoneId.of("Asia/Colombo"));
    private static final Long DOCTOR_USER_ID = 50L;
    private static final Long DOCTOR_ID = 5L;
    private static final Long APPOINTMENT_ID = 100L;
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 1);

    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private AppointmentStatusHistoryRepository historyRepository;
    @Mock
    private DoctorService doctorService;
    @Mock
    private UserRepository userRepository;

    private DoctorAppointmentService service;
    private User doctorUser;
    private Doctor myself;
    private Appointment appointment;

    @BeforeEach
    void setUp() {
        service = new DoctorAppointmentService(appointmentRepository, historyRepository, doctorService,
                userRepository, CLOCK);
        Department cardiology = new Department("Cardiology", null, null);
        doctorUser = new User("Dr. Kamal Silva", "silva@novacare.dev", "hash", null, Role.DOCTOR);
        myself = doctorWithId(DOCTOR_ID, doctorUser, cardiology);
        User patient = new User("Nimal Perera", "nimal@example.com", "hash", null, Role.PATIENT);
        appointment = new Appointment(patient, cardiology, TODAY, LocalTime.of(9, 0), AppointmentStatus.ASSIGNED);
        appointment.setDoctor(myself);

        lenient().when(doctorService.getDoctorIdForUser(DOCTOR_USER_ID)).thenReturn(DOCTOR_ID);
        lenient().when(appointmentRepository.findWithDetailsById(APPOINTMENT_ID)).thenReturn(Optional.of(appointment));
        lenient().when(userRepository.getReferenceById(DOCTOR_USER_ID)).thenReturn(doctorUser);
    }

    private static Doctor doctorWithId(Long id, User user, Department department) {
        Doctor doctor = new Doctor(user, department, "Cardiologist", new BigDecimal("2500.00"));
        ReflectionTestUtils.setField(doctor, "id", id);
        return doctor;
    }

    private AppointmentStatusHistory savedHistory() {
        ArgumentCaptor<AppointmentStatusHistory> captor = ArgumentCaptor.forClass(AppointmentStatusHistory.class);
        verify(historyRepository).save(captor.capture());
        return captor.getValue();
    }

    // ---------- Confirm ----------

    @Test
    void assignedDoctorConfirmsAndHistoryIsWritten() {
        AppointmentResponse response = service.confirm(DOCTOR_USER_ID, APPOINTMENT_ID);

        assertThat(response.status()).isEqualTo(AppointmentStatus.CONFIRMED);
        AppointmentStatusHistory history = savedHistory();
        assertThat(history.getOldStatus()).isEqualTo(AppointmentStatus.ASSIGNED);
        assertThat(history.getNewStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
        assertThat(history.getChangedBy()).isSameAs(doctorUser);
        assertThat(history.getNote()).isEqualTo("Confirmed by doctor");
    }

    @Test
    void onlyAssignedAppointmentsCanBeConfirmed() {
        for (AppointmentStatus status : new AppointmentStatus[] {
                AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED}) {
            appointment.setStatus(status);
            assertThatThrownBy(() -> service.confirm(DOCTOR_USER_ID, APPOINTMENT_ID))
                    .isInstanceOf(BusinessRuleException.class)
                    .hasMessage("Only ASSIGNED appointments can be confirmed. Current status: " + status);
        }
        verify(historyRepository, never()).save(any());
    }

    // ---------- Complete ----------

    @Test
    void confirmedAppointmentCanBeCompletedOnItsDate() {
        appointment.setStatus(AppointmentStatus.CONFIRMED);

        AppointmentResponse response = service.complete(DOCTOR_USER_ID, APPOINTMENT_ID);

        assertThat(response.status()).isEqualTo(AppointmentStatus.COMPLETED);
        assertThat(appointment.getActiveFlag()).isEqualTo((byte) 1);
        assertThat(savedHistory().getOldStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
    }

    @Test
    void assignedAppointmentCannotSkipConfirmation() {
        assertThatThrownBy(() -> service.complete(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Only CONFIRMED appointments can be completed. Current status: ASSIGNED");
    }

    @Test
    void futureAppointmentCannotBeCompleted() {
        Appointment future = new Appointment(appointment.getPatient(), appointment.getDepartment(),
                TODAY.plusDays(1), LocalTime.of(9, 0), AppointmentStatus.CONFIRMED);
        future.setDoctor(myself);
        when(appointmentRepository.findWithDetailsById(APPOINTMENT_ID)).thenReturn(Optional.of(future));

        assertThatThrownBy(() -> service.complete(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("An appointment cannot be completed before its date");
    }

    @Test
    void completedOrCancelledCannotBeCompletedAgain() {
        appointment.setStatus(AppointmentStatus.COMPLETED);
        assertThatThrownBy(() -> service.complete(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(BusinessRuleException.class);

        appointment.setStatus(AppointmentStatus.CANCELLED);
        assertThatThrownBy(() -> service.complete(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(BusinessRuleException.class);
    }

    // ---------- Only the assigned doctor ----------

    @Test
    void anotherDoctorsAppointmentLooksLikeItDoesNotExist() {
        User otherUser = new User("Dr. Other", "other@novacare.dev", "hash", null, Role.DOCTOR);
        appointment.setDoctor(doctorWithId(99L, otherUser, appointment.getDepartment()));

        assertThatThrownBy(() -> service.confirm(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Appointment not found with id 100");
        assertThatThrownBy(() -> service.getMine(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void pendingAppointmentWithoutDoctorIsNotVisible() {
        appointment.setDoctor(null);
        appointment.setStatus(AppointmentStatus.PENDING);

        assertThatThrownBy(() -> service.confirm(DOCTOR_USER_ID, APPOINTMENT_ID))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
