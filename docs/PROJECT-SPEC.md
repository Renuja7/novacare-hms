# NovaCare HMS — Project Specification

## 1. Overview
NovaCare HMS is a web-based Hospital Management System. Patients book doctor appointments online, management (admin) assigns doctors to appointment requests, and doctors manage their daily appointments and prescriptions.

## 2. Roles

| Role | Description |
|---|---|
| `PATIENT` | Registers themselves. Books, views, reschedules and cancels own appointments. Views own medical history. |
| `DOCTOR` | Created by an admin. Views assigned appointments, confirms or completes them, writes prescriptions/notes. |
| `ADMIN` | Hospital management. Manages departments, doctors, schedules and leave days, assigns or reassigns doctors, views dashboard stats. |

## 3. Features

### Phase 1: Core (MVP)
- **Landing page** (public): hero section, departments, featured doctors, "How it works", contact section, footer
- **Authentication:** register (patient only), login, JWT, role-based route protection (frontend + backend)
- **Departments:** admin CRUD; public list
- **Doctors:** admin CRUD (creates a user account with role `DOCTOR`); public list with filter by department/specialization. "Delete" is a **soft delete** (`users.active = false`, `doctors.available = false`) so old appointments and prescriptions stay valid.
- **Doctor schedules:** working days, start/end time, slot length (for example 20 minutes). One schedule row per doctor per day.
- **Doctor leave days:** admin (or the doctor) marks dates when the doctor is not available; no free slots are shown on those dates.
- **Booking (patient):**
  - Option A: choose a **specific doctor**, then date, then a free time slot
  - Option B: choose a **department only**, then a preferred date/time; status `PENDING` until an admin assigns a doctor
  - The booking stores the doctor's **consultation fee at booking time** (`appointments.fee`)
- **Assign doctor (admin):** view `PENDING` requests and assign or reassign an available doctor from the same department
- **No double booking** (see section 4, "Booking rules")
- **Appointment status flow** with a status history log (see section 4)
- **Contact form:** messages saved in `contact_messages`, visible to the admin

### Phase 2: Real-project features
- **Doctor dashboard:** today's appointments, upcoming list, confirm/complete actions, write a prescription
- **Patient profile & medical history:** past appointments with prescriptions
- **Reschedule / cancel:** allowed only if more than 24 hours before the appointment
- **Search & filter:** doctors by name, specialization, department; appointments by status/date (with pagination)
- **Admin dashboard:** total patients/doctors, today's appointments, appointments by status (pie chart), appointments per department (bar chart), doctor workload
- **Email notifications:** on booking, assignment, confirmation and cancellation (Spring Mail with Gmail SMTP + App Password; in the `dev` profile, emails are only logged to the console)

### Phase 3: Portfolio "wow" features (pick at least one)
- **AI symptom checker:** patient enters symptoms and the system recommends a department (separate Python/FastAPI microservice with a simple ML model, or a rule-based fallback)
- **Real-time notifications** with WebSocket (STOMP)
- **Invoice PDF** generation after an appointment is completed (uses `appointments.fee`)
- **Doctor ratings & reviews** (only after a `COMPLETED` appointment)
- **Lab report upload** (file storage, PDF/image)
- **Audit log** of admin actions

## 4. Appointment status flow

```
                 (patient books specific doctor)
PATIENT BOOKS ────────────────────────────────► ASSIGNED
     │                                             │
     │ (department only)                           │ doctor confirms
     ▼                                             ▼
  PENDING ──── admin assigns doctor ──────►  ASSIGNED ──► CONFIRMED ──► COMPLETED
     │                                             │            │
     └────────────── CANCELLED ◄───────────────────┴────────────┘
          (patient >24h before, or admin anytime)
```

### Status rules
- `PENDING` means no doctor yet (`doctor_id` is NULL).
- Only an admin can move `PENDING` to `ASSIGNED`.
- Only the assigned doctor can move `ASSIGNED` to `CONFIRMED` and `CONFIRMED` to `COMPLETED`.
- `COMPLETED` and `CANCELLED` are final states.
- A prescription can be added only when the status is `CONFIRMED` or `COMPLETED`.
- Every status change writes a row to `appointment_status_history` (old status, new status, who changed it, when).
- On cancel, save `cancel_reason` and `cancelled_by`.

