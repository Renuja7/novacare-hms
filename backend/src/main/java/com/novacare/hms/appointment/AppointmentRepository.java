package com.novacare.hms.appointment;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    /** Times already taken by active (not cancelled) appointments of a doctor on a date. */
    @Query("""
            select a.appointmentTime from Appointment a
            where a.doctor.id = :doctorId
              and a.appointmentDate = :date
              and a.status <> :cancelled
            """)
    List<LocalTime> findBookedTimes(@Param("doctorId") Long doctorId,
                                    @Param("date") LocalDate date,
                                    @Param("cancelled") AppointmentStatus cancelled);

    default List<LocalTime> findBookedTimes(Long doctorId, LocalDate date) {
        return findBookedTimes(doctorId, date, AppointmentStatus.CANCELLED);
    }

    /** Number of appointments of a doctor on a date with one of the given statuses. */
    long countByDoctorIdAndAppointmentDateAndStatusIn(Long doctorId, LocalDate date,
                                                     Collection<AppointmentStatus> statuses);

    /** Number of appointments of a doctor from a date onwards with one of the given statuses. */
    long countByDoctorIdAndAppointmentDateGreaterThanEqualAndStatusIn(Long doctorId, LocalDate fromDate,
                                                                    Collection<AppointmentStatus> statuses);
}
