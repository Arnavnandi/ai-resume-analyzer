# AI-powered Resume Analyzer Web Application

A production-ready, full-stack AI-powered Resume Analyzer web application. It parses PDF resumes, scores overall ATS performance, highlights missing skill gaps, tracks history, compares resumes side-by-side with job descriptions, drafts customized cover letters, and provides mock AI interview questions.

---

## 🏗️ System Design & Architecture

The application is structured as a decoupled client-server architecture:

```mermaid
graph TD
    User[Web Browser / React Client] <-->|Rest API / JWT Auth| Controller[Spring Boot Controllers]
    Controller <--> Service[Spring Boot Service Layer]
    Service <-->|JPA Repositories| DB[(MySQL Database)]
    Service <-->|Apache PDFBox| PDF[PDF Parsing Engine]
    Service <-->|REST WebClient| AI[Gemini API / OpenAI API]
```

1. **Frontend**: React.js SPA initialized using Vite, styled with Tailwind CSS, utilizing Recharts for data visualization, and Axios for handling HTTP requests with token auto-injection.
2. **Backend**: Java Spring Boot 3.2.x, using Spring Security + stateless JWT filters for authorization, Spring Data JPA + Hibernate for data persistence.
3. **Database**: MySQL 8.0 for relational storage.
4. **Text Extraction**: Apache PDFBox parses PDF uploads securely, converting raw PDF streams into plain text string content.
5. **AI Integration**: Communicates via standard REST request payloads directly with **Google Gemini 1.5 Flash** (default) or **OpenAI Chat Completions**. Features a local mock fallback when API keys are not supplied.

---

## 🗄️ Database Schema

We use MySQL. Below is the Entity-Relationship (ER) model:

```sql
-- Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL
);

-- Resumes Table
CREATE TABLE resumes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    extracted_text LONGTEXT,
    upload_date TIMESTAMP NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Analyses Table
CREATE TABLE analyses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ats_score INT NOT NULL,
    summary TEXT,
    missing_skills TEXT, -- Stores JSON string
    suggestions TEXT,    -- Stores JSON string
    analysis_date TIMESTAMP NOT NULL,
    resume_id BIGINT NOT NULL,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Job Matches Table
CREATE TABLE job_matches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    match_score INT NOT NULL,
    missing_keywords TEXT, -- Stores JSON string
    strengths TEXT,        -- Stores JSON string
    weaknesses TEXT,       -- Stores JSON string
    job_description TEXT,
    match_date TIMESTAMP NOT NULL,
    resume_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 📂 Project Structures

### Backend Folder Structure
```text
backend/
├── pom.xml
└── src/
    └── main/
        ├── java/com/resumeanalyzer/api/
        │   ├── ResumeAnalyzerApplication.java
        │   ├── config/
        │   │   └── SecurityConfig.java
        │   ├── controller/
        │   │   ├── AuthController.java
        │   │   ├── ResumeController.java
        │   │   └── AnalysisController.java
        │   ├── model/
        │   │   ├── Role.java
        │   │   ├── User.java
        │   │   ├── Resume.java
        │   │   ├── Analysis.java
        │   │   ├── JobMatch.java
        │   │   └── dto/
        │   │       ├── AuthRequest.java
        │   │       ├── AuthResponse.java
        │   │       ├── RegisterRequest.java
        │   │       ├── ResumeResponseDTO.java
        │   │       ├── AnalysisResponseDTO.java
        │   │       ├── JobMatchResponseDTO.java
        │   │       ├── JobMatchRequest.java
        │   │       ├── ChatRequest.java
        │   │       └── InterviewPrepRequest.java
        │   ├── repository/
        │   │   ├── UserRepository.java
        │   │   ├── ResumeRepository.java
        │   │   ├── AnalysisRepository.java
        │   │   └── JobMatchRepository.java
        │   ├── security/
        │   │   ├── JwtAuthenticationEntryPoint.java
        │   │   ├── JwtAuthenticationFilter.java
        │   │   ├── JwtTokenProvider.java
        │   │   └── CustomUserDetailsService.java
        │   └── service/
        │       ├── AuthService.java
        │       ├── ResumeService.java
        │       ├── AIService.java
        │       ├── AnalysisService.java
        │       └── impl/
        │           ├── AuthServiceImpl.java
        │           ├── ResumeServiceImpl.java
        │           ├── AIServiceImpl.java
        │           └── AnalysisServiceImpl.java
        └── resources/
            └── application.yml
