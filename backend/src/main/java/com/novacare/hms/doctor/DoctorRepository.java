package com.novacare.hms.doctor;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Doctor queries. {@code @EntityGraph} loads the user and department in the same
 * query, so listing doctors does not run one extra query per doctor (N+1 problem).
 * All filters are bound parameters (no SQL injection).
 */
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    /** A doctor is bookable when the doctor, the user account and the department are all active. */
    String BOOKABLE = "d.available = true and d.user.active = true and d.department.active = true";

    @EntityGraph(attributePaths = {"user", "department"})
    @Query("select d from Doctor d where " + BOOKABLE + """
             and (:departmentId is null or d.department.id = :departmentId)
             and (:q is null
                  or lower(d.user.fullName) like lower(concat('%', :q, '%'))
                  or lower(d.specialization) like lower(concat('%', :q, '%')))
            """)
    Page<Doctor> searchBookable(@Param("departmentId") Long departmentId,
                                @Param("q") String q,
                                Pageable pageable);

    @EntityGraph(attributePaths = {"user", "department"})
    @Query("select d from Doctor d where d.department.id = :departmentId and " + BOOKABLE
            + " order by d.user.fullName")
    List<Doctor> findBookableByDepartment(@Param("departmentId") Long departmentId);

    @EntityGraph(attributePaths = {"user", "department"})
    @Query("select d from Doctor d where d.id = :id and " + BOOKABLE)
    Optional<Doctor> findBookableById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"user", "department"})
    @Query("""
            select d from Doctor d
            where (:departmentId is null or d.department.id = :departmentId)
              and (:available is null or d.available = :available)
              and (:q is null
                   or lower(d.user.fullName) like lower(concat('%', :q, '%'))
                   or lower(d.user.email) like lower(concat('%', :q, '%'))
                   or lower(d.specialization) like lower(concat('%', :q, '%')))
            """)
    Page<Doctor> searchAll(@Param("q") String q,
                           @Param("departmentId") Long departmentId,
                           @Param("available") Boolean available,
                           Pageable pageable);

    @EntityGraph(attributePaths = {"user", "department"})
    Optional<Doctor> findWithUserAndDepartmentById(Long id);

    Optional<Doctor> findByUserId(Long userId);
}
