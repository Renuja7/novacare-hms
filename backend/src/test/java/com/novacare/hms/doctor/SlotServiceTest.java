package com.novacare.hms.doctor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.doctor.dto.SlotsResponse;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * Unit tests for the free-slot rules. "Now" is fixed to Tuesday 2026-12-01 10:00 (Asia/Colombo).
 */
@ExtendWith(MockitoExtension.class)
class SlotServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-12-01T04:30:00Z"), ZoneId.of("Asia/Colombo"));
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 1);       // Tuesday
    private static final LocalDate NEXT_MONDAY = LocalDate.of(2026, 12, 7); // Monday

    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private DoctorScheduleRepository scheduleRepository;
    @Mock
    private DoctorLeaveRepository leaveRepository;
    @Mock
    private AppointmentRepository appointmentRepository;

    private SlotService slotService;
    private Doctor doctor;

    @BeforeEach
    void setUp() {
        slotService = new SlotService(doctorRepository, scheduleRepository, leaveRepository, appointmentRepository, CLOCK);
        User user = new User("Dr. Silva", "silva@novacare.dev", "hash", null, Role.DOCTOR);
        doctor = new Doctor(user, new Department("Cardiology", null, null), "Cardiologist", new BigDecimal("2500.00"));
    }

    private void givenSchedule(WeekDay day, String start, String end, int slotMinutes) {
        when(scheduleRepository.findByDoctorIdAndDayOfWeek(DOCTOR_ID, day)).thenReturn(Optional.of(
                new DoctorSchedule(doctor, day, LocalTime.parse(start), LocalTime.parse(end), slotMinutes)));
    }

    private static List<LocalTime> times(String... values) {
        return java.util.Arrays.stream(values).map(LocalTime::parse).toList();
    }

    @Test
    void slotsStartAtScheduleStartAndFollowSlotLength() {
        givenSchedule(WeekDay.MON, "09:00", "12:00", 20);

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEqualTo(times(
                "09:00", "09:20", "09:40", "10:00", "10:20", "10:40", "11:00", "11:20", "11:40"));
    }

    @Test
    void lastSlotMustEndBeforeScheduleEnd() {
        // 10:30 + 30 min = 11:00 is after 10:50, so 10:30 is not offered
        givenSchedule(WeekDay.MON, "09:00", "10:50", 30);

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEqualTo(times("09:00", "09:30", "10:00"));
    }

    @Test
    void bookedTimesAreNotOffered() {
        givenSchedule(WeekDay.MON, "09:00", "10:00", 20);
        when(appointmentRepository.findBookedTimes(DOCTOR_ID, NEXT_MONDAY)).thenReturn(times("09:20"));

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEqualTo(times("09:00", "09:40"));
    }

    @Test
    void leaveDayHasNoSlots() {
        when(leaveRepository.existsByDoctorIdAndLeaveDate(DOCTOR_ID, NEXT_MONDAY)).thenReturn(true);

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEmpty();
        verify(scheduleRepository, never()).findByDoctorIdAndDayOfWeek(any(), any());
    }

    @Test
    void dayWithoutScheduleHasNoSlots() {
        when(scheduleRepository.findByDoctorIdAndDayOfWeek(DOCTOR_ID, WeekDay.MON)).thenReturn(Optional.empty());

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEmpty();
    }

    @Test
    void todayOnlyOffersTimesAfterNow() {
        // Now is 10:00, so 09:00 to 10:00 are gone (10:00 itself is not in the future)
        givenSchedule(WeekDay.TUE, "09:00", "12:00", 20);

        assertThat(slotService.findFreeSlots(DOCTOR_ID, TODAY))
                .isEqualTo(times("10:20", "10:40", "11:00", "11:20", "11:40"));
    }

    @Test
    void pastDateIsRejected() {
        assertThatThrownBy(() -> slotService.findFreeSlots(DOCTOR_ID, TODAY.minusDays(1)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Date must be today or in the future");
    }

    @Test
    void lateScheduleNeverWrapsPastMidnight() {
        givenSchedule(WeekDay.MON, "22:00", "23:59", 60);

        assertThat(slotService.findFreeSlots(DOCTOR_ID, NEXT_MONDAY)).isEqualTo(times("22:00"));
    }

    @Test
    void publicResponseFormatsTimesAsHourMinute() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        givenSchedule(WeekDay.MON, "09:00", "10:00", 30);

        SlotsResponse response = slotService.getFreeSlots(DOCTOR_ID, NEXT_MONDAY);

        assertThat(response.doctorId()).isEqualTo(DOCTOR_ID);
        assertThat(response.date()).isEqualTo(NEXT_MONDAY);
        assertThat(response.slots()).containsExactly("09:00", "09:30");
    }

    @Test
    void unknownOrInactiveDoctorReturnsNotFound() {
        when(doctorRepository.findBookableById(DOCTOR_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> slotService.getFreeSlots(DOCTOR_ID, NEXT_MONDAY))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
