-- ============================================================
-- NovaCare HMS - V1: initial schema
-- ------------------------------------------------------------
-- Source of truth: docs/PROJECT-SPEC.md, section 5.
-- Runs on MySQL 8 (dev/prod) and on H2 in MySQL mode (demo/test),
-- so only portable SQL is used here.
-- The database default charset is utf8mb4 (see database/create-database.sql).
--
-- NEVER edit this file after it has been applied and pushed.
-- Schema changes go into new files: V2__..., V3__...
-- ============================================================

-- ---------- users ----------
CREATE TABLE users (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone         VARCHAR(20)  NULL,
    role          ENUM('PATIENT', 'DOCTOR', 'ADMIN') NOT NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    DATETIME     NOT NULL,
    updated_at    DATETIME     NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email UNIQUE (email)
);

-- ---------- patient_profiles ----------
CREATE TABLE patient_profiles (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    user_id           BIGINT       NOT NULL,
    date_of_birth     DATE         NULL,
    gender            ENUM('MALE', 'FEMALE', 'OTHER') NULL,
    blood_group       VARCHAR(5)   NULL,
    address           VARCHAR(255) NULL,
    emergency_contact VARCHAR(20)  NULL,
    CONSTRAINT pk_patient_profiles PRIMARY KEY (id),
    CONSTRAINT uq_patient_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_patient_profiles_user FOREIGN KEY (user_id) REFERENCES users (id)
);

-- ---------- departments ----------
CREATE TABLE departments (
    id          BIGINT      NOT NULL AUTO_INCREMENT,
    name        VARCHAR(80) NOT NULL,
    description TEXT        NULL,
    icon        VARCHAR(50) NULL,
    active      BOOLEAN     NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_departments PRIMARY KEY (id),
    CONSTRAINT uq_departments_name UNIQUE (name)
);

-- ---------- doctors ----------
CREATE TABLE doctors (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    user_id          BIGINT        NOT NULL,
    department_id    BIGINT        NOT NULL,
    specialization   VARCHAR(100)  NOT NULL,
    qualifications   VARCHAR(255)  NULL,
    experience_years INT           NOT NULL DEFAULT 0,
    consultation_fee DECIMAL(10, 2) NOT NULL,
    bio              TEXT          NULL,
    photo_url        VARCHAR(255)  NULL,
    available        BOOLEAN       NOT NULL DEFAULT TRUE,
    CONSTRAINT pk_doctors PRIMARY KEY (id),
    CONSTRAINT uq_doctors_user UNIQUE (user_id),
    CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_doctors_department FOREIGN KEY (department_id) REFERENCES departments (id),
    CONSTRAINT chk_doctors_experience CHECK (experience_years >= 0),
    CONSTRAINT chk_doctors_fee CHECK (consultation_fee >= 0)
);

-- ---------- doctor_schedules (one row per doctor per weekday) ----------
CREATE TABLE doctor_schedules (
    id           BIGINT NOT NULL AUTO_INCREMENT,
    doctor_id    BIGINT NOT NULL,
    day_of_week  ENUM('MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN') NOT NULL,
    start_time   TIME   NOT NULL,
    end_time     TIME   NOT NULL,
    slot_minutes INT    NOT NULL,
    CONSTRAINT pk_doctor_schedules PRIMARY KEY (id),
    CONSTRAINT uq_doctor_schedules_doctor_day UNIQUE (doctor_id, day_of_week),
    CONSTRAINT fk_doctor_schedules_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id),
    CONSTRAINT chk_doctor_schedules_time CHECK (end_time > start_time),
    CONSTRAINT chk_doctor_schedules_slot CHECK (slot_minutes BETWEEN 5 AND 240)
);

-- ---------- doctor_leaves ----------
CREATE TABLE doctor_leaves (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    doctor_id  BIGINT       NOT NULL,
    leave_date DATE         NOT NULL,
    reason     VARCHAR(255) NULL,
    created_at DATETIME     NOT NULL,
    CONSTRAINT pk_doctor_leaves PRIMARY KEY (id),
    CONSTRAINT uq_doctor_leaves_doctor_date UNIQUE (doctor_id, leave_date),
    CONSTRAINT fk_doctor_leaves_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id)
);

