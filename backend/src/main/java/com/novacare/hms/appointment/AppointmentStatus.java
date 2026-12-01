package com.novacare.hms.appointment;

/**
 * Appointment status flow (see docs/PROJECT-SPEC.md, section 4):
 * <pre>
 * PENDING   -> ASSIGNED (admin assigns), CANCELLED
 * ASSIGNED  -> ASSIGNED (admin reassigns), CONFIRMED (doctor), CANCELLED
 * CONFIRMED -> COMPLETED (doctor), CANCELLED
 * COMPLETED, CANCELLED -> final, no further changes
 * </pre>
 * Who may make each change (admin, assigned doctor, patient) is checked in the services.
 */
public enum AppointmentStatus {
    PENDING,
    ASSIGNED,
    CONFIRMED,
    COMPLETED,
    CANCELLED;

    /** COMPLETED and CANCELLED cannot change any more. */
    public boolean isFinal() {
        return this == COMPLETED || this == CANCELLED;
    }

    /** True when the status flow allows moving from this status to {@code next}. */
    public boolean canChangeTo(AppointmentStatus next) {
        return switch (this) {
            case PENDING -> next == ASSIGNED || next == CANCELLED;
            case ASSIGNED -> next == ASSIGNED || next == CONFIRMED || next == CANCELLED;
            case CONFIRMED -> next == COMPLETED || next == CANCELLED;
            case COMPLETED, CANCELLED -> false;
        };
    }
}
