# 🚀 Production Deployment Checklist

This document contains the verified pre-flight status and step-by-step instructions to deploy the AI Resume Analyzer application to production.

---

## 📋 Pre-Flight Audit Status

The deployment audit was executed on **2026-06-21**. The results of each check are detailed below:

| Audit Item | Status | Verification Details |
| :--- | :---: | :--- |
| **1. `.env` Git Exclusion** | 🟩 **PASSED** | Added root-level `.gitignore` and ran `git check-ignore` to confirm `.env` and `.env.save` are untracked. |
| **2. API Key Safety** | 🟩 **PASSED** | Confirmed `GEMINI_API_KEY` (starting with `AQ.`) is loaded exclusively via environment variables and is not committed anywhere in the repository. |
| **3. JWT Secret Security** | 🟩 **PASSED** | Removed the hardcoded default secret fallback from [application.yml](file:///Users/arnavnandi/.gemini/antigravity-ide/scratch/resume-analyzer/backend/src/main/resources/application.yml) (`app.jwt.secret: ${JWT_SECRET}`). The key must be explicitly provided at runtime. |
| **4. Render Environment Configuration** | 🟩 **PASSED** | Mapped all database, security, and Gemini properties to dynamic variables. |
| **5. Vercel Environment Configuration** | 🟩 **PASSED** | Inspected frontend and confirmed the base API path maps dynamically to `VITE_API_URL`. |
| **6. No Local-Only Dependencies** | 🟩 **PASSED** | Built the backend jar via Maven and frontend assets via Vite. Verified that all plugins and dependencies are fully standard. |

---

## 🛠️ Infrastructure Overview

```mermaid
graph TD
    A[React Frontend] -->|Vercel| B(Vite Static Assets)
    B -->|API Requests| C[Spring Boot Backend]
    C -->|Render| D(Java App Instance)
    D -->|SQL Queries| E[MySQL Database]
    E -->|Railway| F[(Production Database)]
    D -->|REST Client| G[Google Gemini API]
```

- **Frontend Hosting**: Vercel (Static Web Hosting)
- **Backend Hosting**: Render (Web Service)
- **Database Hosting**: Railway (Managed MySQL Database)
- **AI Engine**: Google Gemini API (`v1beta` models list)

---

## 🔐 Required Environment Variables

### 1. Database (Railway MySQL)
Once you provision a MySQL instance on Railway, copy the connection details to configure your backend environment variables.

### 2. Backend (Render Web Service)
Add the following Environment Variables in the Render Dashboard (under **Environment** -> **Add Environment Variable**):

| Variable Name | Required Value / Source | Purpose |
| :--- | :--- | :--- |
| `DB_URL` | `jdbc:mysql://<host>:<port>/<dbname>?useSSL=true` (from Railway) | Production MySQL JDBC connection URL |
| `DB_USER` | Railway database username | Username for database access |
| `DB_PASSWORD` | Railway database password | Password for database access |
| `JWT_SECRET` | Generate a secure random string (e.g., `openssl rand -hex 32`) | Used to sign and verify JSON Web Tokens (JWT) |
| `GEMINI_API_KEY` | Your active Google Gemini API Key | Authorizes connections to the Gemini AI models |
| `ALLOWED_ORIGINS` | `https://your-frontend-domain.vercel.app` | Comma-separated domains allowed to access backend APIs (CORS) |
| `AI_PROVIDER` | `gemini` (defaults to `gemini` if not specified) | Active AI client implementation |

> [!WARNING]
> Ensure the production `DB_URL` includes `useSSL=true` (or as required by Railway) and point it to the correct production database name (e.g., `railway` or `resume_db`).

### 3. Frontend (Vercel Static Hosting)
Add the following Environment Variable in the Vercel Dashboard (under **Project Settings** -> **Environment Variables**):

| Variable Name | Required Value / Source | Purpose |
| :--- | :--- | :--- |
| `VITE_API_URL` | `https://your-backend-service.onrender.com/api` (from Render URL) | Base URL for backend API requests |

---

## ⚙️ Step-by-Step Deployment Instructions

### Step 1: Provision the MySQL Database on Railway
1. Sign in to your [Railway Dashboard](https://railway.app/).
2. Click **New Project** -> **Provision MySQL**.
3. Once initialized, go to the **Variables** tab of the MySQL service and retrieve the connection parameters:
   - Host, Port, User, Password, Database (usually defaults to `railway`).
4. Construct your JDBC URL:
   `jdbc:mysql://<MYSQLHOST>:<MYSQLPORT>/<MYSQLDATABASE>?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true`

### Step 2: Deploy the Spring Boot Backend on Render

You can deploy the backend using either **Native Java** hosting or **Docker** hosting on Render:

#### Option A: Native Java Deployment
1. Sign in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Name**: `resume-analyzer-api`
   - **Language**: `Java`
   - **Root Directory**: `backend` (or leave empty and run from root)
   - **Build Command**: `mvn clean package -DskipTests` (if Root Directory is `backend`) or `mvn clean package -DskipTests -f backend/pom.xml` (if Root Directory is repository root)
   - **Start Command**: `java -jar target/resume-analyzer-api-0.0.1-SNAPSHOT.jar` (if Root Directory is `backend`) or `java -jar backend/target/resume-analyzer-api-0.0.1-SNAPSHOT.jar` (if Root Directory is repository root)
5. Click **Advanced** and add the environment variables listed in the *Backend* section above. Render will automatically expose a `PORT` variable (default `10000`) which our app will bind to via `server.port: ${PORT:8080}`.
6. Trigger the deployment.

#### Option B: Docker Deployment (Recommended)
1. Sign in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Name**: `resume-analyzer-api`
   - **Language**: `Docker`
   - **Dockerfile Path**: `docker/backend.Dockerfile`
   - **Docker Build Context**: `.` (This is the repository root directory. It is critical to set this to `.` so the Dockerfile can access the `backend/` folder during stage 1 build).
5. Click **Advanced** and add the environment variables listed in the *Backend* section above.
6. Trigger the deployment. Render will build and launch the container on its custom `PORT`.


### Step 3: Deploy the React Frontend on Vercel
1. Sign in to [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project**.
3. Select your GitHub repository.
4. Configure the project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://your-backend-service.onrender.com/api` (using your Render API domain URL).
6. Click **Deploy**. Note down the assigned production Vercel URL.

### Step 4: Sync CORS Allowed Origins
1. Return to your Render Web Service configuration.
2. Update the `ALLOWED_ORIGINS` environment variable to include your Vercel URL (e.g., `https://your-app-name.vercel.app`).
3. Render will redeploy your service automatically to apply this CORS update.

---

## 🧪 Post-Deployment Verification

Verify the end-to-end functionality of your deployed app:

1. **Health Check**: Open `https://your-backend-service.onrender.com/api/auth/login` (should return HTTP method not supported, proving routing works, not a 404/500).
2. **Registration / Login**: Navigate to the Vercel app, create a new candidate account, and confirm that a valid session is created (storing JWT securely).
3. **Resume Analysis**: Upload a resume PDF and click analyze. Confirm the Gemini AI analyzes the resume and returns detailed, formatted JSON output.
4. **Chat Interface**: Ask the Resume Assistant questions and verify that responses are generated in real-time by the AI.