-- ---------- appointments ----------
-- active_flag: 1 = active, NULL = cancelled.
-- uq_doctor_slot blocks two active bookings for the same doctor/date/time,
-- while many cancelled rows (NULL) for the same slot are allowed.
CREATE TABLE appointments (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    patient_id       BIGINT        NOT NULL,
    doctor_id        BIGINT        NULL,
    department_id    BIGINT        NOT NULL,
    appointment_date DATE          NOT NULL,
    appointment_time TIME          NOT NULL,
    status           ENUM('PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL,
    active_flag      TINYINT       NULL,
    fee              DECIMAL(10, 2) NULL,
    reason           VARCHAR(500)  NULL,
    cancel_reason    VARCHAR(255)  NULL,
    cancelled_by     BIGINT        NULL,
    assigned_by      BIGINT        NULL,
    created_at       DATETIME      NOT NULL,
    updated_at       DATETIME      NOT NULL,
    CONSTRAINT pk_appointments PRIMARY KEY (id),
    CONSTRAINT uq_doctor_slot UNIQUE (doctor_id, appointment_date, appointment_time, active_flag),
    CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES users (id),
    CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id),
    CONSTRAINT fk_appointments_department FOREIGN KEY (department_id) REFERENCES departments (id),
    CONSTRAINT fk_appointments_cancelled_by FOREIGN KEY (cancelled_by) REFERENCES users (id),
    CONSTRAINT fk_appointments_assigned_by FOREIGN KEY (assigned_by) REFERENCES users (id),
    CONSTRAINT chk_appointments_active_flag CHECK (active_flag = 1),
    CONSTRAINT chk_appointments_fee CHECK (fee >= 0)
);

CREATE INDEX idx_appointments_patient_date ON appointments (patient_id, appointment_date);
CREATE INDEX idx_appointments_doctor_date ON appointments (doctor_id, appointment_date);
CREATE INDEX idx_appointments_status ON appointments (status);
CREATE INDEX idx_appointments_department_status ON appointments (department_id, status);

-- ---------- appointment_status_history ----------
CREATE TABLE appointment_status_history (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    appointment_id BIGINT       NOT NULL,
    old_status     ENUM('PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NULL,
    new_status     ENUM('PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL,
    changed_by     BIGINT       NOT NULL,
    note           VARCHAR(255) NULL,
    changed_at     DATETIME     NOT NULL,
    CONSTRAINT pk_appointment_status_history PRIMARY KEY (id),
    CONSTRAINT fk_status_history_appointment FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    CONSTRAINT fk_status_history_changed_by FOREIGN KEY (changed_by) REFERENCES users (id)
);

CREATE INDEX idx_status_history_appointment ON appointment_status_history (appointment_id);

-- ---------- prescriptions ----------
CREATE TABLE prescriptions (
    id             BIGINT   NOT NULL AUTO_INCREMENT,
    appointment_id BIGINT   NOT NULL,
    diagnosis      TEXT     NOT NULL,
    medicines      TEXT     NULL,
    advice         TEXT     NULL,
    follow_up_date DATE     NULL,
    created_at     DATETIME NOT NULL,
    CONSTRAINT pk_prescriptions PRIMARY KEY (id),
    CONSTRAINT uq_prescriptions_appointment UNIQUE (appointment_id),
    CONSTRAINT fk_prescriptions_appointment FOREIGN KEY (appointment_id) REFERENCES appointments (id)
);

-- ---------- contact_messages ----------
CREATE TABLE contact_messages (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(120) NOT NULL,
    subject    VARCHAR(150) NOT NULL,
    message    TEXT         NOT NULL,
    read_flag  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at DATETIME     NOT NULL,
    CONSTRAINT pk_contact_messages PRIMARY KEY (id)
);
