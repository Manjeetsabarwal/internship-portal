# 🎓 InternSphere

### A Full-Stack Student Internship Portal

InternSphere is a modern full-stack internship management platform that connects students with internship opportunities while providing administrators with powerful tools to manage internships, applications, and student activity.

Built using **React**, **Spring Boot**, and **PostgreSQL**, the platform streamlines the internship application process through a secure, responsive, and role-based system.

## Current portal access

> Deployment note: this build is PostgreSQL-only. The root `internship_portal_db.sql` file is a legacy MySQL export from the source repository and is not used by Spring Boot or Docker Compose. Use the PostgreSQL container and Hibernate schema migration shown below.

- Student registration: `/register`
- Student login: `/login`
- Admin login: `/admin/login`
- Instructor login: `/instructor/login`

Set `ADMIN_EMAIL`/`ADMIN_PASSWORD` and `INSTRUCTOR_EMAIL`/`INSTRUCTOR_PASSWORD` in the deployment environment to seed the staff accounts. Passwords are stored as BCrypt hashes.

The LNMU catalog is seeded from the CRIT college list. Selecting **Lalit Narayan Mithila University** loads all 83 listed colleges; **Other** remains available for manual university/college entry.

---

## 🌐 Live Demo

**Frontend:**  
[https://student-internship-portal.vercel.app/](https://student-internship-portal.vercel.app/)

**Backend API:**  
[https://internsphere-se2d.onrender.com](https://internsphere-se2d.onrender.com)

---

# 📸 Screenshots

## 🏠 Landing Page

![Landing Page](screenshots/landing-page.png)

---

## 👨‍🎓 Student Dashboard

![Student Dashboard](screenshots/student-dashboard.png)

---

## 💼 Browse Internships

![Browse Internships](screenshots/browse-internships.png)

---

## 📄 Internship Details

![Internship Details](screenshots/internship-details.png)

---

## 👤 Student Profile

![Student Profile](screenshots/profile.png)

---

## 🔔 Notifications

![Notifications](screenshots/notification.png)

---

## 👨‍💼 Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

---

## 📋 Manage Internships

![Manage Internships](screenshots/manage-internships.png)
---

# ✨ Project Highlights

- 🔐 JWT Authentication & Role-Based Authorization
- 🎓 Student & Admin Portals
- 📄 Resume Upload
- 💼 Internship Search & Filtering
- ❤️ Save & Apply for Internships
- 📋 Application Tracking
- 🔔 Notification System
- 📧 Email Notifications
- 📊 Admin Dashboard
- 📱 Fully Responsive Design
- ☁ Production Deployment
- ⚡ REST API Architecture

---

# 📖 Project Overview

InternSphere simplifies the internship discovery and application process through a centralized platform.

The application provides three user experiences:

## 🌍 Public Users

Visitors can:

- Browse internships
- Search internships
- Filter internships
- View internship details
- Learn about the portal
- Contact support

Registration is required before applying.

---

## 👨‍🎓 Student Portal

Students can:

- Register & Login
- Create and manage their profile
- Upload resumes
- Browse internships
- Search & filter internships
- View internship details
- Save internships
- Apply for internships
- Prevent duplicate applications
- Track application status
- View submitted applications
- Receive portal notifications
- Receive email updates
- Manage profile settings
- Change password

---

## 👨‍💼 Admin Portal

Administrators can:

- Login securely
- Access Admin Dashboard
- View dashboard statistics
- Create internships
- Edit internships
- Delete internships
- Manage students
- View student details
- View uploaded resumes
- Review internship applications
- Update application status
- Generate notifications
- Send email updates
- Manage profile
- Configure portal settings

---

# 🚀 Features

## Public Features

- Responsive Landing Page
- Internship Browsing
- Internship Search
- Internship Filtering
- Internship Details
- About Page
- Contact Support
- Authentication

---

## Student Features

- Student Registration
- Secure Login
- Dashboard
- Profile Management
- Resume Upload
- Browse Internships
- Save Internships
- Apply for Internships
- Duplicate Application Prevention
- Application Tracking
- Notifications
- Email Updates
- Settings
- Password Management

---

## Admin Features

- Admin Authentication
- Dashboard Analytics
- Internship Management
- Student Management
- Resume Viewing
- Application Management
- Status Updates
- Notification Management
- Email Notifications
- Portal Configuration

---

# 📊 Application Workflow

Student Registration

↓

Student Login

↓

Complete Profile

↓

Upload Resume

↓

Browse Internships

↓

Save / Apply

↓

Application Submitted

↓

Admin Reviews Application

↓

Status Updated

↓

Student Receives Notification & Email

---

# ⚙ Technology Stack

## Frontend

- React.js
- Vite
- JavaScript
- React Router
- Axios
- Tailwind CSS
- Lucide React

---

## Backend

- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- REST APIs
- Maven
- Java Mail Sender
- Thymeleaf

---

## Database

- PostgreSQL 16 (the application does not use MySQL)

---

## File Storage

- Cloudinary

---

## Development Tools

- Git
- GitHub
- VS Code
- Postman
- psql / pgAdmin

---

# 🏗 System Architecture

```
React + Vite
        │
        │ REST APIs
        ▼
Spring Boot Backend
        │
        ▼
PostgreSQL Database
        │
        ▼
Cloudinary (Resume Storage)
```

---

# 📁 Project Structure

```
internship-assessment/
│
├── backend/
│   ├── src/
│   ├── pom.xml
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── ...
│
├── internship_portal_db.sql
│
└── README.md
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone [https://github.com/shriyakushte28-lgtm/student-internship-portal.git](https://github.com/shriyakushte28-lgtm/student-internship-portal.git)
```

---

## Backend

```bash
cd backend

mvn clean install

mvn spring-boot:run
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🔐 Environment Variables

## Frontend

```env
VITE_API_URL=[https://internsphere-se2d.onrender.com/api](https://internsphere-se2d.onrender.com)

---

## Backend

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/internship_portal
SPRING_DATASOURCE_USERNAME=internship
SPRING_DATASOURCE_PASSWORD=change-this-password

MAIL_USERNAME=shriyakushte28@gmail.com
MAIL_PASSWORD=sree ahkf suts ntws

CLOUDINARY_CLOUD_NAME=dpbgokblh
CLOUDINARY_API_KEY=442677188457656
CLOUDINARY_API_SECRET=_n6zpxwPDArspkZM4aucCpOmC28
```

---

# 📌 Application Status Workflow

Applications move through the following stages:

- Pending
- Shortlisted
- Accepted
- Rejected

Students receive updates through:

- Portal Notifications
- Email Notifications

---

# 📱 Responsive Design

The application is optimized for:

- 📱 Mobile
- 📲 Tablet
- 💻 Laptop
- 🖥 Desktop

---

# 🚀 Deployment

| Service | Platform |
|----------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | PostgreSQL 16 |

---

# 🔮 Future Enhancements

- Companies Dashboard
- Company Logo Upload
- Student Profile Photo
- Dynamic Education History
- Project Portfolio Section
- Certifications
- Experience Management
- Employer Portal
- Advanced Analytics
- Resume Builder
- Interview Scheduling

---

# 👩‍💻 Author

**Shriya Kushte**

GitHub:
[ (https://github.com/shriyakushte28-lgtm)](https://github.com/shriyakushte28-lgtm/student-internship-portal.git)

LinkedIn:  
https://www.linkedin.com/in/shriya-kushte-211518376
utm_source=share_via&utm_content=profile&utm_medium=member_android

---

# 📄 License

This project is licensed under the **MIT License**.

---

## ⭐ If you found this project interesting, consider giving it a star!
