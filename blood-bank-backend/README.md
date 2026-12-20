# Blood Bank Backend

Spring Boot REST API for managing donors, donation records, blood inventory, and patient requests.

## Requirements

- Java 25 or later
- Maven 3.6.3+
- MySQL 8.0 or later

## MySQL setup

Run this in MySQL Workbench or a MySQL client. These tables match the backend entities and the schema shown in the setup screenshots. `donation_batches` is an additional table used to preserve the app's donation-history feature.

```sql
CREATE DATABASE blood_bank CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE blood_bank;

CREATE TABLE admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE donor (
    donor_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    address VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_donation_date DATE
);

CREATE TABLE blood_stock (
    stock_id INT PRIMARY KEY AUTO_INCREMENT,
    blood_group VARCHAR(5) NOT NULL UNIQUE,
    units_available INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE blood_request (
    request_id INT PRIMARY KEY AUTO_INCREMENT,
    patient_name VARCHAR(100) NOT NULL,
    hospital_name VARCHAR(150) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    units_required INT NOT NULL,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    request_status ENUM('Pending', 'Approved', 'Rejected', 'Fulfilled')
        NOT NULL DEFAULT 'Pending',
    rejection_reason VARCHAR(255)
);

CREATE TABLE donation_batches (
    donation_id INT PRIMARY KEY AUTO_INCREMENT,
    donor_id INT NOT NULL,
    units INT NOT NULL,
    donated_at DATE NOT NULL,
    CONSTRAINT fk_donation_batch_donor
        FOREIGN KEY (donor_id) REFERENCES donor(donor_id)
);

CREATE USER 'bloodbank_app'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT ALL PRIVILEGES ON blood_bank.* TO 'bloodbank_app'@'localhost';
```

Optional sample donor and stock data:

```sql
INSERT INTO donor (name, age, gender, blood_group, phone, address)
VALUES
('Rahul Sharma', 25, 'Male', 'A+', '9876543210', 'Mumbai'),
('Priya Patil', 22, 'Female', 'B+', '9876543211', 'Pune'),
('Amit Kumar', 30, 'Male', 'O+', '9876543212', 'Thane'),
('Sneha Gupta', 28, 'Female', 'AB+', '9876543213', 'Navi Mumbai');

INSERT INTO blood_stock (blood_group, units_available)
VALUES
('A+', 10), ('A-', 5), ('B+', 8), ('B-', 4),
('AB+', 6), ('AB-', 3), ('O+', 12), ('O-', 5);

INSERT INTO blood_request
    (patient_name, hospital_name, blood_group, units_required, request_status)
VALUES
('Rohit Verma', 'City Hospital', 'A+', 2, 'Pending'),
('Neha Singh', 'Life Care Hospital', 'O+', 1, 'Approved'),
('Karan Shah', 'General Hospital', 'B+', 3, 'Pending');
```

Blood groups are stored in MySQL as `A+`, `A-`, etc.; the API uses names such as `A_POSITIVE`. The application creates any missing blood-stock rows with zero units on startup.

Do not insert an admin password directly as plain text. The application creates the admin account from environment variables and stores a BCrypt hash in the `password` column.

## Run

For the easiest local setup, first create the `blood_bank` database. From the project root, run `Set-ExecutionPolicy -Scope Process Bypass` and then `.\start-local.ps1`. It prompts for a MySQL account with access to the database (default `root`) and administrator credentials, then opens backend and frontend terminals. Passwords are not saved in the project. On the first run, the configured administrator is created; if that username already exists, use its existing password.

### Run from IntelliJ IDEA

1. Open the `blood-bank-backend` folder (the folder containing `pom.xml`) as a project and reload the Maven project.
2. Set the project SDK and the run configuration JRE to Java 25 or later.
3. Create an **Application** run configuration with main class `com.example.bloodbank.BloodBankApplication`.
4. Add these environment variables to that run configuration. IntelliJ does not inherit variables you set in a separate PowerShell window.

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | `jdbc:mysql://localhost:3306/blood_bank?serverTimezone=UTC` |
   | `DATABASE_USERNAME` | `root` (or your MySQL app account) |
   | `DATABASE_PASSWORD` | Your MySQL password |
   | `ADMIN_USERNAME` | Administrator username to create |
   | `ADMIN_EMAIL` | Administrator email |
   | `ADMIN_PASSWORD` | Administrator password |
   | `JWT_SECRET` | A random secret of at least 32 characters |

5. Confirm MySQL is running and the `blood_bank` database exists, then run the configuration. Look for `Started BloodBankApplication` in the Run output.

Do not commit passwords in a shared IntelliJ run configuration. The datasource URL and fallback username are defined in `src/main/resources/application.properties`; a Hibernate dialect setting cannot fix rejected credentials or an unreachable database.

To run only the backend from this directory, set the database username, password, and administrator credentials, then start the application:

```powershell
$env:DATABASE_USERNAME = "bloodbank_app"
$env:DATABASE_PASSWORD = "your-mysql-password"
$env:ADMIN_USERNAME = "admin"
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-strong-password"
$env:JWT_SECRET = "replace-this-with-a-random-secret-at-least-32-characters"
mvn spring-boot:run
```

The default connection is `jdbc:mysql://localhost:3306/blood_bank`. Override it with `DATABASE_URL` if needed. Hibernate uses `ddl-auto=update` to create or update tables on startup. It does not create the database itself, migrate existing H2 data, or rename tables from a previous schema.

## Authentication

`POST /api/auth/login` accepts `{"username":"admin","password":"..."}` and returns a bearer token. Include it as `Authorization: Bearer <accessToken>` on protected endpoints. Donor registration and blood-request submission are public; all other operations require an admin token.

## API

Blood groups are `A_POSITIVE`, `A_NEGATIVE`, `B_POSITIVE`, `B_NEGATIVE`, `AB_POSITIVE`, `AB_NEGATIVE`, `O_POSITIVE`, and `O_NEGATIVE`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Sign in as administrator |
| POST | `/api/donors` | Public | Register donor |
| GET | `/api/donors?bloodGroup=O_POSITIVE` | Admin | List or filter donors |
| GET, PUT, DELETE | `/api/donors/{id}` | Admin | Read, update, or remove donor |
| GET | `/api/blood-stock` | Admin | View inventory |
| PUT | `/api/blood-stock/{bloodGroup}` | Admin | Set `{"unitsAvailable":10}` |
| GET, POST | `/api/donations` | Admin | List or record donation batch |
| POST | `/api/blood-requests` | Public | Submit a blood request |
| GET | `/api/blood-requests` | Admin | List requests |
| PATCH | `/api/blood-requests/{id}/status?status=APPROVED` | Admin | Approve, fulfill, or reject a request |

Recording a donation adds its units to the donor's blood group inventory. Fulfilling a request checks and deducts inventory within a transaction; requests without sufficient stock remain open.

## Tests

```powershell
mvn test
```