### Booking rules (checked in the service layer, inside one `@Transactional` method)
1. **Doctor double booking:** a doctor cannot have two active (not `CANCELLED`) appointments at the same date and time. Enforced in **two places**:
   - service check before saving, and
   - database unique index `uq_doctor_slot (doctor_id, appointment_date, appointment_time, active_flag)`, where `active_flag = 1` for active appointments and `NULL` when cancelled (MySQL allows many NULLs in a unique index, so many cancelled rows for the same slot are fine). This protects against two requests arriving at the same moment (race condition). A unique-index violation is returned as `409 Conflict`.
2. **Patient double booking:** a patient cannot have two active appointments at the same date and time.
3. **Valid slot:** the date/time must be in the future, inside the doctor's schedule for that weekday, on a slot boundary (start time + n × slot_minutes), and not on a doctor leave day.
4. **Admin assign/reassign:** the chosen doctor must be in the appointment's department, `available = true`, and pass rules 1 and 3 for the requested date/time. Save `assigned_by`.
5. **Department-only requests** store the patient's preferred date/time; the admin may only assign a doctor who is free at that time (the admin can ask the patient to reschedule otherwise).

## 5. Database schema (MySQL)

```
users
  id BIGINT PK, full_name VARCHAR(100), email VARCHAR(120) UNIQUE, password_hash VARCHAR(255),
  phone VARCHAR(20), role ENUM('PATIENT','DOCTOR','ADMIN'), active BOOLEAN DEFAULT TRUE,
  created_at DATETIME, updated_at DATETIME

patient_profiles
  id PK, user_id FK UNIQUE → users, date_of_birth DATE, gender ENUM('MALE','FEMALE','OTHER') NULL,
  blood_group VARCHAR(5), address VARCHAR(255), emergency_contact VARCHAR(20)

departments
  id PK, name VARCHAR(80) UNIQUE, description TEXT, icon VARCHAR(50), active BOOLEAN

doctors
  id PK, user_id FK UNIQUE → users, department_id FK → departments,
  specialization VARCHAR(100), qualifications VARCHAR(255), experience_years INT,
  consultation_fee DECIMAL(10,2), bio TEXT, photo_url VARCHAR(255), available BOOLEAN

doctor_schedules
  id PK, doctor_id FK → doctors, day_of_week ENUM('MON'..'SUN'),
  start_time TIME, end_time TIME, slot_minutes INT
  UNIQUE (doctor_id, day_of_week)

doctor_leaves
  id PK, doctor_id FK → doctors, leave_date DATE, reason VARCHAR(255), created_at
  UNIQUE (doctor_id, leave_date)

appointments
  id PK, patient_id FK → users, doctor_id FK → doctors NULL, department_id FK → departments,
  appointment_date DATE, appointment_time TIME,
  status ENUM('PENDING','ASSIGNED','CONFIRMED','COMPLETED','CANCELLED'),
  active_flag TINYINT NULL,          -- 1 = active, NULL = cancelled (used by the unique index)
  fee DECIMAL(10,2) NULL,            -- doctor's fee copied at booking/assignment time
  reason VARCHAR(500),
  cancel_reason VARCHAR(255) NULL, cancelled_by FK → users NULL,
  assigned_by FK → users NULL, created_at, updated_at
  UNIQUE uq_doctor_slot (doctor_id, appointment_date, appointment_time, active_flag)
  INDEX (patient_id, appointment_date)
  INDEX (doctor_id, appointment_date)
  INDEX (status)
  INDEX (department_id, status)

appointment_status_history
  id PK, appointment_id FK → appointments, old_status ENUM(...) NULL, new_status ENUM(...),
  changed_by FK → users, note VARCHAR(255) NULL, changed_at DATETIME
  INDEX (appointment_id)

prescriptions
  id PK, appointment_id FK UNIQUE → appointments, diagnosis TEXT,
  medicines TEXT, advice TEXT, follow_up_date DATE NULL, created_at
  -- medicines stays TEXT for now; a prescription_items table is a possible later improvement

contact_messages
  id PK, name VARCHAR(100), email VARCHAR(120), subject VARCHAR(150), message TEXT,
  read_flag BOOLEAN DEFAULT FALSE, created_at

notifications            (Phase 2/3)
  id PK, user_id FK, title, message, read_flag BOOLEAN, created_at

reviews                  (Phase 3)
  id PK, appointment_id FK UNIQUE, rating TINYINT(1-5), comment, created_at
  -- patient and doctor come from the appointment (no duplicated patient_id/doctor_id)
```

Deleting: no hard deletes for users, doctors, departments or appointments. Use `active` / `available` flags.

Seed data (Flyway or a `DataSeeder` in the `dev`/`demo` profile): 1 admin, 6 departments, 8 to 10 doctors with schedules, 3 patients, sample appointments.

