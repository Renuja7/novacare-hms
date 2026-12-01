package com.novacare.hms.appointment;

/**
 * Appointment status flow (see docs/PROJECT-SPEC.md, section 4):
 * PENDING to ASSIGNED to CONFIRMED to COMPLETED, and CANCELLED from any non-final state.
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
}
