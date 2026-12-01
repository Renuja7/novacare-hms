package com.novacare.hms.doctor;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.novacare.hms.appointment.Appointment;
import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.support.TestAuth;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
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
class DoctorIntegrationTest {

    private static final String ADMIN_URL = "/api/v1/admin/doctors";
    private static final String PUBLIC_URL = "/api/v1/public/doctors";
    private static final String DOCTOR_PASSWORD = "Doctor@123";
    private static final LocalDate FUTURE = LocalDate.now(ZoneId.of("Asia/Colombo")).plusDays(7);
    private static final WeekDay FUTURE_DAY = WeekDay.from(FUTURE.getDayOfWeek());

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private TestAuth testAuth;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private AppointmentRepository appointmentRepository;

    private String admin;
    private Department cardiology;

    @BeforeEach
    void setUp() {
        admin = testAuth.bearerFor(Role.ADMIN);
        cardiology = departmentRepository.save(new Department("Cardiology", null, "heart-pulse"));
    }

    // ---------- Helpers ----------

    private static String doctorJson(String fullName, String email, long departmentId) {
        return """
                {"fullName": "%s", "email": "%s", "password": "%s", "phone": "0771234567",
                 "departmentId": %d, "specialization": "Cardiologist", "qualifications": "MBBS, MD",
                 "experienceYears": 12, "consultationFee": 2500.00, "bio": "Heart specialist",
                 "photoUrl": "https://example.com/silva.jpg"}
                """.formatted(fullName, email, DOCTOR_PASSWORD, departmentId);
    }