**Demo accounts** (for the README):
- Admin: `admin@novacare.dev` / `Admin@123`
- Doctor: `doctor@novacare.dev` / `Doctor@123`
- Patient: `patient@novacare.dev` / `Patient@123`

## 6. REST API (base path `/api/v1`)

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Patient registration |
| POST | `/auth/login` | Public | Returns JWT + user info |
| GET | `/auth/me` | Any logged-in user | Current user |

### Public
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/public/departments` | Public | Active departments |
| GET | `/public/doctors?departmentId=&q=&page=` | Public | Doctor list |
| GET | `/public/doctors/{id}` | Public | Doctor details + schedule |
| GET | `/public/doctors/{id}/slots?date=YYYY-MM-DD` | Public | Free time slots for a date (respects schedule, leave days, existing bookings) |
| POST | `/public/contact` | Public | Contact form message (saved in `contact_messages`) |

### Patient
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/patient/appointments` | PATIENT | Book (with `doctorId` or only `departmentId`) |
| GET | `/patient/appointments?status=&page=` | PATIENT | My appointments |
| PATCH | `/patient/appointments/{id}/cancel` | PATIENT | Cancel (>24h rule) |
| PATCH | `/patient/appointments/{id}/reschedule` | PATIENT | New date/time |
| GET / PUT | `/patient/profile` | PATIENT | Profile |
| GET | `/patient/history` | PATIENT | Completed appointments + prescriptions |

### Doctor
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/doctor/appointments?date=&status=` | DOCTOR | My appointments |
| PATCH | `/doctor/appointments/{id}/confirm` | DOCTOR | ASSIGNED → CONFIRMED |
| PATCH | `/doctor/appointments/{id}/complete` | DOCTOR | CONFIRMED → COMPLETED |
| POST | `/doctor/appointments/{id}/prescription` | DOCTOR | Add/update prescription |
| GET / PUT | `/doctor/schedule` | DOCTOR | View/update own schedule |
| GET / POST / DELETE | `/doctor/leaves[/{id}]` | DOCTOR | Own leave days |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET/POST/PUT/DELETE | `/admin/departments[/{id}]` | ADMIN | Department CRUD (DELETE = deactivate); GET supports `?q=&active=&page=&size=` |
| PATCH | `/admin/departments/{id}/activate` | ADMIN | Activate a deactivated department again |
| GET/POST/PUT/DELETE | `/admin/doctors[/{id}]` | ADMIN | Doctor CRUD + user account (DELETE = soft delete) |
| PUT | `/admin/doctors/{id}/schedule` | ADMIN | Set schedule |
| GET / POST / DELETE | `/admin/doctors/{id}/leaves[/{leaveId}]` | ADMIN | Doctor leave days |
| GET | `/admin/appointments?status=&departmentId=&date=&page=` | ADMIN | All appointments |
| GET | `/admin/appointments/{id}/history` | ADMIN | Status history |
| PATCH | `/admin/appointments/{id}/assign` | ADMIN | Body `{ "doctorId": 5 }`: assign/reassign |
| PATCH | `/admin/appointments/{id}/cancel` | ADMIN | Cancel |
| GET | `/admin/doctors/available?departmentId=&date=&time=` | ADMIN | Doctors free for that slot |
| GET | `/admin/dashboard/stats` | ADMIN | Dashboard numbers + chart data |
| GET | `/admin/patients?q=&page=` | ADMIN | Patient list |
| GET / PATCH | `/admin/contact-messages[/{id}/read]` | ADMIN | Contact messages |

### Error response format (all errors)
```json
{ "timestamp": "2026-12-01T10:15:30", "status": 400, "error": "Bad Request",
  "message": "Doctor is not available at this time", "path": "/api/v1/patient/appointments",
  "fieldErrors": { "date": "must be a future date" } }
