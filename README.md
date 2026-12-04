# CrimeSight — Criminal Face Recognition & Investigation System

A full-stack Criminal Investigation and Biometric Surveillance platform powered by **Java 21**, **Spring Boot 3**, **Spring Data JPA**, **MySQL**, and a **React + Vite + Tailwind CSS + shadcn/ui** frontend.

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.5, Spring Data JPA (Hibernate), Spring Security (JWT + BCrypt), Bean Validation, Maven
- **Database**: MySQL 8+ (`crimesight_db`, auto-created on startup via `createDatabaseIfNotExist=true`)
- **Frontend**: React 18, Vite, Tailwind CSS, shadcn/ui theme & Radix UI primitives, Lucide Icons, `face-api.js`

## Features

- **JWT Authentication**: Investigator registration and sign-in with BCrypt password hashing and stateless JWT tokens.
- **Command Dashboard**: Real-time MySQL aggregate metrics (registered subjects, risk breakdown, biometric enrollment count, logged detections).
- **Criminal Directory**: Search by name, crimes, nationality, or identification marks with status/risk filters and Grid/Table views.
- **Subject Enrollment**: Webcam capture or image upload with client-side 128-D face descriptor extraction persisted to MySQL.
- **Subject Dossier**: Detailed profile view with status/risk updates and confirmation dialogs.
- **Image Recognition & Live Surveillance**: Match uploaded photographs or live webcam streams against enrolled MySQL descriptors and persist detection alerts.
- **Forensic Sketch AI**: Generate witness-described composite sketches using Stability AI (`STABILITY_API_KEY`).
- **shadcn/ui Theme**: Dark & Light mode toggle with clean Zinc/Slate design tokens.

## Prerequisites

- **JDK 21+** (`java` / `javac`)
- **MySQL 8.0+** running on `localhost:3306`
- **Node.js 18+** and `npm`
- **Maven 3.9+** (or Maven Wrapper)

## Configuration

Set environment variables (or adjust `backend/src/main/resources/application.properties`):

- `MYSQL_HOST` (default: `localhost`)
- `MYSQL_PORT` (default: `3306`)
- `MYSQL_DB` (default: `crimesight_db`)
- `MYSQL_USER` (default: `root`)
- `MYSQL_PASSWORD` (default: empty)
- `JWT_SECRET` (optional custom signing secret)
- `STABILITY_API_KEY` (optional, required for Forensic Sketch generation)
- `PORT` (default: `8080`)

On first startup with an empty database, `DataSeeder` seeds 10 sample criminal profiles and a default investigator account (`admin@crimesight.gov` / `CrimeSight@2026`).

## Running the Application

### 1. Start the Spring Boot Backend

```bash
cd backend
mvn spring-boot:run
```

The API runs on `http://localhost:8080`.

### 2. Start the React Frontend

```bash
cd frontend
npm install
npm run dev
```

The UI runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

## Running Tests & Production Builds

```bash
# Backend unit & MockMvc tests
cd backend
mvn test

# Frontend production bundle
cd frontend
npm run build
```
