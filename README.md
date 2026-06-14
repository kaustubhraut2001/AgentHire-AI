# 🤖 AgentHire AI

**AI-powered job search automation platform** — automate resume analysis, job matching, resume tailoring, recruiter outreach, and application tracking using local LLMs via Ollama.

---

## 🏗️ Architecture

```
AgentHire AI
├── backend/                  # FastAPI Python backend
│   ├── api/routes/           # REST endpoints
│   ├── agents/               # AI agents (Analyzer, Matcher, Tailor, Outreach)
│   ├── services/             # Business logic layer
│   ├── repositories/         # Data access layer (Repository pattern)
│   ├── models/               # SQLAlchemy ORM models
│   ├── schemas/              # Pydantic request/response schemas
│   ├── providers/            # Job board adapters (LinkedIn, Greenhouse, Lever, Wellfound)
│   ├── jobs/                 # APScheduler scheduled tasks
│   ├── utils/                # Config, security, logging, Ollama client, file parser
│   ├── database/             # DB connection & initialization
│   └── tests/                # Unit tests
│
├── frontend/                 # React + Vite frontend
│   └── src/
│       ├── pages/            # 12 full pages
│       ├── components/       # Shared components
│       ├── layouts/          # Main + Auth layouts
│       ├── services/         # Axios API service layer
│       ├── context/          # Auth context
│       └── utils/
│
└── docker-compose.yml        # Full stack orchestration
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | JWT-based register/login with protected routes |
| 📄 Resume Upload | PDF & DOCX upload with text extraction (PyMuPDF) |
| 🧠 Resume Analyzer | AI analysis: strengths, weaknesses, missing skills, keywords |
| 💼 Job Aggregator | Fetches from LinkedIn (mock), Greenhouse, Lever, Wellfound |
| ⏰ Scheduled Fetch | Daily APScheduler job fetch based on user preferences |
| 🎯 Job Matching | Deterministic scoring algorithm + LLM explanation |
| ✍️ Resume Tailoring | ATS-optimized tailoring — never invents content |
| 📨 Recruiter Outreach | LinkedIn message + initial email + follow-up email |
| 📊 Application Tracker | Track status: Applied → Interview → Offer → Accepted |
| 📈 Dashboard | Stats, charts, response rate, interview rate |
| 🔍 RAG-ready | pgvector embeddings for semantic job search |

---

## 🚀 Quick Start (Docker Compose)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Ollama](https://ollama.ai/) — for local AI features

### 1. Clone & Configure

```bash
git clone <your-repo-url>
cd "Ai Applyer"
cp .env .env.local   # optional local overrides
```

### 2. Start Everything

```bash
docker compose up --build
```

This starts:
- **PostgreSQL** with pgvector on port 5432
- **Ollama** on port 11434
- **Backend** FastAPI on port 8000
- **Frontend** React on port 3000

### 3. Pull an AI Model

In a new terminal, after Ollama is running:

```bash
# Pull the default model
docker exec agenthire_ollama ollama pull qwen3

# Or alternatives
docker exec agenthire_ollama ollama pull llama3
docker exec agenthire_ollama ollama pull deepseek-r1
```

### 4. Open the App

- **Frontend**: http://localhost:3000
- **API Docs (Swagger)**: http://localhost:8000/api/docs
- **API ReDoc**: http://localhost:8000/api/redoc

---

## 🛠️ Local Development (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Copy environment
copy .env.example .env       # Windows
# cp .env.example .env       # macOS/Linux

# Edit .env with your local PostgreSQL URL

# Run
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App at http://localhost:5173
```

### PostgreSQL Setup (Local)

```sql
CREATE USER agenthire WITH PASSWORD 'agenthire123';
CREATE DATABASE agenthire_db OWNER agenthire;
-- Connect to agenthire_db and run:
CREATE EXTENSION IF NOT EXISTS vector;
```

---

## 🤖 AI Agents