```

### Frontend Folder Structure
```text
frontend/
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── index.html
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ThemeContext.jsx
    ├── services/
    │   └── api.js
    ├── components/
    │   ├── ProtectedRoute.jsx
    │   ├── Navbar.jsx
    │   └── Sidebar.jsx
    └── pages/
        ├── Login.jsx
        ├── Register.jsx
        ├── Dashboard.jsx
        ├── UploadResume.jsx
        ├── AnalysisDetails.jsx
        ├── JobMatch.jsx
        ├── PrepAndDocs.jsx
        ├── Profile.jsx
        └── Admin.jsx
```

---

## 🔑 REST API Documentation

All request and response payloads use `application/json` content type.

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | No | Creates a new user account. Returns registered user info. |
| **POST** | `/api/auth/login` | No | Authenticates user. Returns JWT and user payload. |
| **POST** | `/api/resume/upload` | Yes (Bearer) | Accepts multipart PDF file. Extracts text, saves metadata. |
| **GET** | `/api/resume/all` | Yes (Bearer) | Fetches metadata list of all resumes for current user. |
| **GET** | `/api/resume/{id}` | Yes (Bearer) | Returns details and full text of specific resume. |
| **DELETE**| `/api/resume/{id}` | Yes (Bearer) | Deletes a resume and cascade-clears all history. |
| **POST** | `/api/analysis/analyze/{id}` | Yes (Bearer) | Runs AI parse. Accepts `targetRole` query parameter. |
| **POST** | `/api/analysis/job-match` | Yes (Bearer) | Evaluates a resume against a pasted job description. |
| **GET** | `/api/analysis/history` | Yes (Bearer) | Returns historical ATS analyses for this user. |
| **POST** | `/api/analysis/chat` | Yes (Bearer) | Interactively query AI about a specific resume. |
| **POST** | `/api/analysis/interview-prep` | Yes (Bearer) | Generates customized mock interview prep accordion data. |
| **POST** | `/api/analysis/cover-letter` | Yes (Bearer) | Drafts a cover letter aligned with your resume experience. |

---

## 🚀 Run locally

### Prerequisites
- JDK 21
- Node.js v18+ & npm
- MySQL Server (configured at port 3306)

### 1. Database Setup
Create the database:
```sql
CREATE DATABASE resume_db;
```
Configure database credentials in `backend/src/main/resources/application.yml` or supply them as environment variables (DB_USER, DB_PASSWORD).

### 2. Run Backend APIs
```bash
cd backend
mvn clean package -DskipTests
java -jar target/resume-analyzer-api-0.0.1-SNAPSHOT.jar
```
*The Spring Boot server starts running on [http://localhost:8080](http://localhost:8080)*

### 3. Run React Frontend
```bash
cd frontend
npm install
npm run dev
```
*Vite web client starts running on [http://localhost:5173](http://localhost:5173)*

---

## 🐳 Running with Docker

Use Docker Compose to run the database, APIs, and Nginx frontend server with one command.

### Setup API keys
Create a `.env` file in the root workspace or specify environment flags during launch:
```env
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

### Launch containers
Run this command from the root workspace:
```bash
docker-compose -f docker/docker-compose.yml up --build
```

**Access URLs:**
- **React Frontend**: [http://localhost:3000](http://localhost:3000)
- **Spring Boot API**: [http://localhost:8080](http://localhost:8080)
- **MySQL Database**: `localhost:3306` (Credentials: root / root)
