# CS-05: Rural Manufacturing ERP – AI-Powered Rural Manufacturing and E-Commerce Platform

A full-stack web platform designed for rural manufacturers, village artisans, and small manufacturing businesses. It connects **Manufacturing Management (ERP)**, **Inventory Management**, **AI/ML Intelligence**, and **E-Commerce** in a clean, modular architecture.

## Tech Stack

### Frontend
- **React.js** + **TypeScript** + **Vite**
- **Tailwind CSS** (v4)
- **React Router** (`react-router-dom`)
- **Axios**
- **Lucide React**
- **Recharts**

### Backend & ML
- **Python 3.12** + **FastAPI**
- **SQLAlchemy** + **PostgreSQL** (`psycopg2-binary`)
- **Pydantic** & **Pydantic Settings**
- **JWT Authentication** (`python-jose`, `passlib`)
- **Scikit-learn**, **Pandas**, **NumPy**
- **Pytest** + **HTTPX**

---

## Project Structure

```text
RuralManufacturingERP/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   └── LandingPage.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       └── health.py
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── db/
│   │   │   └── session.py
│   │   ├── ml/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   │   └── test_health.py
│   ├── .env.example
│   ├── pytest.ini
│   └── requirements.txt
├── .gitignore
└── README.md
```

---

## Setup & Running Locally

### 1. Backend Setup (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Configure environment variables:
```powershell
copy .env.example .env
# Edit .env with your PostgreSQL credentials and SECRET_KEY
```

Run the backend server:
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API documentation will be available at:
- Swagger UI: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/api/health`

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend will be available at `http://localhost:5173`.

---

## Running Tests & Build Verification

### Backend Tests (Pytest)
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

### Frontend Production Build
```powershell
cd frontend
npm run build
```

---

## Phase 1 Endpoints
- `GET /` — API welcome metadata and endpoint links
- `GET /api/health` — Service health status, version, environment, and PostgreSQL connectivity check
