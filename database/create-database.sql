-- ============================================================
-- NovaCare HMS - local MySQL 8 setup
-- ------------------------------------------------------------
-- Run ONCE as the MySQL root user (MySQL Workbench or CLI).
-- Creates the database and a dedicated application user.
-- Tables are NOT created here: Flyway creates them when the
-- backend starts (backend/src/main/resources/db/migration).
--
-- The password below is for LOCAL development only and matches
-- the default in application-dev.yml. If you change it, set the
-- DB_PASSWORD environment variable to the same value.
-- Never reuse this password on a real server.
-- ============================================================

-- 1. Database (utf8mb4 = full Unicode, including Sinhala and emoji)
CREATE DATABASE IF NOT EXISTS novacare_hms
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- 2. Application user (can only connect from this machine)
CREATE USER IF NOT EXISTS 'novacare'@'localhost'
    IDENTIFIED BY 'Novacare@Local1';

-- If the user already existed, make sure the password is the expected one
ALTER USER 'novacare'@'localhost' IDENTIFIED BY 'Novacare@Local1';

-- 3. Least privilege: full access to novacare_hms only, nothing else
GRANT ALL PRIVILEGES ON novacare_hms.* TO 'novacare'@'localhost';

FLUSH PRIVILEGES;

-- 4. Check
SHOW DATABASES LIKE 'novacare_hms';
SHOW GRANTS FOR 'novacare'@'localhost';
