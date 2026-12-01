package com.novacare.hms.config;

import com.novacare.hms.appointment.Appointment;
import com.novacare.hms.appointment.AppointmentRepository;
import com.novacare.hms.appointment.AppointmentStatus;
import com.novacare.hms.appointment.AppointmentStatusHistory;
import com.novacare.hms.appointment.AppointmentStatusHistoryRepository;
import com.novacare.hms.contact.ContactMessage;
import com.novacare.hms.contact.ContactMessageRepository;
import com.novacare.hms.department.Department;
import com.novacare.hms.department.DepartmentRepository;
import com.novacare.hms.doctor.Doctor;
import com.novacare.hms.doctor.DoctorLeave;
import com.novacare.hms.doctor.DoctorLeaveRepository;
import com.novacare.hms.doctor.DoctorRepository;
import com.novacare.hms.doctor.DoctorSchedule;
import com.novacare.hms.doctor.DoctorScheduleRepository;
import com.novacare.hms.doctor.WeekDay;
import com.novacare.hms.user.PatientProfile;
import com.novacare.hms.user.PatientProfileRepository;
import com.novacare.hms.user.Role;
import com.novacare.hms.user.User;
import com.novacare.hms.user.UserRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Demo data for the dev and demo profiles (never prod). Matches the frontend Demo Mode
 * seed (frontend/src/api/mock/seed.js): same departments, doctors and demo accounts.
 * <p>
 * Idempotent: departments are found by name and users by email; only missing rows are
 * created, so restarting never creates duplicates and existing data is not changed.
 * Sample appointments are created only together with the demo patient account.
 * <p>
 * The demo passwords are public (README) and only exist in dev/demo.
 */
