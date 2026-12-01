package com.novacare.hms.department;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.novacare.hms.support.TestAuth;
import com.novacare.hms.user.Role;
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
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@Import(TestAuth.class)
class DepartmentIntegrationTest {

    private static final String ADMIN_URL = "/api/v1/admin/departments";
    private static final String PUBLIC_URL = "/api/v1/public/departments";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TestAuth testAuth;

    private String admin;

    @BeforeEach
    void setUp() {
        admin = testAuth.bearerFor(Role.ADMIN);
    }

    private static String json(String name, String icon) {
        return """
                {"name": "%s", "description": "Heart and blood vessel care", "icon": "%s"}
                """.formatted(name, icon);
    }

    private long create(String name) throws Exception {
        String body = mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(name, "heart-pulse")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    // ---------- Create / read / update ----------

    @Test
    void adminCreatesDepartment() throws Exception {
        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("  Cardiology  ", "heart-pulse")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Cardiology"))
                .andExpect(jsonPath("$.icon").value("heart-pulse"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void duplicateNameIgnoringCaseReturns409() throws Exception {
        create("Cardiology");

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("CARDIOLOGY", "heart")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("A department with this name already exists"));
    }

    @Test
    void invalidRequestReturnsFieldErrors() throws Exception {
        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("", "Bad Icon!")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.icon").value("must be a lowercase icon name like heart-pulse"));
    }

    @Test
    void adminGetsAndUpdatesDepartment() throws Exception {
        long id = create("Cardio");

        mockMvc.perform(put(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Cardiology", "heart")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Cardiology"));

        mockMvc.perform(get(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Cardiology"))
                .andExpect(jsonPath("$.icon").value("heart"));
    }

    @Test
    void updateCanKeepItsOwnNameButNotTakeAnother() throws Exception {
        long cardiology = create("Cardiology");
        create("Neurology");

        mockMvc.perform(put(ADMIN_URL + "/" + cardiology).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Cardiology", "heart")))
                .andExpect(status().isOk());

        mockMvc.perform(put(ADMIN_URL + "/" + cardiology).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("neurology", "brain")))
                .andExpect(status().isConflict());
    }

    @Test
    void unknownIdReturns404() throws Exception {
        mockMvc.perform(get(ADMIN_URL + "/999999").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Department not found with id 999999"));
    }

    // ---------- Deactivate / activate ----------

    @Test
    void deleteDeactivatesAndHidesFromPublicList() throws Exception {
        long id = create("Dermatology");
        create("Neurology");

        mockMvc.perform(delete(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());

        // Still exists for the admin, but inactive
        mockMvc.perform(get(ADMIN_URL + "/" + id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        // Hidden from the public
        mockMvc.perform(get(PUBLIC_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].name", contains("Neurology")));

        mockMvc.perform(patch(ADMIN_URL + "/" + id + "/activate").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(get(PUBLIC_URL))
                .andExpect(jsonPath("$.content[*].name", contains("Dermatology", "Neurology")));
    }

    // ---------- Search + pagination ----------

    @Test
    void adminSearchFiltersByNameAndActive() throws Exception {
        create("Cardiology");
        long neuro = create("Neurology");
        create("Neurosurgery");
        mockMvc.perform(delete(ADMIN_URL + "/" + neuro).header(HttpHeaders.AUTHORIZATION, admin));

        mockMvc.perform(get(ADMIN_URL).param("q", "neuro").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].name", contains("Neurology", "Neurosurgery")));

        mockMvc.perform(get(ADMIN_URL).param("q", "neuro").param("active", "true")
                        .header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content[*].name", contains("Neurosurgery")));
    }

    @Test
    void listIsPaginatedAndSortedByName() throws Exception {
        create("Pediatrics");
        create("Cardiology");
        create("Orthopedics");

        mockMvc.perform(get(PUBLIC_URL).param("page", "0").param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[*].name", contains("Cardiology", "Orthopedics")))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(2))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.last").value(false));
    }

    @Test
    void invalidPageSizeReturns400() throws Exception {
        mockMvc.perform(get(PUBLIC_URL).param("size", "500"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.size").exists());
    }

    // ---------- Security ----------

    @Test
    void publicListNeedsNoToken() throws Exception {
        mockMvc.perform(get(PUBLIC_URL)).andExpect(status().isOk());
    }

    @Test
    void nonAdminsCannotManageDepartments() throws Exception {
        mockMvc.perform(post(ADMIN_URL).contentType(MediaType.APPLICATION_JSON).content(json("X", "x")))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.PATIENT))
                        .contentType(MediaType.APPLICATION_JSON).content(json("X", "x")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(ADMIN_URL).header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.DOCTOR)))
                .andExpect(status().isForbidden());
    }
}
