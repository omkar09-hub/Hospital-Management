# 🏥 Hospital Management System

A full-stack Hospital Management System built with **Spring Boot**, **React.js**, and **MySQL** — featuring role-based authentication, patient & doctor management, appointment booking, prescriptions, and billing.

---

## 📸 Screenshots

### 🔐 Login Page
![Login](screenshots/login.png)

### 📊 Dashboard
![Dashboard](screenshots/dashboard.png)

### 👥 Patient Management
![Patients](screenshots/patients.png)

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

## ⚙️ Setup & Run

### Prerequisites
- Java 8+
- Maven 3.6+
- MySQL 8
- Node.js 16+

### 1. Database
Update your MySQL password in:
```
hospital-backend/src/main/resources/application.properties
```
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### 2. Run Backend
```bash
cd hospital-backend
mvn spring-boot:run
```
Runs on → **http://localhost:8080**

### 3. Run Frontend
```bash
cd hospital-frontend
npm install
npm start
```
Opens at → **http://localhost:3000**

---

## 🔑 Default Login
| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | ADMIN |

---

## 📁 Project Structure
```
Hospital management/
├── hospital-backend/                  # Spring Boot API
│   └── src/main/java/com/hospital/
│       ├── controller/                # REST Controllers
│       ├── model/                     # JPA Entities
│       ├── repository/                # Spring Data Repos
│       ├── security/                  # JWT Auth
│       └── config/                    # Security Config
│
├── hospital-frontend/                 # React App
│   └── src/
│       ├── pages/                     # All UI Pages
│       ├── components/                # Layout, Sidebar
│       ├── context/                   # Auth Context
│       └── services/                  # Axios API client
│
└── screenshots/                       # App Screenshots
```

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

---

## 👨‍💻 Author
**Omkar** — [GitHub](https://github.com/omkar09-hub)
