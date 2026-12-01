package com.novacare.hms.user;

import com.novacare.hms.user.dto.PatientSummaryResponse;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    /**
     * Loads the user with a row lock (SELECT ... FOR UPDATE) until the transaction ends.
     * Used when booking so two parallel requests of the same patient run one after another.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.id = :id")
    Optional<User> findByIdForUpdate(@Param("id") Long id);

    boolean existsByEmailIgnoreCase(String email);

    /**
     * Admin patient list with the number of appointments of each patient, in one query.
     * The search text is a bound parameter (no SQL injection).
     */
    @Query(value = """
            select new com.novacare.hms.user.dto.PatientSummaryResponse(
                u.id, u.fullName, u.email, u.phone, u.active, u.createdAt,
                (select count(a) from Appointment a where a.patient = u))
            from User u
            where u.role = com.novacare.hms.user.Role.PATIENT
              and (:q is null
                   or lower(u.fullName) like lower(concat('%', :q, '%'))
                   or lower(u.email) like lower(concat('%', :q, '%'))
                   or u.phone like concat('%', :q, '%'))
            """,
            countQuery = """
            select count(u) from User u
            where u.role = com.novacare.hms.user.Role.PATIENT
              and (:q is null
                   or lower(u.fullName) like lower(concat('%', :q, '%'))
                   or lower(u.email) like lower(concat('%', :q, '%'))
                   or u.phone like concat('%', :q, '%'))
            """)
    Page<PatientSummaryResponse> searchPatients(@Param("q") String q, Pageable pageable);
}
