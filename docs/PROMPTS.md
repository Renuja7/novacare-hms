# NovaCare HMS — Claude Code prompts (step by step)

**Kohomada use karanne:**
1. VS Code eken `novacare-hms` folder eka open karanna.
2. Claude Code panel eka open karanna (Claude icon eka, nathnam `Ctrl + Esc`).
3. Pahala thiyena prompts **ekin eka** copy karala paste karanna. Ekak iwara wela, run karala, wada karanawa kiyala balala, commit karala witharak ilanga eka danna.
4. Error ekak awoth error eka copy karala Claude Code ekata danna: `I got this error: ...`
5. Step ekak iwara unama `docs/ROADMAP-AND-CONVENTIONS.md` eke checkbox eka `[x]` karanna.

Claude Code eka `CLAUDE.md` eka automatically read karanawa, e nisa hama prompt ekatama rules liyanna ona na.

---

## Phase 0: Setup

### 0.1 Tools check (oyama karanna, prompt ekak na)
VS Code terminal eke: `java -version` (21), `node -v` (24.x), `git --version`, MySQL Workbench open wenawada.

### 0.2 Repo base files
```
Read CLAUDE.md and the files in docs/. Then do step 0.2 of the roadmap:
initialize a git repository in this folder, and create .gitignore (Java/Maven, Node/Vite,
IDE files, .env files), LICENSE (MIT, 2026, Renuja Nilaweera), a short README.md placeholder
and a root .env.example. Do not create the backend or frontend yet.
Then tell me how to create the GitHub repo "novacare-hms" and push this first commit.
```

### 0.3 Backend project
**Oyama karanna (Claude Code ta Spring Initializr ekata yanna ba):**
`Ctrl + Shift + P` → **Spring Initializr: Create a Maven Project** → Spring Boot **4.0.x** → Java → Group `com.novacare` → Artifact `backend` → Jar → Java **21** → dependencies: Spring Web, Spring Security, Spring Data JPA, Validation, MySQL Driver, Flyway Migration, Lombok, Spring Boot Actuator, H2 Database → save location: `novacare-hms` folder.

Ita passe:
```
I created the Spring Boot project in the backend/ folder with Spring Initializr.
Do step 0.3: rename the base package to com.novacare.hms and the main class to
HmsApplication, add springdoc-openapi and jjwt dependencies to pom.xml (tell me why each one),
create the empty feature packages from the roadmap structure, and replace
application.properties with application.yml, application-dev.yml, application-demo.yml,
application-test.yml and application-prod.yml as described in the spec
(DB settings from environment variables with local defaults). Create the empty
src/main/resources/db/migration folder.
```

### 0.4 Frontend project
```
Do step 0.4: create the React frontend in frontend/ with Vite (React template),
install react-router-dom, axios, recharts, tailwindcss and @tailwindcss/vite,
configure Tailwind v4 and set base '/novacare-hms/' in vite.config.js.
Create the src folder structure from the roadmap (api/real, api/mock, context,
components, layouts, pages/public, pages/auth, pages/patient, pages/doctor,
pages/admin, hooks, utils) and frontend/.env.example with VITE_API_BASE_URL and VITE_DEMO_MODE.
Set up the design system from section 7.1 of the spec: brand-* colour tokens in
@theme in index.css, the Plus Jakarta Sans font, and install lucide-react.
Keep App.jsx as a simple "NovaCare HMS" page that shows the colours and a sample button.
```

### 0.5 Database + first run
```
Do step 0.5: create database/create-database.sql (database novacare_hms, utf8mb4,
user novacare with a local password). Then give me the exact steps to run it in
MySQL Workbench, start the backend with the dev profile and start the frontend.
Explain what I should see if everything works.
```

---

## Phase 1: Core backend

### 1.1 Entities + V1 migration
```
Do step 1.1: create the JPA entities and enums for all tables in section 5 of
docs/PROJECT-SPEC.md (except notifications and reviews), and Flyway V1__init.sql with
all tables, foreign keys, the uq_doctor_slot unique index with active_flag, and the
other indexes. Use ddl-auto=validate so Hibernate checks the entities match the SQL.
Show me the plan first.
```

### 1.2 Error handling
```
Do step 1.2: create ApiError, the custom exceptions (ResourceNotFoundException,
BusinessRuleException, ConflictException) and GlobalExceptionHandler, returning the
error format in section 6 of the spec. Map DataIntegrityViolationException on
uq_doctor_slot to 409 Conflict.
```

### 1.3 Auth + security
```
Do step 1.3: JWT authentication (register patient, login, me), BCrypt password hashing,
JwtService, JwtAuthFilter, SecurityConfig with role rules for /api/v1/public,
/patient, /doctor and /admin, and CORS from CORS_ALLOWED_ORIGINS. JWT secret from
the JWT_SECRET environment variable.
```

### 1.4 Departments
```
Do step 1.4: departments admin CRUD (delete = deactivate) and the public departments
endpoint, with DTOs, validation and pagination.
```

### 1.5 Doctors, schedules, leave days, slots
```
Do step 1.5: doctor admin CRUD (creates a DOCTOR user, soft delete), schedules
(one row per day), leave days (admin and doctor endpoints), public doctor list/details,
and SlotService that returns free slots for a date (schedule, slot boundaries,
leave days, existing active appointments). Add unit tests for SlotService.
```

