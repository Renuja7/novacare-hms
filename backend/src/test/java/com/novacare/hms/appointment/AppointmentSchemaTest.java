package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.novacare.hms.department.Department;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

/**
 * Checks the V1 schema rules that protect against double booking:
 * the active_flag mapping and the uq_doctor_slot unique index.
 * Runs on the Flyway schema (H2, MySQL mode), not on a Hibernate-generated one.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class AppointmentSchemaTest {

    private static final LocalDate DATE = LocalDate.now().plusDays(7);
    private static final LocalTime TIME = LocalTime.of(9, 0);

    @Autowired
    private TestEntityManager em;

    private User patient;
    private Department department;
    private Doctor doctor;

    @BeforeEach
    void setUp() {
        patient = em.persist(new User("Test Patient", "patient@test.dev", "hash", null, Role.PATIENT));
        User doctorUser = em.persist(new User("Test Doctor", "doctor@test.dev", "hash", null, Role.DOCTOR));
        department = em.persist(new Department("Cardiology", null, "heart-pulse"));
        doctor = em.persist(new Doctor(doctorUser, department, "Cardiologist", new BigDecimal("2500.00")));
    }

    private Appointment newAppointment(AppointmentStatus status) {
        Appointment appointment = new Appointment(patient, department, DATE, TIME, status);
        appointment.setDoctor(doctor);
        return appointment;
    }

    @Test
    void activeFlagFollowsStatus() {
        Appointment appointment = em.persistFlushFind(newAppointment(AppointmentStatus.ASSIGNED));
        assertThat(appointment.getActiveFlag()).isEqualTo((byte) 1);

        appointment.setStatus(AppointmentStatus.CANCELLED);
        em.flush();
        em.clear();

        assertThat(em.find(Appointment.class, appointment.getId()).getActiveFlag()).isNull();
    }

    @Test
    void sameDoctorSlotTwiceIsRejected() {
        em.persistAndFlush(newAppointment(AppointmentStatus.ASSIGNED));

        assertThatThrownBy(() -> em.persistAndFlush(newAppointment(AppointmentStatus.ASSIGNED)))
                .isInstanceOf(ConstraintViolationException.class)
                // GlobalExceptionHandler finds the constraint name in this message to return 409
                .satisfies(ex -> assertThat(ex.getMessage().toLowerCase()).contains("uq_doctor_slot"));
    }

    @Test
    void cancelledAppointmentsDoNotBlockTheSlot() {
        em.persistAndFlush(newAppointment(AppointmentStatus.CANCELLED));
        em.persistAndFlush(newAppointment(AppointmentStatus.CANCELLED));

        Appointment active = em.persistAndFlush(newAppointment(AppointmentStatus.ASSIGNED));

        assertThat(active.getId()).isNotNull();
    }
}
