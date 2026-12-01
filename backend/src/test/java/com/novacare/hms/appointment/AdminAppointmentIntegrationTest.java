package com.novacare.hms.appointment;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
class AdminAppointmentIntegrationTest {

    private static final String URL = "/api/v1/admin/appointments";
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

    private String admin;
    private Department cardiology;
    private Department neurology;
    private Doctor drSilva;
    private Doctor drFernando;
    private Doctor drNeuro;

    @BeforeEach
    void setUp() {
        admin = testAuth.bearerFor(Role.ADMIN);
        cardiology = departmentRepository.save(new Department("Cardiology", null, null));
        neurology = departmentRepository.save(new Department("Neurology", null, null));
        drSilva = createDoctor("Dr. Kamal Silva", cardiology, "2500.00");
        drFernando = createDoctor("Dr. Anne Fernando", cardiology, "3000.00");
        drNeuro = createDoctor("Dr. Brain", neurology, "2000.00");
    }

    private Doctor createDoctor(String name, Department department, String fee) {
        User user = testAuth.createUser(Role.DOCTOR);
        user.setFullName(name);
        Doctor doctor = doctorRepository.save(new Doctor(user, department, "Specialist", new BigDecimal(fee)));
        scheduleRepository.save(new DoctorSchedule(doctor, WeekDay.from(FUTURE.getDayOfWeek()),
                LocalTime.of(9, 0), LocalTime.of(12, 0), 20));
        return doctor;
    }

    /** Books as a new patient and returns the appointment id. */
    private long book(String json) throws Exception {
        String body = mockMvc.perform(post("/api/v1/patient/appointments")
                        .header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.PATIENT))
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private long bookPending(String time) throws Exception {
        return book("{\"departmentId\": %d, \"date\": \"%s\", \"time\": \"%s\"}"
                .formatted(cardiology.getId(), FUTURE, time));
    }

    private long bookDoctor(Doctor doctor, String time) throws Exception {
        return book("{\"doctorId\": %d, \"date\": \"%s\", \"time\": \"%s\"}".formatted(doctor.getId(), FUTURE, time));
    }

    private ResultActions assign(long appointmentId, Doctor doctor) throws Exception {
        return mockMvc.perform(patch(URL + "/" + appointmentId + "/assign").header(HttpHeaders.AUTHORIZATION, admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"doctorId\": %d}".formatted(doctor.getId())));
    }

    private ResultActions slotsOf(Doctor doctor) throws Exception {
        return mockMvc.perform(get("/api/v1/public/doctors/" + doctor.getId() + "/slots").param("date", FUTURE.toString()));
    }

    // ---------- List ----------

    @Test
    void listSupportsFiltersAndIncludesPendingRows() throws Exception {
        bookPending("09:20");
        bookDoctor(drSilva, "10:00");

        mockMvc.perform(get(URL).param("date", FUTURE.toString()).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[*].time", contains("10:00", "09:20")));

        mockMvc.perform(get(URL).param("status", "PENDING").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].doctor").doesNotExist())
                .andExpect(jsonPath("$.content[0].patient.fullName").exists());

        mockMvc.perform(get(URL).param("doctorId", drSilva.getId().toString()).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content[*].doctor.fullName", contains("Dr. Kamal Silva")));

        mockMvc.perform(get(URL).param("departmentId", neurology.getId().toString())
                        .header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content", hasSize(0)));
    }

    // ---------- Available doctors ----------

    @Test
    void availableDoctorsExcludesBusyDoctorsAndOtherDepartments() throws Exception {
        bookDoctor(drSilva, "10:00");

        mockMvc.perform(get("/api/v1/admin/doctors/available").header(HttpHeaders.AUTHORIZATION, admin)
                        .param("departmentId", cardiology.getId().toString())
                        .param("date", FUTURE.toString())
                        .param("time", "10:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].fullName", contains("Dr. Anne Fernando")));

        // 10:10 is not on a slot boundary for anyone
        mockMvc.perform(get("/api/v1/admin/doctors/available").header(HttpHeaders.AUTHORIZATION, admin)
                        .param("departmentId", cardiology.getId().toString())
                        .param("date", FUTURE.toString())
                        .param("time", "10:10"))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    // ---------- Assign / reassign ----------

    @Test
    void assignAndReassignUpdateDoctorFeeSlotsAndHistory() throws Exception {
        long id = bookPending("09:20");

        assign(id, drFernando)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ASSIGNED"))
                .andExpect(jsonPath("$.doctor.fullName").value("Dr. Anne Fernando"))
                .andExpect(jsonPath("$.fee").value(3000.00));
        slotsOf(drFernando).andExpect(jsonPath("$.slots", not(hasItem("09:20"))));

        assign(id, drSilva)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.doctor.fullName").value("Dr. Kamal Silva"))
                .andExpect(jsonPath("$.fee").value(2500.00));
        slotsOf(drFernando).andExpect(jsonPath("$.slots", hasItem("09:20")));
        slotsOf(drSilva).andExpect(jsonPath("$.slots", not(hasItem("09:20"))));

        mockMvc.perform(get(URL + "/" + id + "/history").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].oldStatus").doesNotExist())
                .andExpect(jsonPath("$[0].newStatus").value("PENDING"))
                .andExpect(jsonPath("$[0].changedBy.role").value("PATIENT"))
                .andExpect(jsonPath("$[1].newStatus").value("ASSIGNED"))
                .andExpect(jsonPath("$[1].changedBy.role").value("ADMIN"))
                .andExpect(jsonPath("$[1].note").value("Assigned to Dr. Anne Fernando"))
                .andExpect(jsonPath("$[2].note").value("Reassigned from Dr. Anne Fernando to Dr. Kamal Silva"));
    }

    @Test
    void busyDoctorOrDoctorFromOtherDepartmentCannotBeAssigned() throws Exception {
        bookDoctor(drSilva, "10:00");
        long pending = bookPending("10:00");

        assign(pending, drSilva)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("This time slot is already booked for the doctor"));

        assign(pending, drNeuro)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("The doctor does not work in the appointment's department"));
    }

    // ---------- Cancel ----------

    @Test
    void cancelFreesTheSlotAndCannotBeRepeated() throws Exception {
        long id = bookDoctor(drSilva, "11:00");

        mockMvc.perform(patch(URL + "/" + id + "/cancel").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"reason\": \"Doctor is sick\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"))
                .andExpect(jsonPath("$.cancelReason").value("Doctor is sick"));
        slotsOf(drSilva).andExpect(jsonPath("$.slots", hasItem("11:00")));

        mockMvc.perform(patch(URL + "/" + id + "/cancel").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"reason\": \"Again\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch(URL + "/" + id + "/cancel").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"reason\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.reason").exists());
    }

    // ---------- Errors and security ----------

    @Test
    void unknownAppointmentReturns404() throws Exception {
        mockMvc.perform(get(URL + "/999999/history").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound());
        assign(999999, drSilva).andExpect(status().isNotFound());
    }

    @Test
    void onlyAdminsManageAppointments() throws Exception {
        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.PATIENT)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.DOCTOR)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }
}
