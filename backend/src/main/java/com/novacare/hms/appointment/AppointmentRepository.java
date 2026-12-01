package com.novacare.hms.appointment;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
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

    /** Booking rule 1: does the doctor already have an active appointment at this date and time? */
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
            Long doctorId, LocalDate date, LocalTime time, AppointmentStatus excluded);

    /** Booking rule 2: does the patient already have an active appointment at this date and time? */
    boolean existsByPatientIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
            Long patientId, LocalDate date, LocalTime time, AppointmentStatus excluded);

    /** Number of appointments of a doctor on a date with one of the given statuses. */
    long countByDoctorIdAndAppointmentDateAndStatusIn(Long doctorId, LocalDate date,
                                                     Collection<AppointmentStatus> statuses);

    /** Number of appointments of a doctor from a date onwards with one of the given statuses. */
    long countByDoctorIdAndAppointmentDateGreaterThanEqualAndStatusIn(Long doctorId, LocalDate fromDate,
                                                                    Collection<AppointmentStatus> statuses);

    /** A patient's own appointments, optionally filtered by status. Doctor may be null (PENDING). */
    @EntityGraph(attributePaths = {"patient", "doctor", "doctor.user", "department"})
    @Query("""
            select a from Appointment a
            where a.patient.id = :patientId
              and (:status is null or a.status = :status)
            """)
    Page<Appointment> findForPatient(@Param("patientId") Long patientId,
                                     @Param("status") AppointmentStatus status,
                                     Pageable pageable);
}
