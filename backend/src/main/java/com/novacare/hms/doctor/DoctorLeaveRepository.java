package com.novacare.hms.doctor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorLeaveRepository extends JpaRepository<DoctorLeave, Long> {

    List<DoctorLeave> findByDoctorIdAndLeaveDateGreaterThanEqualOrderByLeaveDate(Long doctorId, LocalDate fromDate);

    boolean existsByDoctorIdAndLeaveDate(Long doctorId, LocalDate leaveDate);

    Optional<DoctorLeave> findByIdAndDoctorId(Long id, Long doctorId);
}
