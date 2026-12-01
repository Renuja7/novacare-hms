package com.novacare.hms.appointment;

import com.novacare.hms.appointment.dto.AppointmentResponse;
import com.novacare.hms.appointment.dto.AppointmentResponse.DoctorSummary;
import com.novacare.hms.appointment.dto.AppointmentResponse.PatientSummary;
import com.novacare.hms.department.DepartmentMapper;
import com.novacare.hms.doctor.Doctor;

public final class AppointmentMapper {

    private AppointmentMapper() {
    }

    public static AppointmentResponse toResponse(Appointment appointment) {
        Doctor doctor = appointment.getDoctor();
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getStatus(),
                new PatientSummary(appointment.getPatient().getId(), appointment.getPatient().getFullName()),
                doctor == null ? null
                        : new DoctorSummary(doctor.getId(), doctor.getUser().getFullName(), doctor.getSpecialization()),
                DepartmentMapper.toSummary(appointment.getDepartment()),
                appointment.getFee(),
                appointment.getReason(),
                appointment.getCancelReason(),
                appointment.getCreatedAt());
    }
}