```
Status codes: `400` validation / business rule, `401` not logged in, `403` wrong role, `404` not found, `409` conflict (double booking, duplicate email).

## 7. Frontend pages

| Route | Page | Access |
|---|---|---|
| `/` | Landing page | Public |
| `/doctors`, `/doctors/:id` | Doctor list / profile | Public |
| `/login`, `/register` | Auth | Public |
| `/patient` | Dashboard (upcoming appointments) | PATIENT |
| `/patient/book` | Booking wizard (department → doctor → date → slot → confirm) | PATIENT |
| `/patient/appointments`, `/patient/history`, `/patient/profile` | | PATIENT |
| `/doctor` | Today's appointments | DOCTOR |
| `/doctor/appointments/:id` | Appointment details + prescription form | DOCTOR |
| `/doctor/schedule` | Schedule + leave days | DOCTOR |
| `/admin` | Dashboard with charts | ADMIN |
| `/admin/appointments` | Table + "Assign doctor" modal + status history | ADMIN |
| `/admin/doctors`, `/admin/departments`, `/admin/patients`, `/admin/messages` | Management | ADMIN |

UI: see section 7.1. Loading and empty states, toast messages, confirmation dialogs for cancel/delete.

## 7.1 UI design system (modern 2026 look, light green + white)

**Feel:** clean, calm, modern healthcare app. Lots of white space, soft light-green accents, rounded cards, clear big text, very easy to use for patients of any age. No clutter, no heavy gradients, no dark heavy colors.

### Colors (Tailwind v4 `@theme` tokens in `src/index.css`)
| Token | Hex | Use |
|---|---|---|
| `--color-brand-50` | `#F0FDF4` | page sections, soft backgrounds |
| `--color-brand-100` | `#DCFCE7` | selected items, chips, icon circles |
| `--color-brand-200` | `#BBF7D0` | borders on highlighted cards |
| `--color-brand-400` | `#4ADE80` | decorative accents, illustrations |
| `--color-brand-500` | `#22C55E` | charts, progress, focus ring |
| `--color-brand-600` | `#16A34A` | primary buttons, links |
| `--color-brand-700` | `#15803D` | button hover, green text on white (AA contrast) |
| `--color-brand-900` | `#14532D` | headings on green backgrounds |
| background | `#FFFFFF` | main background |
| surface | `#F8FAF9` | dashboard background behind cards |
| text | `#0F172A` | main text |
| muted text | `#64748B` | secondary text |
| border | `#E5E7EB` | card and input borders |

- Text colour on green backgrounds is always a dark green (`brand-900`), never plain grey.
- Green text on white uses `brand-700` or darker (WCAG AA contrast).
- Status badges (soft background + dark text): PENDING amber, ASSIGNED blue, CONFIRMED indigo, COMPLETED green, CANCELLED red. Never colour only; always show the status word.

### Typography
- Font: **Plus Jakarta Sans** (Google Fonts) for everything; fallback `system-ui`.
- Sizes: body 16px (never below 14px), headings bold 600–700, hero heading large (40–56px desktop, 32px mobile).
- Line height 1.5–1.7, short line lengths for paragraphs.

### Shape & components
- Corners: cards `rounded-2xl` (16px), buttons and inputs `rounded-xl` (12px), badges/pills `rounded-full`.
- Shadows: very soft only (`shadow-sm`, or a light border instead). No heavy drop shadows.
- Buttons: primary = solid `brand-600`, white text; secondary = white with green border; ghost = text only. Min height 44px.
- Inputs: white, 1px border, green focus ring (`brand-500`), label above the field, helper/error text below.
- Navbar: sticky, white with slight transparency and blur on scroll, logo left, links centre, "Book appointment" button right.
- Cards for doctors and departments: icon or photo, name, short info, one clear action.
- Icons: `lucide-react` (clean outline icons, tree-shakable).
- Micro-interactions: hover lift on cards, 150–200 ms transitions, skeleton loaders while data loads. Respect `prefers-reduced-motion`.

### Landing page layout (2026 style)
- Hero: big friendly heading, short subtext, two buttons ("Book appointment", "Find a doctor"), a soft green shape/illustration or doctor image on the right, small trust stats (doctors, departments, patients).
- Departments: bento-style grid of cards with icons.
- Featured doctors: card row (horizontal scroll on mobile).
- How it works: 3 numbered steps with icons.
- Contact: simple form + hospital info card.
- Footer: light green background (`brand-50`), links, contact info.

### Dashboards (patient / doctor / admin)
- Light `surface` background, white cards.
- Desktop: left sidebar with icons + labels; top bar with page title and user menu.
- Top row of stat cards, then main content (tables, lists, charts in green tones).

### Responsive (all devices)
| Device | Width | Layout |
|---|---|---|
| Small phone | 360px+ | single column, bottom navigation bar in dashboards, full-width buttons |
| Phone / large phone | 480px+ | single column, bigger cards |
| Tablet | 768px+ | 2 columns, collapsible sidebar (drawer) |
| Laptop | 1024px+ | fixed sidebar, 3 columns for cards |
| Desktop | 1280px+ | max content width 1280px, centred |

