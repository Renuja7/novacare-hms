package com.novacare.hms.doctor;

import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.doctor.dto.ScheduleDayRequest;
import com.novacare.hms.doctor.dto.ScheduleDayResponse;
import com.novacare.hms.doctor.dto.ScheduleRequest;
import java.time.Duration;
import java.time.LocalTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Weekly working hours of a doctor (one row per weekday).
 * Changing the schedule does not change existing appointments.
 */
@Service
@RequiredArgsConstructor
public class DoctorScheduleService {

    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorService doctorService;

    @Transactional(readOnly = true)
    public List<ScheduleDayResponse> getSchedule(Long doctorId) {
        doctorService.ensureExists(doctorId);
        return DoctorMapper.toScheduleResponse(scheduleRepository.findByDoctorId(doctorId));
    }

    /** Replaces the whole weekly schedule. Days not in the request become days off. */
    @Transactional
    public List<ScheduleDayResponse> replaceSchedule(Long doctorId, ScheduleRequest request) {
        doctorService.ensureExists(doctorId);
        validate(request.days());

        scheduleRepository.deleteAllByDoctorId(doctorId);
        Doctor doctor = doctorRepository.getReferenceById(doctorId);
        List<DoctorSchedule> saved = scheduleRepository.saveAll(request.days().stream()
                .map(day -> new DoctorSchedule(doctor, day.dayOfWeek(), day.startTime(), day.endTime(), day.slotMinutes()))
                .toList());
        return DoctorMapper.toScheduleResponse(saved);
    }

    private static void validate(List<ScheduleDayRequest> days) {
        Set<WeekDay> seen = EnumSet.noneOf(WeekDay.class);
        for (ScheduleDayRequest day : days) {
            if (!seen.add(day.dayOfWeek())) {
                throw new BusinessRuleException(day.dayOfWeek() + " appears more than once in the schedule");
            }
            if (!isWholeMinute(day.startTime()) || !isWholeMinute(day.endTime())) {
                throw new BusinessRuleException("Times must be whole minutes, for example 09:00");
            }
            if (!day.endTime().isAfter(day.startTime())) {
                throw new BusinessRuleException("End time must be after start time on " + day.dayOfWeek());
            }
            long minutes = Duration.between(day.startTime(), day.endTime()).toMinutes();
            if (minutes < day.slotMinutes()) {
                throw new BusinessRuleException("Working hours on " + day.dayOfWeek()
                        + " are shorter than one slot of " + day.slotMinutes() + " minutes");
            }
        }
    }

    private static boolean isWholeMinute(LocalTime time) {
        return time.getSecond() == 0 && time.getNano() == 0;
    }
}
