# 🧠 Automated Talent Matching System

A production-ready full-stack HR dashboard that automatically matches IT candidates to job roles using a weighted multi-factor scoring algorithm.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Candidate Management** | Upload CSV/JSON datasets, search, filter, paginate |
| **Role Management** | Create/edit job roles with configurable matching weights |
| **Matching Engine** | Multi-factor weighted scoring: Skills, Experience, Projects, Education, Certifications |
| **Analytics Dashboard** | Charts for skill distribution, experience breakdown, top candidates |
| **Export** | Download matching results as CSV |
| **Responsive UI** | Modern dark-theme SaaS HR dashboard |

---

## 🏗️ Architecture

```
React Frontend (Vite + Tailwind)
        ↓ Axios API calls
Flask REST API (Python)
        ↓
Matching Engine (Python algorithms)
        ↓
MongoDB Database
        ↑
Dataset Generator (350+ candidates)
```

---

## 📦 Tech Stack

### Frontend
- **React 18** (JSX, hooks)
- **Vite** (dev server & bundler)
- **Tailwind CSS** (utility styling)
- **React Router v6** (client-side routing)
- **Axios** (HTTP client)
- **Recharts** (charts)
- **Lucide React** (icons)
- **React Hot Toast** (notifications)

### Backend
- **Python 3.11+**
- **Flask 3** (REST API)
- **Flask-CORS** (cross-origin support)
- **Flask-PyMongo** (MongoDB ODM)
- **Pandas / NumPy** (data processing)

### Database
- **MongoDB** (document store)

---

## 📁 Project Structure

```
talent-matching/
├── backend/
│   ├── app.py                    # Flask app factory + entry point
│   ├── dataset_generator.py      # Generate 350 fake IT candidates
│   ├── requirements.txt
│   ├── data/
│   │   ├── candidates.json       # Generated dataset (JSON)
│   │   └── candidates.csv        # Generated dataset (CSV)
│   ├── routes/
│   │   ├── candidates.py         # Candidate CRUD + upload
│   │   ├── roles.py              # Role CRUD
│   │   ├── matching.py           # Run matching + results
│   │   └── dashboard.py          # Dashboard stats
│   └── algorithms/
│       └── matching_engine.py    # Core scoring algorithm
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx               # Router + layout wrapper
        ├── main.jsx              # React entry point
        ├── index.css             # Design system + global styles
        ├── services/
        │   └── api.js            # Centralised Axios API layer
        ├── components/
        │   ├── Sidebar.jsx       # Collapsible left navigation
        │   ├── Navbar.jsx        # Top bar with search + actions
        │   ├── CandidateTable.jsx  # Paginated candidate table
        │   ├── RoleForm.jsx      # Create/edit role form
        │   └── MatchResults.jsx  # Ranked results with score bars
        └── pages/
            ├── Dashboard.jsx     # Overview stats + charts
            ├── Candidates.jsx    # Candidate list + upload
            ├── Roles.jsx         # Role management
            ├── Matching.jsx      # Run matching + score distribution
            └── CandidateDetail.jsx  # Single candidate profile
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)

### 1. Clone the project
```bash
git clone <repo-url>
cd talent-matching
```

### 2. Backend Setup
```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Generate candidate dataset
python dataset_generator.py
# Creates: data/candidates.json and data/candidates.csv

# Set MongoDB URI (optional — defaults to localhost)
export MONGO_URI="mongodb://localhost:27017/talent_matching"

# Start Flask server
python app.py
# API running at http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend

# Install Node dependencies
npm install

# Start development server
npm run dev
# UI running at http://localhost:5173
```

### 4. Load dataset into MongoDB
1. Open the UI at `http://localhost:5173`
2. Go to **Candidates** page
3. Click **Upload Dataset**
4. Select `backend/data/candidates.json`

