# NovaCare HMS — Roadmap, Structure & Conventions

## 1. Repository structure (monorepo)

```
novacare-hms/
├── CLAUDE.md                # rules for Claude Code
├── backend/
│   ├── src/main/java/com/novacare/hms/
│   │   ├── HmsApplication.java
│   │   ├── config/          # SecurityConfig, CorsConfig, OpenApiConfig, DataSeeder
│   │   ├── security/        # JwtService, JwtAuthFilter, UserDetailsServiceImpl
│   │   ├── common/          # BaseEntity, ApiError, GlobalExceptionHandler, PageResponse
│   │   ├── auth/            # AuthController, AuthService, dto/
│   │   ├── user/            # User, Role, UserRepository, PatientProfile
│   │   ├── department/      # entity, repository, service, controller, dto/
│   │   ├── doctor/          # Doctor, DoctorSchedule, DoctorLeave, ... , SlotService
│   │   ├── appointment/     # Appointment, AppointmentStatus, AppointmentStatusHistory, services, controllers, dto/
│   │   ├── prescription/
│   │   ├── contact/         # ContactMessage
│   │   ├── dashboard/
│   │   └── notification/    # Phase 2
│   ├── src/main/resources/
│   │   ├── application.yml, application-dev.yml, application-demo.yml, application-test.yml, application-prod.yml
│   │   └── db/migration/    # V1__init.sql, V2__seed.sql ...
│   ├── src/test/java/...
│   ├── mvnw, mvnw.cmd       # Maven wrapper (no global Maven needed)
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/             # index.js picks real or mock; real/ (axios) and mock/ (Demo Mode)
│   │   │   ├── real/        # axios instance + interceptors, per-module API files
│   │   │   └── mock/        # seed.js, mockDb.js (localStorage), per-module mock APIs
│   │   ├── context/         # AuthContext
│   │   ├── components/      # Navbar, Footer, ProtectedRoute, Modal, Table, StatusBadge...
│   │   ├── layouts/         # PublicLayout, DashboardLayout (sidebar)
│   │   ├── pages/           # public/, auth/, patient/, doctor/, admin/
│   │   ├── hooks/
│   │   └── utils/
│   ├── .env.example         # VITE_API_BASE_URL, VITE_DEMO_MODE
│   └── package.json
├── ai-service/              # Phase 3 (optional): FastAPI symptom checker
├── docs/
│   ├── PROJECT-SPEC.md
│   ├── ROADMAP-AND-CONVENTIONS.md
│   ├── PROMPTS.md
│   ├── screenshots/
│   └── architecture.png
├── .devcontainer/devcontainer.json
├── .github/workflows/
│   ├── ci.yml               # build + test on every push/PR
│   └── deploy-pages.yml     # deploy frontend (Demo Mode) to GitHub Pages
├── database/
│   └── create-database.sql  # CREATE DATABASE novacare_hms + user
├── .env.example
├── .gitignore
├── LICENSE                  # MIT
└── README.md
```

## 2. Roadmap (one step at a time; prompts for each step are in `docs/PROMPTS.md`)

### Phase 0: Setup
- [ ] 0.1 Install Java 21, Node 24 LTS, Git, MySQL 8 + Workbench, VS Code + Claude Code
- [ ] 0.2 Git repo + GitHub repo `novacare-hms`, `.gitignore`, `LICENSE`, `README.md`
- [ ] 0.3 Backend: Spring Boot 3.5 project from Spring Initializr (Web, Security, JPA, Validation, MySQL, Flyway, Lombok, Actuator, H2) with Maven wrapper
- [ ] 0.4 Frontend: Vite + React + Tailwind v4 + React Router + Axios
- [ ] 0.5 `database/create-database.sql`, `.env.example` files, `application-dev.yml` reading env variables; backend + frontend start successfully

### Phase 1: Core backend
- [ ] 1.1 Entities + Flyway `V1__init.sql` (all tables, unique index `uq_doctor_slot`, indexes)
- [ ] 1.2 Global exception handler + `ApiError`
- [ ] 1.3 JWT auth (register/login/me) + SecurityConfig with role rules
- [ ] 1.4 Departments CRUD + public endpoints
- [ ] 1.5 Doctors CRUD (soft delete) + schedules + leave days + free-slot calculation
- [ ] 1.6 Booking (specific doctor / department only) + all booking rules + fee snapshot
- [ ] 1.7 Admin assign/reassign + available doctors endpoint
- [ ] 1.8 Doctor confirm/complete + status rule validation + status history
- [ ] 1.9 Contact messages, seed data, Swagger, unit tests for appointment rules

