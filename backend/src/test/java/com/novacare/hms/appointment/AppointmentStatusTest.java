package com.novacare.hms.appointment;

import static com.novacare.hms.appointment.AppointmentStatus.ASSIGNED;
import static com.novacare.hms.appointment.AppointmentStatus.CANCELLED;
import static com.novacare.hms.appointment.AppointmentStatus.COMPLETED;
import static com.novacare.hms.appointment.AppointmentStatus.CONFIRMED;
import static com.novacare.hms.appointment.AppointmentStatus.PENDING;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

/**
 * The full status flow matrix from docs/PROJECT-SPEC.md, section 4.
 */
class AppointmentStatusTest {

    private static final Map<AppointmentStatus, Set<AppointmentStatus>> ALLOWED = Map.of(
            PENDING, EnumSet.of(ASSIGNED, CANCELLED),
            ASSIGNED, EnumSet.of(ASSIGNED, CONFIRMED, CANCELLED),
            CONFIRMED, EnumSet.of(COMPLETED, CANCELLED),
            COMPLETED, EnumSet.noneOf(AppointmentStatus.class),
            CANCELLED, EnumSet.noneOf(AppointmentStatus.class));

    @Test
    void everyTransitionFollowsTheStatusFlow() {
        for (AppointmentStatus from : AppointmentStatus.values()) {
            for (AppointmentStatus to : AppointmentStatus.values()) {
                assertThat(from.canChangeTo(to))
                        .as("%s -> %s", from, to)
                        .isEqualTo(ALLOWED.get(from).contains(to));
            }
        }
    }

    @Test
    void cannotSkipSteps() {
        assertThat(PENDING.canChangeTo(CONFIRMED)).isFalse();
        assertThat(PENDING.canChangeTo(COMPLETED)).isFalse();
        assertThat(ASSIGNED.canChangeTo(COMPLETED)).isFalse();
    }

    @Test
    void cannotGoBackwards() {
        assertThat(CONFIRMED.canChangeTo(ASSIGNED)).isFalse();
        assertThat(COMPLETED.canChangeTo(CONFIRMED)).isFalse();
        assertThat(CANCELLED.canChangeTo(PENDING)).isFalse();
    }

    @Test
    void onlyCompletedAndCancelledAreFinal() {
        assertThat(EnumSet.allOf(AppointmentStatus.class))
                .filteredOn(AppointmentStatus::isFinal)
                .containsExactlyInAnyOrder(COMPLETED, CANCELLED);
    }
}
