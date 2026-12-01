package com.novacare.hms.doctor;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.doctor.dto.SlotsResponse;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Calculates the free appointment slots of a doctor on a date.
 * <p>
 * A slot is free when it is:
 * <ol>
 *   <li>inside the doctor's schedule for that weekday, on a slot boundary
 *       (start time + n x slot minutes) and fully before the end time,</li>
 *   <li>not on a leave day,</li>
 *   <li>not taken by an active (not cancelled) appointment,</li>
 *   <li>in the future (for today, times that have passed are removed).</li>
 * </ol>
 */
@Service
@RequiredArgsConstructor
public class SlotService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorLeaveRepository leaveRepository;
    private final AppointmentRepository appointmentRepository;
    private final Clock clock;

    /** Public endpoint: free slots of a bookable doctor. */
    @Transactional(readOnly = true)
    public SlotsResponse getFreeSlots(Long doctorId, LocalDate date) {
        doctorRepository.findBookableById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", doctorId));
        List<String> slots = findFreeSlots(doctorId, date).stream().map(HH_MM::format).toList();
        return new SlotsResponse(doctorId, date, slots);
    }

    /** Also used by booking to check that a requested time is a valid free slot. */
    @Transactional(readOnly = true)
    public List<LocalTime> findFreeSlots(Long doctorId, LocalDate date) {
        LocalDateTime now = LocalDateTime.now(clock);
        if (date.isBefore(now.toLocalDate())) {
            throw new BusinessRuleException("Date must be today or in the future");
        }
        if (leaveRepository.existsByDoctorIdAndLeaveDate(doctorId, date)) {
            return List.of();
        }
        Optional<DoctorSchedule> schedule =
                scheduleRepository.findByDoctorIdAndDayOfWeek(doctorId, WeekDay.from(date.getDayOfWeek()));
        if (schedule.isEmpty()) {
            return List.of();
        }

        Set<LocalTime> booked = new HashSet<>(appointmentRepository.findBookedTimes(doctorId, date));
        boolean isToday = date.equals(now.toLocalDate());

        List<LocalTime> free = new ArrayList<>();
        for (LocalTime slot : allSlots(schedule.get())) {
            if (booked.contains(slot)) {
                continue;
            }
            if (isToday && !slot.isAfter(now.toLocalTime())) {
                continue;
            }
            free.add(slot);
        }
        return free;
    }

    /**
     * True when the time is a real working slot of the doctor on that date:
     * inside the weekday schedule, on a slot boundary, and not on a leave day.
     * Does not look at bookings (booked slots are a separate 409 check).
     */
    @Transactional(readOnly = true)
    public boolean isWorkingSlot(Long doctorId, LocalDate date, LocalTime time) {
        if (leaveRepository.existsByDoctorIdAndLeaveDate(doctorId, date)) {
            return false;
        }
        return scheduleRepository.findByDoctorIdAndDayOfWeek(doctorId, WeekDay.from(date.getDayOfWeek()))
                .map(schedule -> allSlots(schedule).contains(time))
                .orElse(false);
    }

    /**
     * Every slot start time of a schedule day. Works in seconds of the day so a
     * late schedule can never wrap around midnight.
     */
    static List<LocalTime> allSlots(DoctorSchedule schedule) {
        int start = schedule.getStartTime().toSecondOfDay();
        int end = schedule.getEndTime().toSecondOfDay();
        int step = schedule.getSlotMinutes() * 60;

        List<LocalTime> slots = new ArrayList<>();
        for (int second = start; second + step <= end; second += step) {
            slots.add(LocalTime.ofSecondOfDay(second));
        }
        return slots;
    }
}
