package com.novacare.hms.doctor;

import com.novacare.hms.common.PageResponse;
import com.novacare.hms.doctor.dto.DoctorCreateRequest;
import com.novacare.hms.doctor.dto.DoctorResponse;
import com.novacare.hms.doctor.dto.DoctorUpdateRequest;
import com.novacare.hms.doctor.dto.LeaveRequest;
import com.novacare.hms.doctor.dto.LeaveResponse;
import com.novacare.hms.doctor.dto.ScheduleDayResponse;
import com.novacare.hms.doctor.dto.ScheduleRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Doctor management for admins. Access is restricted to ADMIN in SecurityConfig.
 */
@Tag(name = "Admin - Doctors")
@RestController
@RequestMapping("/api/v1/admin/doctors")
@RequiredArgsConstructor
public class AdminDoctorController {

    private final DoctorService doctorService;
    private final DoctorScheduleService scheduleService;
    private final DoctorLeaveService leaveService;
    private final DoctorAvailabilityService availabilityService;

    // ---------- Doctors ----------

    @Operation(summary = "Search doctors (available and deactivated)")
    @GetMapping
    public PageResponse<DoctorResponse> search(
            @RequestParam(required = false) @Size(max = 100) String q,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Boolean available,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return doctorService.searchAll(q, departmentId, available, page, size);
    }

    @Operation(summary = "Doctors of a department who are free at a date and time (for assigning)")
    @GetMapping("/available")
    public List<DoctorResponse> available(
            @RequestParam Long departmentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime time) {
        return availabilityService.findAvailable(departmentId, date, time);
    }

    @Operation(summary = "Get one doctor")
    @GetMapping("/{id}")
    public DoctorResponse get(@PathVariable Long id) {
        return doctorService.get(id);
    }

    @Operation(summary = "Create a doctor and the doctor's user account")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DoctorResponse create(@Valid @RequestBody DoctorCreateRequest request) {
        return doctorService.create(request);
    }

    @Operation(summary = "Update doctor details")
    @PutMapping("/{id}")
    public DoctorResponse update(@PathVariable Long id, @Valid @RequestBody DoctorUpdateRequest request) {
        return doctorService.update(id, request);
    }

    @Operation(summary = "Deactivate a doctor (soft delete)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable Long id) {
        doctorService.deactivate(id);
    }

    @Operation(summary = "Activate a doctor again")
    @PatchMapping("/{id}/activate")
    public DoctorResponse activate(@PathVariable Long id) {
        return doctorService.activate(id);
    }

    // ---------- Schedule ----------

    @Operation(summary = "Get the doctor's weekly schedule")
    @GetMapping("/{id}/schedule")
    public List<ScheduleDayResponse> getSchedule(@PathVariable Long id) {
        return scheduleService.getSchedule(id);
    }

    @Operation(summary = "Replace the doctor's weekly schedule")
    @PutMapping("/{id}/schedule")
    public List<ScheduleDayResponse> replaceSchedule(@PathVariable Long id,
                                                     @Valid @RequestBody ScheduleRequest request) {
        return scheduleService.replaceSchedule(id, request);
    }

    // ---------- Leave days ----------

    @Operation(summary = "Upcoming leave days of the doctor")
    @GetMapping("/{id}/leaves")
    public List<LeaveResponse> listLeaves(@PathVariable Long id) {
        return leaveService.listUpcoming(id);
    }

    @Operation(summary = "Add a leave day")
    @PostMapping("/{id}/leaves")
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveResponse addLeave(@PathVariable Long id, @Valid @RequestBody LeaveRequest request) {
        return leaveService.addLeave(id, request);
    }

    @Operation(summary = "Remove a leave day")
    @DeleteMapping("/{id}/leaves/{leaveId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeLeave(@PathVariable Long id, @PathVariable Long leaveId) {
        leaveService.removeLeave(id, leaveId);
    }
}
