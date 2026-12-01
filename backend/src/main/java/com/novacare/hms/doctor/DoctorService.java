package com.novacare.hms.doctor;

import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.common.PageResponse;
import com.novacare.hms.common.exception.BusinessRuleException;
import com.novacare.hms.common.exception.ConflictException;
import com.novacare.hms.common.exception.ResourceNotFoundException;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.dto.DoctorCreateRequest;
import com.novacare.hms.doctor.dto.DoctorResponse;
import com.novacare.hms.doctor.dto.DoctorUpdateRequest;
import com.novacare.hms.doctor.dto.PublicDoctorDetailResponse;
import com.novacare.hms.doctor.dto.PublicDoctorResponse;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Doctor management (admin) and the public doctor directory.
 */
@Service
@RequiredArgsConstructor
public class DoctorService {

    private static final Sort BY_NAME = Sort.by("user.fullName");
    /** Appointments that still need the doctor. */
    static final Set<AppointmentStatus> UPCOMING = EnumSet.of(AppointmentStatus.ASSIGNED, AppointmentStatus.CONFIRMED);

    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    // ---------- Public ----------

    @Transactional(readOnly = true)
    public PageResponse<PublicDoctorResponse> searchBookable(Long departmentId, String query, int page, int size) {
        return PageResponse.of(
                doctorRepository.searchBookable(departmentId, normalize(query), PageRequest.of(page, size, BY_NAME)),
                DoctorMapper::toPublicResponse);
    }

    @Transactional(readOnly = true)
    public PublicDoctorDetailResponse getBookable(Long id) {
        Doctor doctor = doctorRepository.findBookableById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
        return DoctorMapper.toPublicDetail(doctor, scheduleRepository.findByDoctorId(id));
    }

    // ---------- Admin ----------

    @Transactional(readOnly = true)
    public PageResponse<DoctorResponse> searchAll(String query, Long departmentId, Boolean available, int page, int size) {
        return PageResponse.of(
                doctorRepository.searchAll(normalize(query), departmentId, available, PageRequest.of(page, size, BY_NAME)),
                DoctorMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public DoctorResponse get(Long id) {
        return DoctorMapper.toResponse(findOrThrow(id));
    }

    /** Creates the DOCTOR user account and the doctor details in one transaction. */
    @Transactional
    public DoctorResponse create(DoctorCreateRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered");
        }
        Department department = findActiveDepartment(request.departmentId());

        User user = userRepository.save(new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                blankToNull(request.phone()),
                Role.DOCTOR));

        Doctor doctor = new Doctor(user, department, request.specialization().trim(), request.consultationFee());
        doctor.setQualifications(blankToNull(request.qualifications()));
        doctor.setExperienceYears(request.experienceYears());
        doctor.setBio(blankToNull(request.bio()));
        doctor.setPhotoUrl(blankToNull(request.photoUrl()));
        return DoctorMapper.toResponse(doctorRepository.save(doctor));
    }

    @Transactional
    public DoctorResponse update(Long id, DoctorUpdateRequest request) {
        Doctor doctor = findOrThrow(id);
        if (!doctor.getDepartment().getId().equals(request.departmentId())) {
            doctor.setDepartment(findActiveDepartment(request.departmentId()));
        }
        doctor.getUser().setFullName(request.fullName().trim());
        doctor.getUser().setPhone(blankToNull(request.phone()));
        doctor.setSpecialization(request.specialization().trim());
        doctor.setQualifications(blankToNull(request.qualifications()));
        doctor.setExperienceYears(request.experienceYears());
        doctor.setConsultationFee(request.consultationFee());
        doctor.setBio(blankToNull(request.bio()));
        doctor.setPhotoUrl(blankToNull(request.photoUrl()));
        return DoctorMapper.toResponse(doctor);
    }

    /**
     * Soft delete: the doctor disappears from the website and cannot log in,
     * but past appointments and prescriptions stay valid.
     */
    @Transactional
    public void deactivate(Long id) {
        Doctor doctor = findOrThrow(id);
        long upcoming = appointmentRepository.countByDoctorIdAndAppointmentDateGreaterThanEqualAndStatusIn(
                id, LocalDate.now(clock), UPCOMING);
        if (upcoming > 0) {
            throw new ConflictException("Doctor has " + upcoming
                    + " upcoming appointment(s). Reassign or cancel them before deactivating the doctor");
        }
        doctor.setAvailable(false);
        doctor.getUser().setActive(false);
    }

    @Transactional
    public DoctorResponse activate(Long id) {
        Doctor doctor = findOrThrow(id);
        doctor.setAvailable(true);
        doctor.getUser().setActive(true);
        return DoctorMapper.toResponse(doctor);
    }

    // ---------- Shared helpers ----------

    /** Used by the doctor's own endpoints: finds the doctor row of a logged-in DOCTOR user. */
    @Transactional(readOnly = true)
    public Long getDoctorIdForUser(Long userId) {
        return doctorRepository.findByUserId(userId)
                .map(Doctor::getId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found for this user"));
    }

    /** Throws 404 when the doctor does not exist. */
    @Transactional(readOnly = true)
    public void ensureExists(Long id) {
        if (!doctorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Doctor", id);
        }
    }

    private Doctor findOrThrow(Long id) {
        return doctorRepository.findWithUserAndDepartmentById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
    }

    private Department findActiveDepartment(Long departmentId) {
        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department", departmentId));
        if (!department.isActive()) {
            throw new BusinessRuleException("Department is not active");
        }
        return department;
    }

    private static String normalize(String query) {
        return query == null || query.isBlank() ? null : query.trim();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
