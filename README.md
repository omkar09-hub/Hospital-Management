# 🏥 Hospital Management System

A full-stack Hospital Management System built with **Spring Boot**, **React.js**, and **MySQL**.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 2.7, Spring Security, Spring Data JPA |
| Frontend | React 18, MUI v5, React Router v6 |
| Database | MySQL 8 |
| Auth | JWT (JSON Web Tokens) |

---

## ✨ Features

- 🔐 **Role-based Authentication** — Admin, Doctor, Receptionist, Patient
- 👥 **Patient Management** — Register, update, search patients
- 🩺 **Doctor Management** — Add doctors with specialization & availability
- 📅 **Appointment Booking** — Schedule, confirm, cancel appointments
- 💊 **Prescriptions** — Create and view prescriptions with medicine items
- 💳 **Billing** — Generate bills, record payments, track payment status
- 📊 **Dashboard** — Real-time stats: patients, appointments, revenue

---

## ⚙️ Setup

### Prerequisites
- Java 8+
- Maven 3.6+
- MySQL 8
- Node.js 16+

### 1. Database
MySQL database `hospital_db` is auto-created on first run.

Update credentials in `hospital-backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=your_password
```

### 2. Backend
```bash
cd hospital-backend
mvn spring-boot:run
# Runs on http://localhost:8080
```

### 3. Frontend
```bash
cd hospital-frontend
npm install
npm start
# Runs on http://localhost:3000
```

---

## 🔑 Default Login
| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | ADMIN |

---

## 📁 Project Structure
```
Hospital management/
├── hospital-backend/          # Spring Boot API
│   ├── src/main/java/com/hospital/
│   │   ├── controller/        # REST Controllers
│   │   ├── model/             # JPA Entities
│   │   ├── repository/        # Spring Data Repos
│   │   ├── security/          # JWT Auth
│   │   └── config/            # Security Config
│   └── src/main/resources/
│       └── application.properties
└── hospital-frontend/         # React App
    └── src/
        ├── pages/             # Dashboard, Patients, Doctors, etc.
        ├── components/        # Layout, Sidebar
        ├── context/           # Auth Context
        └── services/          # Axios API client
```

---

## 📸 Screenshots

> Add screenshots to the `/screenshots` folder to display them here.

| Login | Dashboard |
|-------|-----------|
| ![Login](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Patients | Doctors |
|----------|---------|
| ![Patients](screenshots/patients.png) | ![Doctors](screenshots/doctors.png) |

| Appointments | Billing |
|-------------|---------|
| ![Appointments](screenshots/appointments.png) | ![Billing](screenshots/billing.png) |

---

## 🌐 API Endpoints

| Module | Endpoint |
|--------|----------|
| Auth | `POST /api/auth/login` |
| Patients | `GET/POST/PUT/DELETE /api/patients` |
| Doctors | `GET/POST/PUT/DELETE /api/doctors` |
| Appointments | `GET/POST/PUT /api/appointments` |
| Prescriptions | `GET/POST /api/prescriptions` |
| Billing | `GET/POST/PATCH /api/bills` |
| Dashboard | `GET /api/dashboard/stats` |
