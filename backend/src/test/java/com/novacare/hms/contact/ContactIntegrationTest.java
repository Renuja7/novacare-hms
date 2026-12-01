package com.novacare.hms.contact;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.novacare.hms.support.TestAuth;
import com.novacare.hms.user.Role;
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
class ContactIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private TestAuth testAuth;

    private long send(String subject) throws Exception {
        String body = mockMvc.perform(post("/api/v1/public/contact").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Kasun", "email": " kasun@example.com ", "subject": "%s", "message": "Hello"}
                                """.formatted(subject)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("kasun@example.com"))
                .andExpect(jsonPath("$.read").value(false))
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    @Test
    void anyoneCanSendAMessage() throws Exception {
        send("Parking");
    }

    @Test
    void invalidMessageReturnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/v1/public/contact").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"\", \"email\": \"bad\", \"subject\": \"\", \"message\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.subject").exists())
                .andExpect(jsonPath("$.fieldErrors.message").exists());
    }

    @Test
    void adminListsFiltersAndMarksMessagesRead() throws Exception {
        String admin = testAuth.bearerFor(Role.ADMIN);
        long first = send("First");
        send("Second");

        mockMvc.perform(get("/api/v1/admin/contact-messages").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].subject", contains("Second", "First")));

        mockMvc.perform(patch("/api/v1/admin/contact-messages/" + first + "/read").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true));

        mockMvc.perform(get("/api/v1/admin/contact-messages").param("read", "false").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].subject").value("Second"));

        mockMvc.perform(patch("/api/v1/admin/contact-messages/999999/read").header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void onlyAdminsReadMessages() throws Exception {
        mockMvc.perform(get("/api/v1/admin/contact-messages")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/admin/contact-messages").header(HttpHeaders.AUTHORIZATION, testAuth.bearerFor(Role.PATIENT)))
                .andExpect(status().isForbidden());
    }
}
