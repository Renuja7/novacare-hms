package com.novacare.hms.appointment;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorRepository;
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
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@Import(TestAuth.class)
class DoctorAppointmentIntegrationTest {

    private static final String URL = "/api/v1/doctor/appointments";
    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Asia/Colombo"));

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private TestAuth testAuth;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private AppointmentRepository appointmentRepository;

    private Department cardiology;
    private Doctor drSilva;
    private String silvaToken;
    private Doctor drOther;
    private String otherToken;

    @BeforeEach
    void setUp() {
        cardiology = departmentRepository.save(new Department("Cardiology", null, null));
        User silvaUser = testAuth.createUser(Role.DOCTOR);
        drSilva = doctorRepository.save(new Doctor(silvaUser, cardiology, "Cardiologist", new BigDecimal("2500.00")));
        silvaToken = testAuth.bearerFor(silvaUser);
        User otherUser = testAuth.createUser(Role.DOCTOR);
        drOther = doctorRepository.save(new Doctor(otherUser, cardiology, "Cardiologist", new BigDecimal("2000.00")));
        otherToken = testAuth.bearerFor(otherUser);
    }

    /** Saved directly (past dates are allowed here, unlike the booking API). */
    private long appointment(Doctor doctor, LocalDate date, String time, AppointmentStatus status) {
        Appointment appointment = new Appointment(testAuth.createUser(Role.PATIENT), cardiology, date,
                LocalTime.parse(time), status);
        appointment.setDoctor(doctor);
        return appointmentRepository.save(appointment).getId();
    }

    @Test
    void doctorSeesOnlyOwnAppointmentsInTimeOrder() throws Exception {
        appointment(drSilva, TODAY, "11:00", AppointmentStatus.ASSIGNED);
        appointment(drSilva, TODAY, "09:00", AppointmentStatus.CONFIRMED);
        appointment(drSilva, TODAY.plusDays(1), "08:00", AppointmentStatus.ASSIGNED);
        appointment(drOther, TODAY, "10:00", AppointmentStatus.ASSIGNED);

        mockMvc.perform(get(URL).param("date", TODAY.toString()).header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].time", contains("09:00", "11:00")))
                .andExpect(jsonPath("$.content[0].patient.fullName").exists());

        mockMvc.perform(get(URL).param("status", "CONFIRMED").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(jsonPath("$.content", hasSize(1)));

        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(jsonPath("$.totalElements").value(3));
    }

    @Test
    void confirmThenCompleteWritesHistory() throws Exception {
        long id = appointment(drSilva, TODAY, "09:00", AppointmentStatus.ASSIGNED);

        mockMvc.perform(patch(URL + "/" + id + "/complete").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Only CONFIRMED appointments can be completed. Current status: ASSIGNED"));

        mockMvc.perform(patch(URL + "/" + id + "/confirm").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mockMvc.perform(patch(URL + "/" + id + "/confirm").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch(URL + "/" + id + "/complete").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(get("/api/v1/admin/appointments/" + id + "/history")
                        .header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.ADMIN)))
                .andExpect(jsonPath("$[*].newStatus", contains("CONFIRMED", "COMPLETED")))
                .andExpect(jsonPath("$[0].changedBy.role").value("DOCTOR"));
    }

    @Test
    void futureAppointmentCannotBeCompletedYet() throws Exception {
        long id = appointment(drSilva, TODAY.plusDays(3), "09:00", AppointmentStatus.CONFIRMED);

        mockMvc.perform(patch(URL + "/" + id + "/complete").header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("An appointment cannot be completed before its date"));
    }

    @Test
    void otherDoctorGets404ForMyAppointment() throws Exception {
        long id = appointment(drSilva, TODAY, "09:00", AppointmentStatus.ASSIGNED);

        mockMvc.perform(get(URL + "/" + id).header(HttpHeaders.AUTHORIZATION, otherToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch(URL + "/" + id + "/confirm").header(HttpHeaders.AUTHORIZATION, otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get(URL + "/" + id).header(HttpHeaders.AUTHORIZATION, silvaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id));
    }

    @Test
    void onlyDoctorsUseTheseEndpoints() throws Exception {
        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.PATIENT)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.ADMIN)))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }
}
