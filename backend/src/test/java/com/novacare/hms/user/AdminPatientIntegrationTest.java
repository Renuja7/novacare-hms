package com.novacare.hms.user;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.novacare.hms.appointment.Appointment;
import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.support.TestAuth;
import java.time.LocalDate;
import java.time.LocalTime;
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
class AdminPatientIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private TestAuth testAuth;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DepartmentRepository departmentRepository;
    @Autowired
    private AppointmentRepository appointmentRepository;

    @Test
    void adminSearchesPatientsWithAppointmentCounts() throws Exception {
        User anna = userRepository.save(new User("Anna Patient", "anna@example.com", "hash", "0771111111", Role.PATIENT));
        userRepository.save(new User("Bob Patient", "bob@example.com", "hash", null, Role.PATIENT));
        userRepository.save(new User("Dr. Not A Patient", "doc@example.com", "hash", null, Role.DOCTOR));
        Department department = departmentRepository.save(new Department("Cardiology", null, null));
        appointmentRepository.save(new Appointment(anna, department, LocalDate.now().plusDays(3), LocalTime.of(10, 0),
                AppointmentStatus.PENDING));
        String admin = testAuth.bearerFor(Role.ADMIN);

        mockMvc.perform(get("/api/v1/admin/patients").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].fullName", contains("Anna Patient", "Bob Patient")))
                .andExpect(jsonPath("$.content[0].appointmentCount").value(1))
                .andExpect(jsonPath("$.content[1].appointmentCount").value(0))
                .andExpect(jsonPath("$.content[0].phone").value("0771111111"));

        mockMvc.perform(get("/api/v1/admin/patients").param("q", "BOB").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].email").value("bob@example.com"));

        mockMvc.perform(get("/api/v1/admin/patients").param("q", "077111").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content[*].fullName", contains("Anna Patient")));
    }

    @Test
    void onlyAdminsSeePatients() throws Exception {
        mockMvc.perform(get("/api/v1/admin/patients").header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.DOCTOR)))
                .andExpect(status().isForbidden());
    }
}
