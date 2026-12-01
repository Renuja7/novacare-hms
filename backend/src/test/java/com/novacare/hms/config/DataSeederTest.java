package com.novacare.hms.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.contact.ContactMessageRepository;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.DoctorScheduleRepository;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

/**
 * Starts the app with the demo profile (H2 + seeder) and checks the demo data.
 */
@SpringBootTest
@ActiveProfiles("demo")
class DataSeederTest {

    @Autowired
    private DataSeeder seeder;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private DoctorScheduleRepository scheduleRepository;
    @Autowired
    private AppointmentRepository appointmentRepository;
    @Autowired
    private ContactMessageRepository contactMessageRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private Clock clock;

    @Test
    void demoAccountsCanLogInWithThePublicPasswords() {
        assertAccount(DataSeeder.ADMIN_EMAIL, "Admin@123", Role.ADMIN);
        assertAccount(DataSeeder.DOCTOR_EMAIL, "Doctor@123", Role.DOCTOR);
        assertAccount(DataSeeder.PATIENT_EMAIL, "Patient@123", Role.PATIENT);
    }

    private void assertAccount(String email, String password, Role role) {
        User user = userRepository.findByEmailIgnoreCase(email).orElseThrow();
        assertThat(user.getRole()).isEqualTo(role);
        assertThat(passwordEncoder.matches(password, user.getPasswordHash())).isTrue();
    }

    @Test
    void seedMatchesTheFrontendDemoData() {
        assertThat(departmentRepository.count()).isEqualTo(6);
        assertThat(doctorRepository.count()).isEqualTo(9);
        assertThat(appointmentRepository.count()).isEqualTo(7);
        assertThat(contactMessageRepository.count()).isEqualTo(2);
        Long kamalId = doctorRepository.findByUserId(
                userRepository.findByEmailIgnoreCase(DataSeeder.DOCTOR_EMAIL).orElseThrow().getId()).orElseThrow().getId();
        assertThat(scheduleRepository.findByDoctorId(kamalId)).hasSize(7);
        assertThat(appointmentRepository.findBookedTimes(kamalId, LocalDate.now(clock))).hasSize(2);
    }

    @Test
    void runningAgainCreatesNoDuplicates() throws Exception {
        long users = userRepository.count();
        long appointments = appointmentRepository.count();

        seeder.run(new DefaultApplicationArguments());

        assertThat(userRepository.count()).isEqualTo(users);
        assertThat(appointmentRepository.count()).isEqualTo(appointments);
        assertThat(departmentRepository.count()).isEqualTo(6);
    }
}
