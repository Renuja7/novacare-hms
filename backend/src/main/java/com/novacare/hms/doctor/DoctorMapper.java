package com.novacare.hms.doctor;

import com.novacare.hms.department.DepartmentMapper;
import com.novacare.hms.doctor.dto.DoctorResponse;
import com.novacare.hms.doctor.dto.LeaveResponse;
import com.novacare.hms.doctor.dto.PublicDoctorDetailResponse;
import com.novacare.hms.doctor.dto.PublicDoctorResponse;
import com.novacare.hms.doctor.dto.ScheduleDayResponse;
import com.novacare.hms.user.User;
import java.util.Comparator;
import java.util.List;

public final class DoctorMapper {

    private DoctorMapper() {
    }

    public static DoctorResponse toResponse(Doctor doctor) {
        User user = doctor.getUser();
        return new DoctorResponse(
                doctor.getId(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                DepartmentMapper.toSummary(doctor.getDepartment()),
                doctor.getSpecialization(),
                doctor.getQualifications(),
                doctor.getExperienceYears(),
                doctor.getConsultationFee(),
                doctor.getBio(),
                doctor.getPhotoUrl(),
                doctor.isAvailable(),
                user.isActive());
    }

    public static PublicDoctorResponse toPublicResponse(Doctor doctor) {
        return new PublicDoctorResponse(
                doctor.getId(),
                doctor.getUser().getFullName(),
                DepartmentMapper.toSummary(doctor.getDepartment()),
                doctor.getSpecialization(),
                doctor.getQualifications(),
                doctor.getExperienceYears(),
                doctor.getConsultationFee(),
                doctor.getBio(),
                doctor.getPhotoUrl());
    }

    public static PublicDoctorDetailResponse toPublicDetail(Doctor doctor, List<DoctorSchedule> schedule) {
        return new PublicDoctorDetailResponse(
                doctor.getId(),
                doctor.getUser().getFullName(),
                DepartmentMapper.toSummary(doctor.getDepartment()),
                doctor.getSpecialization(),
                doctor.getQualifications(),
                doctor.getExperienceYears(),
                doctor.getConsultationFee(),
                doctor.getBio(),
                doctor.getPhotoUrl(),
                toScheduleResponse(schedule));
    }

    /** Schedule sorted from Monday to Sunday. */
    public static List<ScheduleDayResponse> toScheduleResponse(List<DoctorSchedule> schedule) {
        return schedule.stream()
                .sorted(Comparator.comparing(DoctorSchedule::getDayOfWeek))
                .map(day -> new ScheduleDayResponse(
                        day.getDayOfWeek(), day.getStartTime(), day.getEndTime(), day.getSlotMinutes()))
                .toList();
    }

    public static LeaveResponse toLeaveResponse(DoctorLeave leave) {
        return new LeaveResponse(leave.getId(), leave.getLeaveDate(), leave.getReason());
    }
}