- Mobile-first Tailwind classes (`sm:`, `md:`, `lg:`, `xl:`).
- Tables turn into stacked cards on small screens.
- Modals become bottom sheets on phones.
- Touch targets at least 44 × 44 px; no hover-only actions.
- The booking wizard shows one step per screen on mobile with a progress bar.

### Accessibility & usability
- Keyboard navigation and visible focus ring on every interactive element.
- `alt` text for images, `aria-label` for icon-only buttons.
- Clear error messages next to fields; success toasts after actions.
- Friendly empty states ("No appointments yet" + a button to book).
- Dark mode is **not** required now (possible Phase 3 extra).

## 8. Non-functional requirements
- Passwords hashed with BCrypt; JWT secret and DB credentials from environment variables
- CORS configured for the frontend origin only
- Input validation on every request DTO
- Pagination on all list endpoints
- Indexes as listed in section 5
- Swagger UI at `/swagger-ui.html`
- Unit tests for services (booking rules, assignment, status rules, slot calculation) + integration tests using an H2 in-memory database (`test` profile), including a test that two bookings for the same slot fail
- Spring profiles: `dev` (local MySQL), `demo` (H2 in-memory + seed data, no setup needed — used in Codespaces and for quick tries), `test` (H2 for tests), `prod`
- Runs locally with: MySQL running → `.\mvnw.cmd spring-boot:run` (backend) → `npm run dev` (frontend)

## 9. Deployment on GitHub (GitHub Pages + Demo Mode)

**Why:** GitHub Pages only serves static files (HTML/CSS/JS). It cannot run Spring Boot or MySQL. So the live demo on GitHub Pages runs the React app in **Demo Mode**, where a mock API inside the browser replaces the backend. The full Spring Boot + MySQL code stays in the same repo and runs locally or in Codespaces.

**Live URL:** `https://renuja7.github.io/novacare-hms/`

### Two frontend modes
| Mode | Env | API source | Used for |
|---|---|---|---|
| Real | `VITE_DEMO_MODE=false`, `VITE_API_BASE_URL=http://localhost:8080/api/v1` | Spring Boot backend | Local development, Codespaces |
| Demo | `VITE_DEMO_MODE=true` | Mock API in `src/api/mock/` (seed JSON + `localStorage`) | GitHub Pages live demo |

### Demo Mode rules
- `src/api/index.js` exports the same functions (`login`, `bookAppointment`, `assignDoctor`, ...) and picks the **real** (axios) or **mock** implementation based on `VITE_DEMO_MODE`. Pages never know which one is used.
- The mock API must follow the **same business rules** as the backend: role checks, the status flow and booking rules in section 4 (doctor and patient double booking, valid slot, leave days), the 24-hour cancel rule, and the same error format.
- Seed data in `src/api/mock/seed.js` matches the backend seed (same departments, doctors, demo accounts).
- Data is saved in `localStorage` (wrapped in try/catch) so a visitor's bookings stay after refresh. A **"Reset demo data"** button restores the seed.
- Simulated network delay of 300 to 600 ms so loading states are visible.
- A thin banner on every page: *"Demo Mode — data is stored only in your browser. Run the full Spring Boot backend locally (see README)."*
- The login page shows **one-click demo login buttons** (Admin / Doctor / Patient).
- The mock JWT is a fake token string; never put real secrets in the frontend.

### GitHub Pages technical setup
- `vite.config.js`: `base: '/novacare-hms/'` (repo name)
- React Router: `BrowserRouter basename={import.meta.env.BASE_URL}`, and copy `dist/index.html` to `dist/404.html` after build so page refresh on routes like `/admin/appointments` works on GitHub Pages. (`HashRouter` is an acceptable fallback.)
- Images and assets are loaded with paths relative to `import.meta.env.BASE_URL`.
- Workflow `.github/workflows/deploy-pages.yml`:
  - trigger: push to `main` (paths `frontend/**`) + manual `workflow_dispatch`
  - steps: checkout → setup Node 24 → `npm ci` → `npm run build` with `VITE_DEMO_MODE=true` → copy `index.html` to `404.html` → `actions/upload-pages-artifact` (path `frontend/dist`) → `actions/deploy-pages`
  - permissions: `pages: write`, `id-token: write`, `contents: read`
- One-time repo setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**

### Optional later: real backend online
If a fully live backend is wanted later, the Spring Boot API can be hosted on a free/cheap cloud host with a hosted MySQL, and the GitHub Pages build switches to `VITE_DEMO_MODE=false` with `VITE_API_BASE_URL` pointing to it (CORS must allow `https://renuja7.github.io`). This is not part of the main plan.
