package com.novacare.hms.doctor;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, Long> {

    List<DoctorSchedule> findByDoctorId(Long doctorId);

    Optional<DoctorSchedule> findByDoctorIdAndDayOfWeek(Long doctorId, WeekDay dayOfWeek);

    /**
     * Bulk delete that runs immediately. A normal deleteAll would be flushed after the
     * new inserts and break the (doctor_id, day_of_week) unique key when replacing a schedule.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from DoctorSchedule s where s.doctor.id = :doctorId")
    void deleteAllByDoctorId(@Param("doctorId") Long doctorId);
}
