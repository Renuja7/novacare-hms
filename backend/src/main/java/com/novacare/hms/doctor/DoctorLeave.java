package com.novacare.hms.doctor;

import com.novacare.hms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

/**
 * A date on which the doctor is not available (no free slots are shown).
 */
@Entity
@Table(
        name = "doctor_leaves",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_doctor_leaves_doctor_date", columnNames = {"doctor_id", "leave_date"}))
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DoctorLeave extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "leave_date", nullable = false)
    private LocalDate leaveDate;

    private String reason;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public DoctorLeave(Doctor doctor, LocalDate leaveDate, String reason) {
        this.doctor = doctor;
        this.leaveDate = leaveDate;
        this.reason = reason;
    }
}