@Slf4j
@Component
@Profile({"dev", "demo"})
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    static final String ADMIN_EMAIL = "admin@novacare.dev";
    static final String DOCTOR_EMAIL = "doctor@novacare.dev";
    static final String PATIENT_EMAIL = "patient@novacare.dev";
    private static final String DOCTOR_PASSWORD = "Doctor@123";
    private static final String PATIENT_PASSWORD = "Patient@123";

    private static final Set<WeekDay> ALL_DAYS = EnumSet.allOf(WeekDay.class);
    private static final Set<WeekDay> WEEKDAYS = EnumSet.range(WeekDay.MON, WeekDay.FRI);
    private static final Set<WeekDay> MON_TO_SAT = EnumSet.range(WeekDay.MON, WeekDay.SAT);

    private record DepartmentSeed(String name, String icon, String description) {
    }

    private record DoctorSeed(String fullName, String email, String department, String specialization,
                              String qualifications, int experienceYears, int fee, String bio,
                              Set<WeekDay> days, String start, String end, int slotMinutes) {
    }

    private record PatientSeed(String fullName, String email, String phone) {
    }

    private static final List<DepartmentSeed> DEPARTMENTS = List.of(
            new DepartmentSeed("Cardiology", "heart-pulse", "Heart and blood vessel care: ECG, echo and cardiac checkups."),
            new DepartmentSeed("Neurology", "brain", "Brain, spine and nerve conditions such as migraine and epilepsy."),
            new DepartmentSeed("Pediatrics", "baby", "Healthcare for babies, children and teenagers."),
            new DepartmentSeed("Orthopedics", "bone", "Bones, joints, back pain and sports injuries."),
            new DepartmentSeed("Dermatology", "scan-face", "Skin, hair and nail conditions."),
            new DepartmentSeed("General Medicine", "stethoscope", "Everyday illnesses, health checkups and long-term care."));

    private static final List<DoctorSeed> DOCTORS = List.of(
            new DoctorSeed("Dr. Kamal Silva", DOCTOR_EMAIL, "Cardiology", "Consultant Cardiologist",
                    "MBBS, MD (Cardiology), FRCP", 15, 3500, "Focuses on heart disease prevention, ECG and echocardiography.",
                    ALL_DAYS, "09:00", "13:00", 20),
            new DoctorSeed("Dr. Anne Fernando", "anne.fernando@novacare.dev", "Cardiology", "Interventional Cardiologist",
                    "MBBS, MD, MRCP (UK)", 11, 3000, "Treats coronary artery disease and high blood pressure.",
                    WEEKDAYS, "14:00", "17:00", 30),
            new DoctorSeed("Dr. Nuwan Jayasinghe", "nuwan.jayasinghe@novacare.dev", "Neurology", "Consultant Neurologist",
                    "MBBS, MD (Neurology)", 14, 4000, "Experienced in migraine, epilepsy and stroke care.",
                    EnumSet.of(WeekDay.MON, WeekDay.WED, WeekDay.FRI), "08:30", "12:30", 30),
            new DoctorSeed("Dr. Dilani Perera", "dilani.perera@novacare.dev", "Neurology", "Neurologist",
                    "MBBS, MD", 8, 3200, "Helps patients with nerve pain, dizziness and sleep problems.",
                    EnumSet.of(WeekDay.TUE, WeekDay.THU, WeekDay.SAT), "09:00", "12:00", 20),
            new DoctorSeed("Dr. Ruwan Bandara", "ruwan.bandara@novacare.dev", "Pediatrics", "Consultant Paediatrician",
                    "MBBS, DCH, MD (Paediatrics)", 12, 2500, "Friendly care for newborns, vaccinations and child growth.",
                    MON_TO_SAT, "08:00", "12:00", 15),
            new DoctorSeed("Dr. Sanjeewa Wickramasinghe", "sanjeewa.w@novacare.dev", "Orthopedics", "Orthopaedic Surgeon",
                    "MBBS, MS (Orthopaedics)", 18, 3800, "Specialist in joint pain, fractures and sports injuries.",
                    EnumSet.of(WeekDay.MON, WeekDay.TUE, WeekDay.THU), "15:00", "18:00", 20),
            new DoctorSeed("Dr. Ishara Gunawardena", "ishara.g@novacare.dev", "Dermatology", "Consultant Dermatologist",
                    "MBBS, MD (Dermatology)", 9, 3000, "Treats acne, eczema, allergies and hair loss.",
                    WEEKDAYS, "10:00", "13:00", 15),
            new DoctorSeed("Dr. Chamari Rathnayake", "chamari.r@novacare.dev", "General Medicine", "General Physician",
                    "MBBS, MD (Medicine)", 7, 2000, "Everyday illnesses, diabetes and health checkups.",
                    MON_TO_SAT, "08:00", "16:00", 15),
            new DoctorSeed("Dr. Pradeep Senanayake", "pradeep.s@novacare.dev", "General Medicine", "Family Physician",
                    "MBBS, DFM", 20, 1800, "Long-term family care in the evenings for working people.",
                    WEEKDAYS, "16:00", "20:00", 20));

    private static final List<PatientSeed> PATIENTS = List.of(
            new PatientSeed("Nimal Perera", PATIENT_EMAIL, "0771234567"),
            new PatientSeed("Saman Kumara", "saman.kumara@novacare.dev", "0712345678"),
            new PatientSeed("Tharushi Silva", "tharushi.silva@novacare.dev", "0759876543"));

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorLeaveRepository leaveRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        User admin = findOrCreateUser("NovaCare Admin", ADMIN_EMAIL, "Admin@123", null, Role.ADMIN);

        Map<String, Department> departments = new LinkedHashMap<>();
        for (DepartmentSeed seed : DEPARTMENTS) {
            Department department = departmentRepository.findByNameIgnoreCase(seed.name())
                    .orElseGet(() -> departmentRepository.save(new Department(seed.name(), seed.description(), seed.icon())));
            departments.put(seed.name(), department);
        }

        Map<String, Doctor> doctors = new LinkedHashMap<>();
        for (DoctorSeed seed : DOCTORS) {
            doctors.put(seed.email(), findOrCreateDoctor(seed, departments.get(seed.department())));
        }

        boolean demoPatientIsNew = userRepository.findByEmailIgnoreCase(PATIENT_EMAIL).isEmpty();
        Map<String, User> patients = new LinkedHashMap<>();
        for (PatientSeed seed : PATIENTS) {
            patients.put(seed.email(), findOrCreatePatient(seed));
        }

        if (demoPatientIsNew) {
            createSampleData(admin, departments, doctors, patients);
        }
        log.info("Demo data ready: {} departments, {} doctors, demo accounts {}, {}, {}",
                departments.size(), doctors.size(), ADMIN_EMAIL, DOCTOR_EMAIL, PATIENT_EMAIL);
    }

    // ---------- Find or create ----------

    private User findOrCreateUser(String fullName, String email, String password, String phone, Role role) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseGet(() -> userRepository.save(new User(fullName, email, passwordEncoder.encode(password), phone, role)));
    }

    private Doctor findOrCreateDoctor(DoctorSeed seed, Department department) {
        User user = findOrCreateUser(seed.fullName(), seed.email(), DOCTOR_PASSWORD, null, Role.DOCTOR);
        return doctorRepository.findByUserId(user.getId()).orElseGet(() -> {
            Doctor doctor = new Doctor(user, department, seed.specialization(), BigDecimal.valueOf(seed.fee()));
            doctor.setQualifications(seed.qualifications());
            doctor.setExperienceYears(seed.experienceYears());
            doctor.setBio(seed.bio());
            Doctor saved = doctorRepository.save(doctor);
            for (WeekDay day : seed.days()) {
                scheduleRepository.save(new DoctorSchedule(saved, day, LocalTime.parse(seed.start()),
                        LocalTime.parse(seed.end()), seed.slotMinutes()));
            }
            return saved;
        });
    }

    private User findOrCreatePatient(PatientSeed seed) {
        return userRepository.findByEmailIgnoreCase(seed.email()).orElseGet(() -> {
            User user = userRepository.save(new User(seed.fullName(), seed.email(),
                    passwordEncoder.encode(PATIENT_PASSWORD), seed.phone(), Role.PATIENT));
            patientProfileRepository.save(new PatientProfile(user));
            return user;
        });
    }

    // ---------- Sample appointments, leave day and messages (relative to today) ----------

    private void createSampleData(User admin, Map<String, Department> departments,
                                  Map<String, Doctor> doctors, Map<String, User> patients) {
        LocalDate today = LocalDate.now(clock);
        Doctor kamal = doctors.get(DOCTOR_EMAIL);
        Doctor anne = doctors.get("anne.fernando@novacare.dev");
        User nimal = patients.get(PATIENT_EMAIL);
        User saman = patients.get("saman.kumara@novacare.dev");
        User tharushi = patients.get("tharushi.silva@novacare.dev");
        User kamalUser = kamal.getUser();

        // Demo patient: one of each status
        Appointment upcoming = withDoctor(nimal, kamal, today.plusDays(2), "09:40", "Chest pain when climbing stairs");
        history(upcoming, null, AppointmentStatus.ASSIGNED, nimal, "Booked by patient");

        Appointment pending = forDepartment(nimal, departments.get("Neurology"), today.plusDays(3), "10:00", "Frequent headaches");
        history(pending, null, AppointmentStatus.PENDING, nimal, "Booked by patient");

        Appointment completed = withDoctor(nimal, kamal, today.minusDays(7), "10:00", "Blood pressure check");
        history(completed, null, AppointmentStatus.ASSIGNED, nimal, "Booked by patient");
        changeStatus(completed, AppointmentStatus.CONFIRMED, kamalUser, "Confirmed by doctor");
        changeStatus(completed, AppointmentStatus.COMPLETED, kamalUser, "Completed by doctor");

        Appointment cancelled = withDoctor(nimal, anne, today.minusDays(3), "14:00", "Follow-up visit");
        history(cancelled, null, AppointmentStatus.ASSIGNED, nimal, "Booked by patient");
        cancelled.setCancelReason("Patient asked to move the visit");
        cancelled.setCancelledBy(admin);
        changeStatus(cancelled, AppointmentStatus.CANCELLED, admin, "Cancelled by admin: Patient asked to move the visit");

        // Demo doctor: appointments today
        Appointment todayConfirmed = withDoctor(saman, kamal, today, "11:00", "Palpitations at night");
        history(todayConfirmed, null, AppointmentStatus.ASSIGNED, saman, "Booked by patient");
        changeStatus(todayConfirmed, AppointmentStatus.CONFIRMED, kamalUser, "Confirmed by doctor");

        Appointment todayAssigned = withDoctor(tharushi, kamal, today, "12:00", "Routine heart check-up");
        history(todayAssigned, null, AppointmentStatus.ASSIGNED, tharushi, "Booked by patient");

        // Admin: a department-only request waiting for a doctor
        Appointment adminPending = forDepartment(saman, departments.get("General Medicine"), today.plusDays(1), "10:00",
                "Fever and sore throat for three days");
        history(adminPending, null, AppointmentStatus.PENDING, saman, "Booked by patient");

        leaveRepository.save(new DoctorLeave(anne, today.plusDays(10), "Medical conference"));

        contactMessageRepository.save(new ContactMessage("Kasun Rajapaksha", "kasun@example.com", "Parking for patients",
                "Hello, is there free parking for patients near the main entrance? Thank you."));
        ContactMessage answered = new ContactMessage("Dilini Herath", "dilini@example.com", "Medical report copy",
                "Can I get a printed copy of my last lab report from the front desk?");
        answered.setReadFlag(true);
        contactMessageRepository.save(answered);
    }

    private Appointment withDoctor(User patient, Doctor doctor, LocalDate date, String time, String reason) {
        Appointment appointment = new Appointment(patient, doctor.getDepartment(), date, LocalTime.parse(time),
                AppointmentStatus.ASSIGNED);
        appointment.setDoctor(doctor);
        appointment.setFee(doctor.getConsultationFee());
        appointment.setReason(reason);
        return appointmentRepository.save(appointment);
    }

    private Appointment forDepartment(User patient, Department department, LocalDate date, String time, String reason) {
        Appointment appointment = new Appointment(patient, department, date, LocalTime.parse(time), AppointmentStatus.PENDING);
        appointment.setReason(reason);
        return appointmentRepository.save(appointment);
    }

    private void changeStatus(Appointment appointment, AppointmentStatus next, User by, String note) {
        AppointmentStatus old = appointment.getStatus();
        appointment.setStatus(next);
        appointmentRepository.save(appointment);
        history(appointment, old, next, by, note);
    }

    private void history(Appointment appointment, AppointmentStatus old, AppointmentStatus next, User by, String note) {
        historyRepository.save(new AppointmentStatusHistory(appointment, old, next, by, note));
    }
}
