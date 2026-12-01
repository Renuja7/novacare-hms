package com.novacare.hms.appointment;

import com.novacare.hms.common.BaseEntity;
import com.novacare.hms.department.Department;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/**
 * An appointment booked by a patient, either with a specific doctor (ASSIGNED)
 * or for a department only (PENDING until an admin assigns a doctor).
 */
@Entity
@Table(
        name = "appointments",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_doctor_slot",
                columnNames = {"doctor_id", "appointment_date", "appointment_time", "active_flag"}))
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Appointment extends BaseEntity {

    private static final byte ACTIVE = 1;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    /** NULL while the appointment is PENDING. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "appointment_time", nullable = false)
    private LocalTime appointmentTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentStatus status;

    /**
     * 1 = active, NULL = cancelled. Used by the {@code uq_doctor_slot} unique index.
     * Always derived from {@link #status}; never set it directly.
     */
    @Setter(AccessLevel.NONE)
    @Column(name = "active_flag")
    private Byte activeFlag;

    /** Doctor's consultation fee copied at booking or assignment time. */
    @Column(precision = 10, scale = 2)
    private BigDecimal fee;

    @Column(length = 500)
    private String reason;

    @Column(name = "cancel_reason")
    private String cancelReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cancelled_by")
    private User cancelledBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_by")
    private User assignedBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Appointment(User patient, Department department, LocalDate appointmentDate,
                       LocalTime appointmentTime, AppointmentStatus status) {
        this.patient = patient;
        this.department = department;
        this.appointmentDate = appointmentDate;
        this.appointmentTime = appointmentTime;
        setStatus(status);
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
        syncActiveFlag();
    }

    @PrePersist
    @PreUpdate
    void syncActiveFlag() {
        this.activeFlag = status == AppointmentStatus.CANCELLED ? null : ACTIVE;
    }
}