The system will auto-seed 8 default job roles on first run.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/candidates` | List candidates (search, filter, paginate) |
| POST | `/api/upload-dataset` | Bulk import from CSV or JSON |
| GET | `/api/candidate/:id` | Single candidate detail |
| DELETE | `/api/candidate/:id` | Remove a candidate |
| GET | `/api/candidates/stats` | Aggregated stats (skills, exp dist) |
| GET | `/api/roles` | List all roles |
| POST | `/api/roles` | Create a new role |
| PUT | `/api/roles/:id` | Update a role |
| DELETE | `/api/roles/:id` | Delete a role |
| POST | `/api/run-matching` | Run matching for a role → ranked results |
| GET | `/api/matching-results` | List all past matching runs |
| GET | `/api/matching-results/:id` | Single run details |
| GET | `/api/dashboard/stats` | Dashboard summary statistics |

---

## 🔢 Matching Algorithm

Located in `backend/algorithms/matching_engine.py`.

### Formula

```
Match Score = (Skill Match × Skill Weight)
            + (Experience Match × Experience Weight)
            + (Project Match × Project Weight)
            + (Education Match × Education Weight)
            + (Certification Match × Certification Weight)
```

All weights are normalised to sum to 100%.

### Component Scoring

**Skill Match**
- Compares candidate skills to required skills (case-insensitive)
- Score = `matched_skills / required_skills`

**Experience Match**
- Perfect (within range): 1.0
- Slightly over: 0.8
- Significantly over: 0.65
- Under minimum: proportional score

**Education Match**
- Tier-based: PhD=5, M.Tech=4, MCA=3, B.Tech=2, BCA=1
- Higher or equal tier: 1.0
- One tier below: 0.7

**Certification Match**
- Baseline: 0.5 (certifications are bonus, not mandatory)
- Full match: 1.0

**Project Match**
- Considers quantity + keyword relevance to required skills

### Default Weights

| Factor | Weight |
|---|---|
| Skills | 40% |
| Experience | 20% |
| Projects | 20% |
| Education | 10% |
| Certifications | 10% |

Weights are fully configurable per role via the UI.

---

## 📊 MongoDB Schema

### `candidates` collection
```json
{
  "_id": "ObjectId",
  "name": "Rahul Sharma",
  "linkedin_url": "https://linkedin.com/in/rahul-sharma-123",
  "skills": ["React", "JavaScript", "HTML"],
  "experience_years": 3,
  "education": "B.Tech (Computer Science)",
  "certifications": ["AWS Certified Developer"],
  "projects": ["E-Commerce Platform", "Portfolio Website"],
  "location": "Bangalore",
  "salary_expectation_lpa": 12.5,
  "available": true
}
```

### `roles` collection
```json
{
  "_id": "ObjectId",
  "title": "Frontend Developer",
  "description": "...",
  "required_skills": ["React", "JavaScript", "HTML", "CSS"],
  "experience_min": 1,
  "experience_max": 4,
  "required_education": ["B.Tech", "BCA", "MCA"],
  "preferred_certifications": [],
  "weights": {
    "skill": 40, "experience": 20, "project": 20,
    "education": 10, "certification": 10
  },
  "openings": 3
}
```

### `matching_results` collection
```json
{
  "_id": "ObjectId",
  "role_id": "...",
  "role_title": "Frontend Developer",
  "run_at": "2024-01-15T10:30:00",
  "total_candidates": 350,
  "results": [
    {
      "candidate_id": "...",
      "candidate_name": "...",
      "final_score": 87.5,
      "rank": 1,
      "breakdown": { "skill": {...}, "experience": {...}, ... }
    }
  ]
}
```

---

## 🎨 UI Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Stats overview, charts, recent runs |
| Candidates | `/candidates` | Table with search/filter/upload |
| Candidate Detail | `/candidate/:id` | Full profile with skills, projects |
| Job Roles | `/roles` | CRUD roles with weight configuration |
| Run Matching | `/matching` | Select role → ranked results table |

---

## 📤 Export

From the **Matching** page, click **Export CSV** after running a match to download:
- Rank, Name, Score, Experience, Education, Location

---

## 🔒 Environment Variables

```env
MONGO_URI=mongodb://localhost:27017/talent_matching
VITE_API_URL=http://localhost:5000/api
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute.
