package com.novacare.hms.doctor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.dto.DoctorResponse;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class DoctorAvailabilityServiceTest {

    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-12-01T04:30:00Z"), ZoneId.of("Asia/Colombo"));
    private static final Long DEPARTMENT_ID = 2L;
    private static final LocalDate DATE = LocalDate.of(2026, 12, 7);
    private static final LocalTime TIME = LocalTime.of(10, 0);

    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private DepartmentRepository departmentRepository;
    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private SlotService slotService;

    private DoctorAvailabilityService service;
    private final Department cardiology = new Department("Cardiology", null, null);

    @BeforeEach
    void setUp() {
        service = new DoctorAvailabilityService(doctorRepository, departmentRepository, appointmentRepository,
                slotService, CLOCK);
        lenient().when(departmentRepository.existsById(DEPARTMENT_ID)).thenReturn(true);
    }

    private Doctor doctor(long id, String name) {
        User user = new User(name, id + "@novacare.dev", "hash", null, Role.DOCTOR);
        Doctor doctor = new Doctor(user, cardiology, "Cardiologist", new BigDecimal("2500.00"));
        ReflectionTestUtils.setField(doctor, "id", id);
        return doctor;
    }

    @Test
    void returnsOnlyDoctorsWhoWorkThenAndAreNotBooked() {
        Doctor notWorking = doctor(1, "Dr. Off");
        Doctor booked = doctor(2, "Dr. Busy");
        Doctor free = doctor(3, "Dr. Free");
        when(doctorRepository.findBookableByDepartment(DEPARTMENT_ID)).thenReturn(List.of(notWorking, booked, free));
        when(slotService.isWorkingSlot(1L, DATE, TIME)).thenReturn(false);
        when(slotService.isWorkingSlot(2L, DATE, TIME)).thenReturn(true);
        when(slotService.isWorkingSlot(3L, DATE, TIME)).thenReturn(true);
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                2L, DATE, TIME, AppointmentStatus.CANCELLED)).thenReturn(true);
        when(appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                3L, DATE, TIME, AppointmentStatus.CANCELLED)).thenReturn(false);

        List<DoctorResponse> available = service.findAvailable(DEPARTMENT_ID, DATE, TIME);

        assertThat(available).extracting(DoctorResponse::fullName).containsExactly("Dr. Free");
    }

    @Test
    void pastTimeIsRejected() {
        assertThatThrownBy(() -> service.findAvailable(DEPARTMENT_ID, LocalDate.of(2026, 12, 1), LocalTime.of(9, 0)))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void unknownDepartmentIsNotFound() {
        when(departmentRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.findAvailable(99L, DATE, TIME))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