### 1.6 Booking
```
Do step 1.6: patient booking (specific doctor or department only) following all
booking rules in section 4 of the spec, the fee snapshot, active_flag handling and
status history. Add unit tests for every booking rule, including doctor double
booking and patient double booking.
```

### 1.7 Admin assign
```
Do step 1.7: admin appointments list with filters, assign/reassign doctor following
booking rule 4, the available-doctors endpoint, admin cancel, and the history endpoint.
Add unit tests.
```

### 1.8 Doctor actions
```
Do step 1.8: doctor appointments list, confirm and complete, with the status rules
from section 4 (only the assigned doctor, correct current status), writing status history.
Add unit tests for the status rules.
```

### 1.9 Contact, seed, Swagger
```
Do step 1.9: contact messages (public POST, admin list/mark read), a DataSeeder for
the dev and demo profiles with the seed data and demo accounts from the spec, and
Swagger UI with JWT "Authorize" support. Tell me how to test the whole booking flow in Swagger.
```

---

## Phase 1: Core frontend

### 1.10 API layer + auth
```
Do step 1.10: src/api/index.js that switches between real/ (axios with JWT interceptor
and 401 logout) and mock/ based on VITE_DEMO_MODE, AuthContext, ProtectedRoute with
role checks, PublicLayout and DashboardLayout (sidebar on desktop, drawer on tablet,
bottom navigation on phones, as in section 7.1 of the spec), shared UI components
(Button, Input, Modal, Table, StatusBadge, Skeleton, EmptyState, StatCard), and the router with
basename import.meta.env.BASE_URL. Start mock/ with seed.js and mockDb.js (localStorage
with try/catch) and the auth functions only.
```

### 1.11 Landing page
```
Do step 1.11: build the public landing page following "Landing page layout" and the
design system in section 7.1 of the spec: modern 2026 look, light green + white,
sticky blurred navbar, hero with two buttons and trust stats, bento department grid,
featured doctors, How it works, contact form, light green footer. Fully responsive
from 360px phones to desktop. Use the API layer for departments, doctors and the contact form.
```

### 1.12 Login / Register
```
Do step 1.12: login and register pages with validation, error messages, and
one-click demo login buttons (Admin / Doctor / Patient) shown in Demo Mode.
Redirect each role to its dashboard.
```

### 1.13 Patient booking
```
Do step 1.13: patient dashboard, the booking wizard (department → doctor or
"any doctor" → date → slot → confirm) and My appointments, with real and mock
API functions. The mock must follow the same booking rules as the backend.
```

### 1.14 Admin appointments
```
Do step 1.14: admin appointments table with filters and pagination, the Assign doctor
modal (shows only available doctors), cancel with confirmation, and the status
history view. Real + mock API functions.
```

### 1.15 Admin doctors & departments
```
Do step 1.15: admin pages for departments, doctors (with schedule editor and leave
days), patients and contact messages. Real + mock API functions.
```

### 1.16 Doctor dashboard
```
Do step 1.16: doctor dashboard (today's appointments, upcoming list, confirm/complete)
and the schedule + leave days page. Real + mock API functions.
```

---

## Phase 1: DevOps

### 1.17 Demo profile
```
Do step 1.17: make the demo Spring profile work with H2 in-memory, Flyway and the
seed data, plus the H2 console, so the backend runs without MySQL.
```

### 1.18 CI
```
Do step 1.18: create .github/workflows/ci.yml with a backend job (Java 21, ./mvnw -B verify)
and a frontend job (Node 24, npm ci, npm run lint, npm run build). Explain each part to me
because I am learning DevOps.
```

### 1.19 Codespaces
```
Do step 1.19: create .devcontainer/devcontainer.json (Java 21 + Node 24 features,
no Docker features, ports 5173 and 8080, postCreateCommand npm install) and explain
how to run the project in Codespaces with the demo profile.
```

### 1.20 Demo Mode finish
```
Do step 1.20: finish the mock API for Demo Mode: all functions used by the pages,
same business rules and error format as the backend, 300-600 ms delay, the demo banner
and a "Reset demo data" button. Check every page works with VITE_DEMO_MODE=true.
```

### 1.21 GitHub Pages
```
Do step 1.21: create .github/workflows/deploy-pages.yml as described in section 9 of
the spec (build with VITE_DEMO_MODE=true, copy index.html to 404.html, deploy with
actions/deploy-pages), and tell me the one-time GitHub settings I must change.
```

### 1.22 README
```
Do step 1.22: write README v1 following section 6 of docs/ROADMAP-AND-CONVENTIONS.md,
with the Live Demo link, badges, quick start for Windows, demo accounts, and a Mermaid
ER diagram of the database. Leave placeholders for screenshots.
```

---

## Phase 2 (Phase 1 iwara unama)
```
Phase 1 is finished. Read the Phase 2 list in the roadmap and give me a plan to build
it one step at a time, then start with prescriptions + patient history.
```

## Useful prompts anytime
- `Explain what this file does in Sinhala-English: <file path>`
- `Review my last changes for bugs and security issues.`
- `Write unit tests for <class name>.`
- `Update docs/PROJECT-SPEC.md because I want to change: ...`
- `Give me a commit message for the current changes.`