### Phase 1: Core frontend
- [ ] 1.10 API layer (`real/` + `mock/` switch with `VITE_DEMO_MODE`), AuthContext, ProtectedRoute, layouts
- [ ] 1.11 Landing page
- [ ] 1.12 Login / Register (+ demo login buttons)
- [ ] 1.13 Patient booking wizard + My appointments
- [ ] 1.14 Admin appointments table + Assign doctor modal + history
- [ ] 1.15 Admin doctors (schedule, leave days) & departments pages
- [ ] 1.16 Doctor dashboard (today's list, confirm/complete)

### Phase 1: DevOps
- [ ] 1.17 `demo` Spring profile (H2 in-memory + seed data) so the backend runs without MySQL
- [ ] 1.18 GitHub Actions CI (backend test, frontend lint + build)
- [ ] 1.19 `.devcontainer` for Codespaces (runs the `demo` profile)
- [ ] 1.20 Mock API for Demo Mode (seed data, same business rules, reset button, demo banner)
- [ ] 1.21 `deploy-pages.yml` + Vite `base` + 404.html fix → live at `https://renuja7.github.io/novacare-hms/`
- [ ] 1.22 README v1 with Live Demo link, screenshots + demo accounts

### Phase 2
- [ ] Prescriptions + patient history
- [ ] Reschedule/cancel with 24h rule
- [ ] Search, filters, pagination in the UI
- [ ] Admin dashboard charts
- [ ] Email notifications (Gmail SMTP; console log in `dev`)
- [ ] Integration tests with H2 (`@SpringBootTest` + `test` profile)

### Phase 3 (choose)
- [ ] AI symptom checker microservice (`ai-service/`, FastAPI, run with `uvicorn` locally)
- [ ] WebSocket notifications
- [ ] Invoice PDF
- [ ] Ratings & reviews
- [ ] (optional) Host the real backend online and connect the GitHub Pages build to it

## 3. Coding conventions

**Backend**
- Package by feature (as above), not by layer
- Controller → Service → Repository; controllers have no business logic
- Request/response **DTOs** (Java records); map with a small mapper class or MapStruct
- `@Valid` on all request bodies; custom exceptions: `ResourceNotFoundException`, `BusinessRuleException`, `ConflictException`
- `@Transactional` on service methods that write data
- Use `LocalDate` / `LocalTime` / `LocalDateTime`; timezone `Asia/Colombo`
- No hard deletes for users, doctors, departments, appointments (use flags)
- Config via `application.yml` + env variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `CORS_ALLOWED_ORIGINS`)

**Frontend**
- Functional components + hooks; one component per file
- All API calls go through `src/api/index.js`; never call axios or the mock directly inside pages
- Every new API function needs **both** a real and a mock implementation
- JWT stored in memory + `localStorage` (with try/catch); axios interceptor adds the `Authorization` header and logs out on 401
- `VITE_API_BASE_URL` and `VITE_DEMO_MODE` env variables
- Reusable components: `Button`, `Input`, `Modal` (bottom sheet on mobile), `Table` (cards on mobile), `StatusBadge`, `Spinner`, `Skeleton`, `EmptyState`, `StatCard`
- UI follows the design system in section 7.1 of `PROJECT-SPEC.md`: light green (`brand-*` tokens) + white, Plus Jakarta Sans, rounded cards, `lucide-react` icons, mobile-first for all devices (360px to desktop)
- Never hard-code hex colours in components; use the Tailwind `@theme` tokens
- Test every page at 360px, 768px, 1024px and 1280px widths (browser DevTools device toolbar)

**Status badge colors:** PENDING = amber, ASSIGNED = blue, CONFIRMED = indigo, COMPLETED = green, CANCELLED = red (soft background + dark text)

## 4. Git conventions
- Branches: `main` (always working), `feature/<name>` (e.g. `feature/admin-assign-doctor`), then merge with a Pull Request
- Conventional Commits:
  - `feat: add doctor assignment endpoint`
  - `fix: prevent double booking on same slot`
  - `test: add appointment service unit tests`
  - `docs: update README with screenshots`
  - `ci: add GitHub Actions workflow`
  - `chore: add maven wrapper and env examples`
- Commit small and often; never commit `.env` or secrets

## 5. DevOps setup details

**No Docker in this project.** Everything runs directly on the machine.

**Local run (3 terminals, Windows):**
1. MySQL 8 running (Windows service / XAMPP), database `novacare_hms` created
2. Backend: `cd backend` → `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"`
3. Frontend: `cd frontend` → `npm install` → `npm run dev`

**Quick try without MySQL:** `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"` (H2 in-memory + seed data; data resets on restart)

**Ports:** frontend `5173` (Vite), backend `8080`, MySQL `3306`, H2 console `/h2-console` (demo profile only)

**GitHub Actions `ci.yml` (on push + PR to main):**
1. `backend` job: setup Java 21 → `./mvnw -B verify` (tests run on H2, `test` profile)
2. `frontend` job: setup Node 24 → `npm ci` → `npm run lint` → `npm run build`

**GitHub Actions `deploy-pages.yml` (on push to main):** build frontend with `VITE_DEMO_MODE=true` → copy `index.html` to `404.html` → upload Pages artifact → deploy. One-time setting: **Settings → Pages → Source: GitHub Actions**. Live URL: `https://renuja7.github.io/novacare-hms/`

**Codespaces (`.devcontainer/devcontainer.json`):** Java 21 + Node 24 features only (no Docker features), forward ports 5173/8080, `postCreateCommand` runs `npm install`, and the README explains: start the backend with the `demo` profile and the frontend with `npm run dev`.

## 6. README must include
1. Project title, one-line description, badges (CI, Pages deploy, license, tech), and a big **🔗 Live Demo** link (GitHub Pages) with a note that it runs in Demo Mode
2. Screenshots / GIF (landing, booking, admin assign, doctor dashboard)
3. Features list (by role)
4. Tech stack + architecture diagram
5. Quick start: prerequisites (Java 21, Node 24, MySQL 8) → create database → run backend → run frontend; plus the "no MySQL" `demo` profile option
6. "Open in GitHub Codespaces" button (runs in demo mode)
7. Demo accounts
8. API docs link (Swagger)
9. Database ER diagram (Mermaid)
10. Roadmap / future improvements
11. Author (name, LinkedIn, GitHub)