    private long createDoctor(String fullName, String email, Department department) throws Exception {
        String body = mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorJson(fullName, email, department.getId())))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    private String loginAsDoctor(String email) throws Exception {
        String body = mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, DOCTOR_PASSWORD)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.read(body, "$.accessToken");
    }

    private ResultActions putSchedule(long doctorId, String daysJson) throws Exception {
        return mockMvc.perform(put(ADMIN_URL + "/" + doctorId + "/schedule").header(HttpHeaders.AUTHORIZATION, admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"days\": [" + daysJson + "]}"));
    }

    private static String day(WeekDay day, String start, String end, int slot) {
        return "{\"dayOfWeek\": \"%s\", \"startTime\": \"%s\", \"endTime\": \"%s\", \"slotMinutes\": %d}"
                .formatted(day, start, end, slot);
    }

    private ResultActions addLeave(long doctorId, LocalDate date) throws Exception {
        return mockMvc.perform(post(ADMIN_URL + "/" + doctorId + "/leaves").header(HttpHeaders.AUTHORIZATION, admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"leaveDate\": \"%s\", \"reason\": \"Conference\"}".formatted(date)));
    }

    private void bookAppointment(long doctorId, LocalDate date, String time, AppointmentStatus status) {
        User patient = userRepository.save(
                new User("Patient", "patient-" + System.nanoTime() + "@test.dev", "hash", null, Role.PATIENT));
        Appointment appointment = new Appointment(patient, cardiology, date, LocalTime.parse(time), status);
        appointment.setDoctor(doctorRepository.findById(doctorId).orElseThrow());
        appointmentRepository.saveAndFlush(appointment);
    }

    // ---------- Create / update ----------

    @Test
    void adminCreatesDoctorWhoCanLogIn() throws Exception {
        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorJson("Dr. Kamal Silva", "Silva@NovaCare.dev", cardiology.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName").value("Dr. Kamal Silva"))
                .andExpect(jsonPath("$.email").value("silva@novacare.dev"))
                .andExpect(jsonPath("$.department.name").value("Cardiology"))
                .andExpect(jsonPath("$.consultationFee").value(2500.00))
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"silva@novacare.dev\", \"password\": \"Doctor@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("DOCTOR"));
    }

    @Test
    void duplicateEmailReturns409() throws Exception {
        createDoctor("Dr. A", "same@novacare.dev", cardiology);

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorJson("Dr. B", "SAME@novacare.dev", cardiology.getId())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email is already registered"));
    }

    @Test
    void departmentMustExistAndBeActive() throws Exception {
        Department closed = departmentRepository.save(new Department("Closed", null, null));
        closed.setActive(false);

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorJson("Dr. C", "c@novacare.dev", closed.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Department is not active"));

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorJson("Dr. D", "d@novacare.dev", 999999)))
                .andExpect(status().isNotFound());
    }

    @Test
    void invalidFeeAndUnsafePhotoUrlAreRejected() throws Exception {
        String json = doctorJson("Dr. E", "e@novacare.dev", cardiology.getId())
                .replace("2500.00", "-1")
                .replace("https://example.com/silva.jpg", "javascript:alert(1)");

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.consultationFee").exists())
                .andExpect(jsonPath("$.fieldErrors.photoUrl").value("must be an http or https URL"));
    }

    @Test
    void adminUpdatesDoctor() throws Exception {
        long id = createDoctor("Dr. F", "f@novacare.dev", cardiology);
        Department neurology = departmentRepository.save(new Department("Neurology", null, null));

        mockMvc.perform(put(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName": "Dr. F Perera", "phone": "0710000000", "departmentId": %d,
                                 "specialization": "Neurologist", "experienceYears": 5, "consultationFee": 3000}
                                """.formatted(neurology.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Dr. F Perera"))
                .andExpect(jsonPath("$.department.name").value("Neurology"))
                .andExpect(jsonPath("$.specialization").value("Neurologist"))
                .andExpect(jsonPath("$.consultationFee").value(3000))
                .andExpect(jsonPath("$.email").value("f@novacare.dev"));
    }

    // ---------- Public directory ----------

    @Test
    void publicListShowsOnlyBookableDoctorsWithoutContactDetails() throws Exception {
        createDoctor("Dr. Active", "active@novacare.dev", cardiology);
        long inactive = createDoctor("Dr. Inactive", "inactive@novacare.dev", cardiology);
        mockMvc.perform(delete(ADMIN_URL + "/" + inactive).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get(PUBLIC_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].fullName", contains("Dr. Active")))
                .andExpect(jsonPath("$.content[0].email").doesNotExist())
                .andExpect(jsonPath("$.content[0].phone").doesNotExist())
                .andExpect(jsonPath("$.content[0].department.name").value("Cardiology"));
    }

    @Test
    void publicListFiltersByDepartmentAndText() throws Exception {
        Department neurology = departmentRepository.save(new Department("Neurology", null, null));
        createDoctor("Dr. Heart", "heart@novacare.dev", cardiology);
        createDoctor("Dr. Brain", "brain@novacare.dev", neurology);

        mockMvc.perform(get(PUBLIC_URL).param("departmentId", neurology.getId().toString()))
                .andExpect(jsonPath("$.content[*].fullName", contains("Dr. Brain")));

        mockMvc.perform(get(PUBLIC_URL).param("q", "heart"))
                .andExpect(jsonPath("$.content[*].fullName", contains("Dr. Heart")));

        mockMvc.perform(get(PUBLIC_URL).param("q", "cardio"))
                .andExpect(jsonPath("$.content[*].fullName", hasItem("Dr. Heart")));
    }

    @Test
    void doctorsOfInactiveDepartmentAreHidden() throws Exception {
        long id = createDoctor("Dr. G", "g@novacare.dev", cardiology);
        cardiology.setActive(false);
        departmentRepository.flush();

        mockMvc.perform(get(PUBLIC_URL)).andExpect(jsonPath("$.content", hasSize(0)));
        mockMvc.perform(get(PUBLIC_URL + "/" + id)).andExpect(status().isNotFound());
    }

    // ---------- Soft delete ----------

    @Test
    void deactivatedDoctorDisappearsAndCannotLogInUntilActivated() throws Exception {
        long id = createDoctor("Dr. H", "h@novacare.dev", cardiology);

        mockMvc.perform(delete(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get(PUBLIC_URL + "/" + id)).andExpect(status().isNotFound());
        mockMvc.perform(get(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.active").value(false));
        mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\": \"h@novacare.dev\", \"password\": \"Doctor@123\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch(ADMIN_URL + "/" + id + "/activate").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true));
        mockMvc.perform(get(PUBLIC_URL + "/" + id)).andExpect(status().isOk());
    }

    @Test
    void doctorWithUpcomingAppointmentsCannotBeDeactivated() throws Exception {
        long id = createDoctor("Dr. I", "i@novacare.dev", cardiology);
        bookAppointment(id, FUTURE, "09:00", AppointmentStatus.ASSIGNED);

        mockMvc.perform(delete(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "Doctor has 1 upcoming appointment(s). Reassign or cancel them before deactivating the doctor"));
    }

    // ---------- Schedule ----------

    @Test
    void scheduleCanBeReplacedAndIsShownSortedOnPublicProfile() throws Exception {
        long id = createDoctor("Dr. J", "j@novacare.dev", cardiology);

        putSchedule(id, day(WeekDay.WED, "14:00", "17:00", 30) + "," + day(WeekDay.MON, "09:00", "12:00", 20))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].dayOfWeek", contains("MON", "WED")))
                .andExpect(jsonPath("$[0].startTime").value("09:00"));

        // Replacing again with an overlapping day must not break the unique key
        putSchedule(id, day(WeekDay.MON, "10:00", "13:00", 15))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get(PUBLIC_URL + "/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.schedule", hasSize(1)))
                .andExpect(jsonPath("$.schedule[0].dayOfWeek").value("MON"))
                .andExpect(jsonPath("$.schedule[0].startTime").value("10:00"))
                .andExpect(jsonPath("$.schedule[0].slotMinutes").value(15));
    }

    @Test
    void invalidSchedulesAreRejected() throws Exception {
        long id = createDoctor("Dr. K", "k@novacare.dev", cardiology);

        putSchedule(id, day(WeekDay.MON, "09:00", "12:00", 20) + "," + day(WeekDay.MON, "13:00", "15:00", 20))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("MON appears more than once in the schedule"));

        putSchedule(id, day(WeekDay.TUE, "12:00", "09:00", 20))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("End time must be after start time on TUE"));

        putSchedule(id, day(WeekDay.FRI, "09:00", "09:10", 20))
                .andExpect(status().isBadRequest());

        putSchedule(id, day(WeekDay.SAT, "09:00", "12:00", 1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors").exists());
    }

    // ---------- Leave days ----------

    @Test
    void leaveDaysCanBeAddedListedAndRemoved() throws Exception {
        long id = createDoctor("Dr. L", "l@novacare.dev", cardiology);

        String body = addLeave(id, FUTURE)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.leaveDate").value(FUTURE.toString()))
                .andReturn().getResponse().getContentAsString();
        long leaveId = ((Number) JsonPath.read(body, "$.id")).longValue();

        addLeave(id, FUTURE)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("The doctor already has a leave day on this date"));

        mockMvc.perform(get(ADMIN_URL + "/" + id + "/leaves").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(delete(ADMIN_URL + "/" + id + "/leaves/" + leaveId).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete(ADMIN_URL + "/" + id + "/leaves/" + leaveId).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void leaveIsRejectedInThePastOrWhenAppointmentsExist() throws Exception {
        long id = createDoctor("Dr. M", "m@novacare.dev", cardiology);

        addLeave(id, LocalDate.now(ZoneId.of("Asia/Colombo")).minusDays(1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Leave date cannot be in the past"));

        bookAppointment(id, FUTURE, "10:00", AppointmentStatus.CONFIRMED);
        addLeave(id, FUTURE)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "Doctor has 1 active appointment(s) on this date. Reassign or cancel them first"));
    }

    // ---------- Doctor's own endpoints ----------

    @Test
    void doctorManagesOwnScheduleAndLeaves() throws Exception {
        createDoctor("Dr. N", "n@novacare.dev", cardiology);
        String doctor = loginAsDoctor("n@novacare.dev");

        mockMvc.perform(put("/api/v1/doctor/schedule").header(HttpHeaders.AUTHORIZATION, doctor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"days\": [" + day(WeekDay.THU, "08:00", "11:00", 30) + "]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].dayOfWeek").value("THU"));

        mockMvc.perform(get("/api/v1/doctor/schedule").header(HttpHeaders.AUTHORIZATION, doctor))
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(post("/api/v1/doctor/leaves").header(HttpHeaders.AUTHORIZATION, doctor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"leaveDate\": \"%s\"}".formatted(FUTURE)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/doctor/leaves").header(HttpHeaders.AUTHORIZATION, doctor))
                .andExpect(jsonPath("$[*].leaveDate", contains(FUTURE.toString())));
    }

    @Test
    void doctorCannotRemoveAnotherDoctorsLeave() throws Exception {
        long other = createDoctor("Dr. Other", "other@novacare.dev", cardiology);
        String body = addLeave(other, FUTURE).andReturn().getResponse().getContentAsString();
        long otherLeaveId = ((Number) JsonPath.read(body, "$.id")).longValue();

        createDoctor("Dr. Me", "me@novacare.dev", cardiology);
        String me = loginAsDoctor("me@novacare.dev");

        mockMvc.perform(delete("/api/v1/doctor/leaves/" + otherLeaveId).header(HttpHeaders.AUTHORIZATION, me))
                .andExpect(status().isNotFound());
    }

    @Test
    void onlyDoctorsUseDoctorEndpointsAndOnlyAdminsManageDoctors() throws Exception {
        String patient = testAuth.bearerFor(Role.PATIENT);

        mockMvc.perform(get("/api/v1/doctor/schedule").header(HttpHeaders.AUTHORIZATION, patient))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, patient))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(ADMIN_URL)).andExpect(status().isUnauthorized());
    }

    // ---------- Free slots API ----------

    @Test
    void slotsEndpointUsesScheduleBookingsAndLeaveDays() throws Exception {
        long id = createDoctor("Dr. O", "o@novacare.dev", cardiology);
        putSchedule(id, day(FUTURE_DAY, "09:00", "10:00", 20)).andExpect(status().isOk());
        bookAppointment(id, FUTURE, "09:20", AppointmentStatus.ASSIGNED);
        bookAppointment(id, FUTURE, "09:40", AppointmentStatus.CANCELLED);

        mockMvc.perform(get(PUBLIC_URL + "/" + id + "/slots").param("date", FUTURE.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots", contains("09:00", "09:40")))
                .andExpect(jsonPath("$.slots", not(hasItem("09:20"))));

        addLeave(id, FUTURE.plusDays(7)).andExpect(status().isCreated());
        mockMvc.perform(get(PUBLIC_URL + "/" + id + "/slots").param("date", FUTURE.plusDays(7).toString()))
                .andExpect(jsonPath("$.slots", hasSize(0)));
    }

    @Test
    void slotsEndpointValidatesDateAndDoctor() throws Exception {
        long id = createDoctor("Dr. P", "p@novacare.dev", cardiology);

        mockMvc.perform(get(PUBLIC_URL + "/" + id + "/slots").param("date", "2020-01-01"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Date must be today or in the future"));
        mockMvc.perform(get(PUBLIC_URL + "/" + id + "/slots").param("date", "not-a-date"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get(PUBLIC_URL + "/" + id + "/slots"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get(PUBLIC_URL + "/999999/slots").param("date", FUTURE.toString()))
                .andExpect(status().isNotFound());
    }
}
