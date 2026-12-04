# CrimeSight — Criminal Investigation & Biometric Surveillance System

A full-stack **Criminal Investigation, Facial Recognition, and Intelligence Management** platform built with **Java 21**, **Spring Boot 3.5**, **Spring Data JPA**, **MySQL**, and a **React + Vite + Tailwind CSS + shadcn/ui** frontend.

- **Live Frontend:** https://crimesight-frontend.onrender.com
- **Live Backend API:** https://crimesight-backend.onrender.com/api/health
- **Default Demo Investigator:** `admin@crimesight.gov` / `CrimeSight@2026` *(auto-seeded on first startup)*

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Key Features](#key-features)
4. [Project Structure](#project-structure)
5. [Database Schema (MySQL + JPA)](#database-schema-mysql--jpa)
6. [REST API Reference](#rest-api-reference)
7. [Environment Variables](#environment-variables)
8. [Local Development Setup](#local-development-setup)
9. [Running Tests & Production Builds](#running-tests--production-builds)
10. [Cloud Deployment (Render + Aiven MySQL)](#cloud-deployment-render--aiven-mysql)

---

## Architecture Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                   React + Vite + shadcn/ui Frontend                  │
│  • Dark/Light Theme (ThemeContext + CSS Variables)                   │
│  • Client-side 128-D Face Recognition (face-api.js + TensorFlow.js)  │
│  • Axios JWT Interceptor (VITE_API_URL / Vite /api proxy)            │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTPS / REST + Bearer JWT
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│              Java 21 + Spring Boot 3.5.3 REST Backend                │
│  • Spring Security 6 (Stateless JWT Filter + BCrypt)                 │
│  • Spring Data JPA / Hibernate ORM                                   │
│  • DataSeeder (Admin + 16 Criminal Profiles + Sample Detections)     │
│  • Stability AI Integration (Java HttpClient)                        │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ JDBC (SSL)
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       MySQL 8.0 Database                             │
│  • users  • criminals  • criminal_images  • detection_logs           │
│  • device_tokens                                                     │
└──────────────────────────────────────────────────────────────────────┘
```

### How Facial Recognition Works
1. **Model Loading (`frontend/public/models/`)**: On enrollment or detection pages, `face-api.js` loads `TinyFaceDetector`, `FaceLandmark68Net`, and `FaceRecognitionNet` weights directly in the browser.
2. **Biometric Enrollment (`/register-criminal`)**: Investigators capture frames via webcam or upload frontal photos. The browser extracts **128-dimensional facial descriptors** (`Float32Array`) and sends both the images and descriptor vectors to `POST /api/criminals`.
3. **Matching (`/detect` & `/surveillance`)**: The frontend fetches enrolled descriptors from `GET /api/criminals/descriptors`, constructs a `faceapi.FaceMatcher` (Euclidean distance threshold `0.6`), compares incoming image/webcam faces in real time, and logs matches to MySQL via `POST /api/notify/detection` or `POST /api/detections`.

---

## Tech Stack

### Backend
- **Language:** Java 21
- **Framework:** Spring Boot 3.5.3 (`spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-validation`)
- **Database & ORM:** MySQL 8 (`mysql-connector-j`) + Hibernate 6
- **Authentication:** Stateless JWT (`io.jsonwebtoken:jjwt` 0.11.5) + `BCryptPasswordEncoder`
- **Build & Test:** Maven, JUnit 5, Mockito, Spring MockMvc (`@WebMvcTest`)
- **Containerization:** Multi-stage Docker build (`maven:3.9.9-eclipse-temurin-21-alpine` -> `eclipse-temurin:21-jre-alpine`)

### Frontend
- **Framework:** React 18 + Vite 5 + React Router v6
- **Styling & Components:** Tailwind CSS 3, `tailwindcss-animate`, `class-variance-authority`, `clsx`, `tailwind-merge`, Radix UI primitives (`Dialog`, `Select`, `Tabs`, `Label`, `Separator`, `Slot`), and custom **shadcn/ui** components with dark/light theme support
- **AI / Computer Vision:** `face-api.js`, `@tensorflow/tfjs`, `react-webcam`
- **HTTP & Icons:** `axios`, `lucide-react`

---

## Key Features

- **Investigator Authentication (`/login`, `/register`)**: JWT-based sign-in and registration with role (`ADMIN` / `INVESTIGATOR`) and badge number support, automatic 401 session handling, and BCrypt password hashing.
- **Command Dashboard (`/`)**: Real-time MySQL aggregates (`totalCriminals`, risk breakdown, biometric enrollment coverage, total logged detections), recent criminal cards, and a live detection alert feed.
- **Criminal Directory (`/criminals`)**: Debounced search across name, offenses, identification marks, nationality, and status, combined with status/risk filters and a **Grid / Table** view toggle.
- **Subject Enrollment (`/register-criminal`)**: Dual-mode biometric capture (**Webcam Feed** or **Upload Photos**) with automatic 128-D face descriptor extraction and full civil/forensic metadata form.
- **Subject Dossier (`/profile/:id`)**: Multi-image gallery, biometric descriptor badge, inline **Update Case** dialog (`PUT /api/criminals/{id}`), and **Delete** confirmation dialog (`DELETE /api/criminals/{id}` with safe foreign-key detachment of historical `detection_logs`).
- **Facial Image Recognition (`/detect`)**: Drag-and-drop photo matching against enrolled MySQL face descriptors with confidence score badges.
- **Live Video Surveillance (`/surveillance`)**: Real-time webcam bounding-box overlay (`TinyFaceDetector`, 300ms interval), 10-second per-subject notification cooldown, and persistent session/MySQL alert logging.
- **Forensic Sketch AI (`/generate-sketch`)**: Generates 1024×1024 forensic pencil composite portraits from witness descriptions via Stability AI (`stable-diffusion-xl-1024-v1-0`), complete with quick prompt templates and PNG download.
- **Light & Dark Themes**: Persisted `shadcn/ui` Slate/Zinc theme switcher in the header and auth screens.

---

## Project Structure

```text
Criminal Investigation/
├── render.yaml                                 # Render Blueprint (Backend Docker + Frontend Static)
├── .env.example                                # Sample environment configuration
├── backend/
│   ├── Dockerfile                              # Multi-stage Maven + Temurin 21 JRE image
│   ├── .dockerignore
│   ├── pom.xml                                 # Spring Boot 3.5.3 Maven configuration
│   └── src/
│       ├── main/
│       │   ├── java/com/crimesight/
│       │   │   ├── CrimeSightApplication.java
│       │   │   ├── config/
│       │   │   │   ├── DataSeeder.java         # Seeds admin, 16 criminals & sample detections
│       │   │   │   └── SecurityConfig.java     # Stateless JWT security & CORS patterns
│       │   │   ├── controller/                 # Auth, Criminal, Detection, Ai, Notification, Health
│       │   │   ├── dto/                        # Java 21 record request/response DTOs
│       │   │   ├── entity/                     # User, Criminal, DetectionLog, DeviceToken
│       │   │   ├── exception/                  # GlobalExceptionHandler & custom exceptions
│       │   │   ├── repository/                 # Spring Data JPA repositories & JPQL/native queries
│       │   │   ├── security/                   # JwtService, JwtAuthenticationFilter, UserDetailsService
│       │   │   └── service/                    # Business logic & Stability AI HTTP client
│       │   └── resources/
│       │       ├── application.properties
│       │       └── data/criminals.json         # 16 criminal seed profiles
│       └── test/java/com/crimesight/           # Unit & @WebMvcTest MockMvc tests
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js                      # shadcn/ui color tokens & animations
    ├── vite.config.js                          # '@' alias & local /api proxy to port 8080
    ├── public/models/                          # face-api.js pretrained model weights
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css                           # Light & dark shadcn/ui CSS variables
        ├── lib/utils.js                        # cn() className utility
        ├── context/                            # AuthContext, CriminalContext, ThemeContext
        ├── services/                           # api.js, authService, criminalService, aiService, notificationService
        ├── utils/faceapi.js                    # Model loader & FaceMatcher helper
        ├── components/
        │   ├── ui/                             # shadcn/ui primitives (button, card, dialog, select, table, etc.)
        │   ├── Layout.jsx, StatCard.jsx, CriminalCard.jsx, CriminalForm.jsx, ImageUploader.jsx, WebcamCapture.jsx
        └── pages/                              # Dashboard, AllCriminals, CriminalProfile, RegisterCriminal,
                                                # DetectCriminal, VideoSurveillance, GenerateSketch, Login, Register, NotFound
```

---

## Database Schema (MySQL + JPA)

Hibernate (`spring.jpa.hibernate.ddl-auto=update`) automatically manages the relational schema:

| Table | Entity | Purpose |
| :--- | :--- | :--- |
| `users` | `User` | Authorized investigators (`id`, `name`, `email`, `password`, `role`, `badge_number`, timestamps) |
| `criminals` | `Criminal` | Subject profiles, status, risk level, crimes, and JSON-serialized 128-D `face_descriptors` (`LONGTEXT`) |
| `criminal_images` | `@ElementCollection` | Ordered collection of base64/URL photographs linked by `criminal_id` |
| `detection_logs` | `DetectionLog` | Audit log of matches (`criminal_id` nullable FK, `criminal_name`, `location`, `confidence`, `source`, `detected_by_user_id`, `detected_at`) |
| `device_tokens` | `DeviceToken` | Registered push notification tokens linked to `user_id` |

---

## REST API Reference

All routes except `/`, `/api/health`, `/api/auth/login`, `/api/auth/register`, and `/schedule-notification` require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check (`status`, `service`, `timestamp`) |
| `POST` | `/api/auth/register` | Register a new investigator and return JWT |
| `POST` | `/api/auth/login` | Authenticate investigator and return JWT |
| `GET` | `/api/auth/me` | Get current authenticated investigator profile |
| `GET` | `/api/criminals` | List/search criminals (`?search=&status=&riskLevel=&limit=50`) |
| `POST` | `/api/criminals` | Register a new criminal with images and face descriptors |
| `GET` | `/api/criminals/stats` | Aggregated counts and recent detections for Dashboard |
| `GET` | `/api/criminals/descriptors` | Retrieve enrolled `{ id, name, faceDescriptors }` for matching |
| `GET` | `/api/criminals/{id}` | Fetch full dossier by ID |
| `PUT` | `/api/criminals/{id}` | Update `status`, `riskLevel`, `crimesDone`, `identificationMark` |
| `DELETE` | `/api/criminals/{id}` | Detach historical `detection_logs` and delete criminal profile |
| `GET` | `/api/detections` | Fetch top 20 recent detection alerts |
| `POST` | `/api/detections` | Log a new detection event |
| `POST` | `/api/ai/generate-sketch` | Generate forensic composite sketch via Stability AI |
| `POST` | `/api/notify/register-device` | Register device push token |
| `POST` | `/api/notify/detection` | Log detection and dispatch alert |

---

## Environment Variables

### Backend (`backend/.env` locally or Render Environment)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP port for Spring Boot |
| `MYSQL_HOST` | `localhost` | MySQL server hostname |
| `MYSQL_PORT` | `3306` | MySQL port (e.g., `19529` for Aiven) |
| `MYSQL_DB` | `crimesight_db` | MySQL database/schema name |
| `MYSQL_USER` | `root` | MySQL username |
| `MYSQL_PASSWORD` | *(empty)* | MySQL password |
| `MYSQL_SSL_MODE` | `PREFERRED` | Set to `REQUIRED` for cloud MySQL (Aiven, RDS, etc.) |
| `MYSQL_CREATE_DB` | `true` | Auto-create schema if missing (`false` for fixed managed DBs) |
| `JWT_SECRET` | *(dev fallback)* | Secret key used to sign HS256 JWT tokens |
| `JWT_EXPIRATION_MS` | `2592000000` | Token validity in milliseconds (30 days) |
| `STABILITY_API_KEY` | *(empty)* | Stability AI API key for Forensic Sketch AI |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,...` | Comma-separated allowed origins/patterns |
| `SEED_ENABLED` | `true` | Enables `DataSeeder` on startup |

### Frontend (`frontend/`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | *(empty)* | Backend origin in production (e.g., `https://crimesight-backend.onrender.com`). Leave unset locally to use Vite's `/api` proxy. |

---

## Local Development Setup

### Prerequisites
- **Java JDK 21+**
- **Maven 3.9+**
- **MySQL 8.0+** running locally
- **Node.js 18+** & **npm**

### 1. Configure Environment
Copy `.env.example` or edit `backend/.env` (gitignored; automatically imported by Spring Boot via `spring.config.import`):

```properties
PORT=8080
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=crimesight_db
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
JWT_SECRET=your_jwt_secret
STABILITY_API_KEY=your_stability_api_key
```

### 2. Run the Spring Boot Backend

```powershell
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`, creates `crimesight_db` automatically if needed, generates JPA tables, and seeds `admin@crimesight.gov` (`CrimeSight@2026`), 16 criminal profiles, and 4 sample detection alerts.

### 3. Run the React Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Tests & Production Builds

```powershell
# Backend unit & MockMvc tests + executable JAR
cd backend
mvn clean test
mvn package -DskipTests

# Frontend production bundle
cd frontend
npm run build
```

---

## Cloud Deployment (Render + Aiven MySQL)

This repository includes [render.yaml](render.yaml) and [backend/Dockerfile](backend/Dockerfile) for one-click Blueprint deployment on Render paired with an external managed MySQL instance (such as Aiven):

1. **Create a MySQL Database**: Provision a MySQL service (e.g. on Aiven) and create the `crimesight_db` database (or use `defaultdb`). Note the host, port, user, and password.
2. **Deploy Blueprint on Render**:
   - In Render Dashboard -> **New +** -> **Blueprint** -> select this GitHub repository.
   - Enter `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DB`, `MYSQL_USER`, `MYSQL_PASSWORD`, and optionally `STABILITY_API_KEY`.
   - Render builds `crimesight-backend` via Docker (`healthCheckPath: /api/health`) and publishes `crimesight-frontend` as a Static Site with SPA rewrite (`/* -> /index.html`) and `VITE_API_URL` pointed at the backend service.
3. **Verify**:
   - Backend health: `GET https://<backend-service>.onrender.com/api/health` -> `{"status":"UP",...}`
   - Frontend UI: `https://<frontend-service>.onrender.com`
