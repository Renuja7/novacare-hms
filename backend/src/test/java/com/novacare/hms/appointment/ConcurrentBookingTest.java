package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;

import com.novacare.hms.appointment.dto.BookAppointmentRequest;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.DoctorSchedule;
import com.novacare.hms.doctor.DoctorScheduleRepository;
import com.novacare.hms.doctor.WeekDay;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

/**
 * Two patients book the same doctor slot at the same moment. Exactly one booking
 * must succeed: either the service check or the uq_doctor_slot unique index stops
 * the other one. Not @Transactional: each booking really commits.
 */
@SpringBootTest
@ActiveProfiles("test")
class ConcurrentBookingTest {

    private static final LocalDate FUTURE = LocalDate.now(ZoneId.of("Asia/Colombo")).plusDays(7);
    private static final LocalTime TIME = LocalTime.of(9, 20);

    @Autowired
    private PatientAppointmentService bookingService;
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
    private AppointmentStatusHistoryRepository historyRepository;

    private final List<User> users = new ArrayList<>();
    private Department department;
    private Doctor doctor;

    @BeforeEach
    void setUp() {
        department = departmentRepository.save(new Department("Race Department", null, null));
        User doctorUser = saveUser(Role.DOCTOR);
        doctor = doctorRepository.save(new Doctor(doctorUser, department, "Cardiologist", new BigDecimal("2500.00")));
        scheduleRepository.save(new DoctorSchedule(doctor, WeekDay.from(FUTURE.getDayOfWeek()),
                LocalTime.of(9, 0), LocalTime.of(12, 0), 20));
    }

    @AfterEach
    void cleanUp() {
        historyRepository.deleteAllInBatch();
        appointmentRepository.deleteAllInBatch();
        scheduleRepository.deleteAllInBatch();
        doctorRepository.delete(doctor);
        userRepository.deleteAll(users);
        departmentRepository.delete(department);
    }

    private User saveUser(Role role) {
        User user = userRepository.save(new User("Race " + role, "race-" + System.nanoTime() + "@test.dev",
                "hash", null, role));
        users.add(user);
        return user;
    }

    @Test
    void onlyOneOfTwoSimultaneousBookingsForTheSameSlotSucceeds() throws Exception {
        List<Long> patientIds = List.of(saveUser(Role.PATIENT).getId(), saveUser(Role.PATIENT).getId());
        BookAppointmentRequest request = new BookAppointmentRequest(doctor.getId(), null, FUTURE, TIME, null);

        CountDownLatch startTogether = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Future<String>> results = new ArrayList<>();
        for (Long patientId : patientIds) {
            results.add(pool.submit(() -> {
                startTogether.await();
                try {
                    bookingService.book(patientId, request);
                    return "OK";
                } catch (ConflictException | DataIntegrityViolationException ex) {
                    return "CONFLICT";
                }
            }));
        }
        startTogether.countDown();
        pool.shutdown();
        assertThat(pool.awaitTermination(30, TimeUnit.SECONDS)).isTrue();

        List<String> outcomes = new ArrayList<>();
        for (Future<String> result : results) {
            outcomes.add(result.get());
        }
        assertThat(outcomes).containsExactlyInAnyOrder("OK", "CONFLICT");
        assertThat(appointmentRepository.findBookedTimes(doctor.getId(), FUTURE)).containsExactly(TIME);
    }
}
