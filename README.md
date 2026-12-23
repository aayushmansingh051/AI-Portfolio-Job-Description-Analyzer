                        **AI-Powered Portfolio & Job Description Analyzer**

LIVE DEMO: https://ai-portfolio-job-description-analyzer-1.onrender.com/


A full-stack, LLM-powered developer portfolio platform that replaces static resume pages with an interactive AI assistant, an evidence-based Job Description (JD) alignment analyzer, and a password-protected admin dashboard for live content updates.

Table of Contents
Overview

Key Features

System Architecture

Tech Stack

Featured Projects Showcased

Repository Layout

Local Development Setup

API Reference

Deployment Configuration

Engineering Trade-offs & Limitations

Roadmap

Author

Overview
Recruiters and hiring managers typically spend seconds scanning a static resume. This platform solves that by turning my_resume.pdf into a structured, cached knowledge base backed by Groq (openai/gpt-oss-120b), enabling:

Direct Q&A grounded strictly in parsed resume data to reduce hallucinations.

Automated JD Screening that distinguishes skills backed by real project/work evidence from bare keywords.

Zero-Redeploy Updates via a protected Admin Dashboard to refresh the resume PDF, add projects, or upload certificates.

Key Features
Structured Resume Parsing & Caching: Extracts skills, experiences, education, projects, and certifications from PDF using pypdf and structured JSON output from Groq, cached in resume_cache.json to avoid repeated LLM calls on every page load.

Resume-Grounded AI Chatbot: Floating conversational widget (ChatWidget) that answers recruiter queries exclusively from the parsed resume context.

Job Description (JD) Alignment Analyzer: Accepts pasted text or .pdf/.txt uploads (JdMatcher) and returns an alignment score, verdict, matched skills with concrete evidence, missing skills, reasoning, and actionable recommendations.

Protected Admin Dashboard: Portal-rendered modal (AdminUploadModal) secured with constant-time hmac.compare_digest password verification to upload a new resume PDF, add projects (projects_store.json), or add certificates (certs_store.json) with optional file uploads.

Responsive Dark-Themed UI: Built with React, TypeScript, Tailwind CSS, and Framer Motion, featuring project category filtering (All, AI/ML, LLMs & NLP), experience timeline, and an in-app PDF/image certificate preview modal.

