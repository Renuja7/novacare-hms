package com.novacare.hms.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.DoctorSchedule;
import com.novacare.hms.doctor.DoctorScheduleRepository;
import com.novacare.hms.doctor.WeekDay;
import com.novacare.hms.support.TestAuth;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@Import(TestAuth.class)
class BookingIntegrationTest {

    private static final String URL = "/api/v1/patient/appointments";
    private static final LocalDate FUTURE = LocalDate.now(ZoneId.of("Asia/Colombo")).plusDays(7);

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private TestAuth testAuth;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private DoctorScheduleRepository scheduleRepository;
    @Autowired
    private AppointmentStatusHistoryRepository historyRepository;

    private Department cardiology;
    private Doctor drSilva;
    private Doctor drFernando;
    private String patient;

    @BeforeEach
    void setUp() {
        cardiology = departmentRepository.save(new Department("Cardiology", null, "heart-pulse"));
        drSilva = createDoctor("Dr. Kamal Silva", "2500.00");
        drFernando = createDoctor("Dr. Anne Fernando", "3000.00");
        patient = testAuth.bearerFor(Role.PATIENT);
    }

    private Doctor createDoctor(String name, String fee) {
        User user = testAuth.createUser(Role.DOCTOR);
        user.setFullName(name);
        Doctor doctor = doctorRepository.save(new Doctor(user, cardiology, "Cardiologist", new BigDecimal(fee)));
        scheduleRepository.save(new DoctorSchedule(doctor, WeekDay.from(FUTURE.getDayOfWeek()),
                LocalTime.of(9, 0), LocalTime.of(12, 0), 20));
        return doctor;
    }

    private ResultActions book(String token, String json) throws Exception {
        return mockMvc.perform(post(URL).header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static String withDoctor(Doctor doctor, String time) {
        return """
                {"doctorId": %d, "date": "%s", "time": "%s", "reason": "Chest pain"}
                """.formatted(doctor.getId(), FUTURE, time);
    }

    private String forDepartment(String time) {
        return """
                {"departmentId": %d, "date": "%s", "time": "%s"}
                """.formatted(cardiology.getId(), FUTURE, time);
    }

    @Test
    void patientBooksDoctorAndSlotDisappears() throws Exception {
        String body = book(patient, withDoctor(drSilva, "09:20"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ASSIGNED"))
                .andExpect(jsonPath("$.date").value(FUTURE.toString()))
                .andExpect(jsonPath("$.time").value("09:20"))
                .andExpect(jsonPath("$.fee").value(2500.00))
                .andExpect(jsonPath("$.doctor.fullName").value("Dr. Kamal Silva"))
                .andExpect(jsonPath("$.department.name").value("Cardiology"))
                .andReturn().getResponse().getContentAsString();

        long id = ((Number) JsonPath.read(body, "$.id")).longValue();
        assertThat(historyRepository.findByAppointmentIdOrderByChangedAtAscIdAsc(id))
                .singleElement()
                .satisfies(row -> {
                    assertThat(row.getOldStatus()).isNull();
                    assertThat(row.getNewStatus()).isEqualTo(AppointmentStatus.ASSIGNED);
                });

        mockMvc.perform(get("/api/v1/public/doctors/" + drSilva.getId() + "/slots").param("date", FUTURE.toString()))
                .andExpect(jsonPath("$.slots", not(hasItem("09:20"))))
                .andExpect(jsonPath("$.slots", hasItem("09:40")));
    }

    @Test
    void secondPatientCannotTakeTheSameDoctorSlot() throws Exception {
        book(patient, withDoctor(drSilva, "10:00")).andExpect(status().isCreated());

        book(testAuth.bearerFor(Role.PATIENT), withDoctor(drSilva, "10:00"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("This time slot is already booked for the doctor"));
    }

    @Test
    void patientCannotBeInTwoPlacesAtOnce() throws Exception {
        book(patient, withDoctor(drSilva, "10:00")).andExpect(status().isCreated());

        book(patient, withDoctor(drFernando, "10:00"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("You already have an appointment at this time"));

        book(patient, forDepartment("10:00"))
                .andExpect(status().isConflict());
    }

    @Test
    void departmentOnlyBookingIsPending() throws Exception {
        book(patient, forDepartment("11:00"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.doctor").doesNotExist())
                .andExpect(jsonPath("$.fee").doesNotExist())
                .andExpect(jsonPath("$.department.name").value("Cardiology"));
    }

    @Test
    void invalidSlotAndPastDateAreRejected() throws Exception {
        book(patient, withDoctor(drSilva, "09:10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Not a valid time slot for this doctor"));

        book(patient, withDoctor(drSilva, "13:00"))
                .andExpect(status().isBadRequest());

        book(patient, """
                {"doctorId": %d, "date": "2020-01-06", "time": "09:00"}
                """.formatted(drSilva.getId()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Appointment date and time must be in the future"));
    }

    @Test
    void missingFieldsReturnFieldErrors() throws Exception {
        book(patient, "{\"doctorId\": %d}".formatted(drSilva.getId()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.date").exists())
                .andExpect(jsonPath("$.fieldErrors.time").exists());
    }

    @Test
    void myAppointmentsShowsOnlyOwnAppointmentsNewestFirst() throws Exception {
        book(patient, withDoctor(drSilva, "09:00")).andExpect(status().isCreated());
        book(patient, forDepartment("11:20")).andExpect(status().isCreated());
        book(testAuth.bearerFor(Role.PATIENT), withDoctor(drFernando, "09:40")).andExpect(status().isCreated());

        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, patient))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[*].time", contains("11:20", "09:00")));

        mockMvc.perform(get(URL).param("status", "PENDING").header(HttpHeaders.AUTHORIZATION, patient))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].status").value("PENDING"));

        mockMvc.perform(get(URL).param("status", "WRONG").header(HttpHeaders.AUTHORIZATION, patient))
                .andExpect(status().isBadRequest());
    }

    @Test
    void onlyPatientsCanBook() throws Exception {
        book(testAuth.bearerFor(Role.DOCTOR), withDoctor(drSilva, "09:00")).andExpect(status().isForbidden());
        book(testAuth.bearerFor(Role.ADMIN), withDoctor(drSilva, "09:00")).andExpect(status().isForbidden());
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(withDoctor(drSilva, "09:00")))
                .andExpect(status().isUnauthorized());
    }
}
