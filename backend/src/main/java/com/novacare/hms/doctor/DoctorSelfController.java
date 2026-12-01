package com.novacare.hms.doctor;

import com.novacare.hms.doctor.dto.LeaveRequest;
import com.novacare.hms.doctor.dto.LeaveResponse;
import com.novacare.hms.doctor.dto.ScheduleDayResponse;
import com.novacare.hms.doctor.dto.ScheduleRequest;
import com.novacare.hms.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * A logged-in doctor manages their OWN schedule and leave days.
 * The doctor id always comes from the token, never from the URL, so a doctor
 * cannot change another doctor's data.
 */
@Tag(name = "Doctor - Schedule and leave days")
@RestController
@RequestMapping("/api/v1/doctor")
@RequiredArgsConstructor
public class DoctorSelfController {

    private final DoctorService doctorService;
    private final DoctorScheduleService scheduleService;
    private final DoctorLeaveService leaveService;

    @Operation(summary = "My weekly schedule")
    @GetMapping("/schedule")
    public List<ScheduleDayResponse> getSchedule(@AuthenticationPrincipal UserPrincipal principal) {
        return scheduleService.getSchedule(myDoctorId(principal));
    }

    @Operation(summary = "Replace my weekly schedule")
    @PutMapping("/schedule")
    public List<ScheduleDayResponse> replaceSchedule(@AuthenticationPrincipal UserPrincipal principal,
                                                     @Valid @RequestBody ScheduleRequest request) {
        return scheduleService.replaceSchedule(myDoctorId(principal), request);
    }

    @Operation(summary = "My upcoming leave days")
    @GetMapping("/leaves")
    public List<LeaveResponse> listLeaves(@AuthenticationPrincipal UserPrincipal principal) {
        return leaveService.listUpcoming(myDoctorId(principal));
    }

    @Operation(summary = "Add a leave day")
    @PostMapping("/leaves")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveResponse addLeave(@AuthenticationPrincipal UserPrincipal principal,
                                  @Valid @RequestBody LeaveRequest request) {
        return leaveService.addLeave(myDoctorId(principal), request);
    }

    @Operation(summary = "Remove one of my leave days")
    @DeleteMapping("/leaves/{leaveId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeLeave(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long leaveId) {
        leaveService.removeLeave(myDoctorId(principal), leaveId);
    }

    private Long myDoctorId(UserPrincipal principal) {
        return doctorService.getDoctorIdForUser(principal.id());
    }
}