System Architecture
┌─────────────────────────────┐        HTTP / JSON / FormData        ┌──────────────────────────────┐
│   Frontend (React + Vite)   │ ───────────────────────────────────► │   Backend (FastAPI + Python) │
│   Deployed on Vercel        │ ◄─────────────────────────────────── │   Deployed on Render         │
└─────────────────────────────┘                                      └──────────────┬───────────────┘
                                                                                    │
                                                        ┌───────────────────────────┼───────────────────────────┐
                                                        ▼                           ▼                           ▼
                                               ┌────────────────┐         ┌───────────────────┐       ┌───────────────────┐
                                               │  Groq LLM API  │         │  JSON Data Stores │       │  Static Uploads   │
                                               │ gpt-oss-120b   │         │ resume_cache.json │       │ /uploads/certs/*  │
                                               │ (JSON Mode)    │         │ projects_store    │       │ my_resume.pdf     │
                                               └────────────────┘         │ certs_store       │       └───────────────────┘
                                                                          └───────────────────┘
Tech Stack
Layer	Technologies
Backend	Python 3.10+, FastAPI, Uvicorn, Pydantic, pypdf, python-dotenv, python-multipart
AI / LLM	Groq API (openai/gpt-oss-120b) with schema-guided JSON responses
Frontend	React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Icons
Security	Environment-based secret management (.env), CORS allowlisting, constant-time hmac admin verification
Persistence	Lightweight JSON stores (resume_cache.json, projects_store.json, certs_store.json) & static file mounting
Hosting	Render (Backend API) & Vercel (Frontend SPA)
Featured Projects Showcased
Project	Live Demo	Source Code
Credit Risk Predictor (RiskLens)	Live App	GitHub
Phishing Website Detection (Network Security)	Live App	GitHub
Fire Weather Index (FWI) Predictor	Live App	GitHub
Student Performance Predictor (ML Project)	Live App	GitHub
Repository Layout
Directory tree

Tree

Code

AI-Portfolio-Job-Description-Analyzer/

Copy path

Backend/

Copy path

main.py
FastAPI app, LLM orchestration, & admin routes

Copy path

requirements.txt
Python dependencies

Copy path

my_resume.pdf
Source resume PDF

Copy path

.env
Secret keys (excluded via .gitignore)

Copy path

frontend/

Copy path

public/

Copy path

certificates/
Static certificate PDFs served at /certificates/*

Copy path

src/

Copy path

components/

Copy path

AdminUploadModal.tsx

Copy path

ChatWidget.tsx

Copy path

JdMatcher.tsx

Copy path

TechArsenal.tsx

Copy path

App.tsx
Main layout, project/cert mappings, & modals

Copy path

index.html

Copy path

package.json

Copy path

vite.config.ts

Copy path

README.md

Copy path
Local Development Setup
Prerequisites
Python 3.10+

Node.js 18+ and npm

A Groq API key

1. Clone the repository
git clone https://github.com/aayushmansingh051/AI-Portfolio-Job-Description-Analyzer.git
cd AI-Portfolio-Job-Description-Analyzer
2. Backend Setup (Windows PowerShell)
cd Backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Create Backend/.env:

GROQ_API_KEY=your_groq_api_key_here
ADMIN_PASSWORD=your_admin_password_here
ALLOWED_ORIGINS=http://localhost:5173
Start the API server:

uvicorn main:app --reload --port 8000
Interactive Swagger docs are available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

3. Frontend Setup
Open a separate PowerShell terminal:

cd frontend
npm install
npm run dev
The app will be available at http://localhost:5173.

API Reference
Method	Endpoint	Auth	Description
GET	/	Public	Service health check
GET	/resume	Public	Returns cached parsed resume JSON
GET	/projects	Public	Lists dynamic projects from projects_store.json
GET	/certificates	Public	Lists dynamic certificates from certs_store.json
POST	/chat	Public	Resume-grounded Q&A endpoint
POST	/match-jd	Public	Scores pasted text or uploaded JD file against the resume
POST	/admin/upload-resume	Password	Replaces my_resume.pdf and regenerates resume_cache.json
POST	/admin/add-project	Password	Appends a new project to projects_store.json
POST	/admin/add-certificate	Password	Saves a certificate record and optional PDF/image file
Deployment Configuration
Backend — Render
Root Directory: Backend

Build Command: pip install -r requirements.txt

Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT

Environment Variables:

GROQ_API_KEY — Your Groq API key

ADMIN_PASSWORD — Password for the admin dashboard

ALLOWED_ORIGINS — Deployed Vercel URL (no trailing slash)

Frontend — Vercel
Root Directory: frontend

Environment Variable:

VITE_API_URL — Deployed Render backend URL (no trailing slash)

Cold-Start Note: On Render's free tier, the backend typically spins down after periods of inactivity, so the initial request after idle time may take ~30–60 seconds to wake up.

Engineering Trade-offs & Limitations
JSON File Persistence vs. Database: Using local JSON stores (resume_cache.json, projects_store.json, certs_store.json) keeps deployment lightweight and avoids database setup costs. However, on ephemeral free-tier filesystems (like Render's default disk), runtime admin uploads may reset on service redeploy or restart.

Single-Candidate Design: Optimized specifically for a personal portfolio rather than multi-tenant user accounts.

Rate & Token Limits: Chatbot and JD analysis rely on the Groq API; heavy concurrent traffic is subject to the API key's rate limits.

Roadmap
[ ] Migrate JSON stores and uploaded certificates to persistent cloud storage (e.g., Supabase / PostgreSQL + S3).

[ ] Add JWT-based session authentication for the Admin Dashboard.

[ ] Support multi-turn conversation memory in ChatWidget.

[ ] Add downloadable PDF export for JD alignment reports.

Author
Aayushman Singh
B.Tech Computer Science & Engineering (AI & ML), KIIT University
GitHub · Email
