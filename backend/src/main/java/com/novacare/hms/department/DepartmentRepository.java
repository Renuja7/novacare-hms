package com.novacare.hms.department;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    Page<Department> findByActiveTrue(Pageable pageable);

    boolean existsByNameIgnoreCase(String name);

    Optional<Department> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    /**
     * Admin search. Both filters are optional (null = no filter).
     * Values are bound as parameters, so user input can never change the SQL.
     */
    @Query("""
            select d from Department d
            where (:q is null or lower(d.name) like lower(concat('%', :q, '%')))
              and (:active is null or d.active = :active)
            """)
    Page<Department> search(@Param("q") String q, @Param("active") Boolean active, Pageable pageable);
}
