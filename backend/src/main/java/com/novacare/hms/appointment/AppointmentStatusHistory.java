package com.novacare.hms.appointment;

import com.novacare.hms.common.BaseEntity;
import com.novacare.hms.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

/**
 * Audit row written on every appointment status change. Rows are never updated.
 */
@Entity
@Table(name = "appointment_status_history")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AppointmentStatusHistory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "appointment_id", nullable = false, updatable = false)
    private Appointment appointment;

    /** NULL for the first entry, when the appointment is created. */
    @Enumerated(EnumType.STRING)
    @Column(name = "old_status", updatable = false)
    private AppointmentStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, updatable = false)
    private AppointmentStatus newStatus;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "changed_by", nullable = false, updatable = false)
    private User changedBy;

    @Column(updatable = false)
    private String note;

    @CreationTimestamp
    @Column(name = "changed_at", nullable = false, updatable = false)
    private LocalDateTime changedAt;

    public AppointmentStatusHistory(Appointment appointment, AppointmentStatus oldStatus,
                                    AppointmentStatus newStatus, User changedBy, String note) {
        this.appointment = appointment;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.changedBy = changedBy;
        this.note = note;
    }
}