All agents use Ollama locally. No data leaves your machine.

### ResumeAnalyzerAgent
- Input: Raw resume text
- Output: `{ strengths, weaknesses, missing_skills, recommended_keywords }`
- **Anti-hallucination**: Strict system prompt forbids inventing information

### JobMatcherAgent
- **Deterministic scoring**: `matched_skills / total_job_skills × 100`
- **No LLM for scoring** — only for the explanation summary
- Output: `{ match_score, matched_skills, missing_skills, summary }`

### ResumeTailorAgent
- Input: Master resume + job description
- Output: `{ updated_summary, updated_skills, improved_bullets, full_tailored_text }`
- **Strict rules**: Never invents experience, projects, or skills

### RecruiterMessageAgent
- Input: Recruiter name, company, job description, resume
- Output: `{ linkedin_message, initial_email, followup_email }`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/me` | Update profile |
| POST | `/api/resume/upload` | Upload PDF/DOCX |
| GET | `/api/resume/` | List resumes |
| POST | `/api/resume/{id}/analyze` | AI analyze resume |
| POST | `/api/resume/{id}/tailor` | Tailor resume for job |
| GET | `/api/jobs/` | Search jobs |
| GET | `/api/jobs/{id}` | Get job details |
| POST | `/api/jobs/fetch` | Trigger job fetch |
| POST | `/api/jobs/{id}/match` | Match resume to job |
| POST | `/api/applications/` | Track application |
| GET | `/api/applications/` | List applications |
| GET | `/api/applications/dashboard` | Stats dashboard |
| PUT | `/api/applications/{id}` | Update application |
| POST | `/api/applications/{id}/outreach` | Generate outreach |
| GET | `/api/health/` | Health check |
| GET | `/api/health/ollama` | Ollama status |

Full interactive docs: http://localhost:8000/api/docs

---

## 🧪 Running Tests

```bash
cd backend
pytest tests/ -v
```

---

## 🔧 Configuration

Key environment variables (see `.env`):

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `SECRET_KEY` | *change this!* | JWT signing key |
| `OLLAMA_BASE_URL` | `http://ollama:11434` | Ollama server URL |
| `DEFAULT_MODEL` | `qwen3` | Primary LLM model |
| `FALLBACK_MODELS` | `llama3,deepseek-r1` | Fallback models |
| `MAX_UPLOAD_SIZE_MB` | `10` | Max resume file size |

---

## 📁 Job Provider Notes

| Provider | Status | Notes |
|---|---|---|
| LinkedIn | Mock data | Real scraping violates ToS. Use a licensed API. |
| Greenhouse | ✅ Real API | Public job board API, no auth required |
| Lever | ✅ Real API | Public postings API, no auth required |
| Wellfound | Mock data | OAuth required for real API |

---

## 🐛 Troubleshooting

**Ollama not running?**
```bash
# Check status
curl http://localhost:11434/api/tags

# Start Ollama (outside Docker)
ollama serve
```

**Database connection error?**
```bash
# Check PostgreSQL is running
docker compose ps postgres
docker compose logs postgres
```

**Frontend can't reach API?**
- In development: Vite proxies `/api` to `http://backend:8000`
- In production Docker: Nginx proxies `/api` to backend container

**AI features slow?**
- First inference on a model is slow (model loading)
- Consider using `llama3` for faster responses vs larger models
- GPU acceleration: uncomment the GPU section in `docker-compose.yml`

---

## 📦 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Recharts
- **Backend**: FastAPI, Python 3.12, SQLAlchemy 2.0, Pydantic v2, APScheduler
- **AI**: Ollama (qwen3 / llama3 / deepseek-r1)
- **Database**: PostgreSQL 16 + pgvector
- **Auth**: JWT (python-jose + passlib bcrypt)
- **Resume Parsing**: PyMuPDF, python-docx
- **Containerization**: Docker + Docker Compose

---

## 📄 License

MIT License — built for the community.
