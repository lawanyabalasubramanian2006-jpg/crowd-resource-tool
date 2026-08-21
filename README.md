# Crowd-Sourced Resource Allocation Tool

A modern, full-stack community resource allocation platform featuring a transparent **Multi-Factor Weighted Scoring Algorithm**, JWT authentication with a 100-member community cap, and strict **1-vote-per-member** voting integrity.

---

## 🌟 Key Features

1. **Explainable Multi-Factor Ranking Algorithm**:
   - **Community Need (40%)**: Self-reported severity & community impact level (1–5) × 8 (Max: 40 pts).
   - **Urgency Level (30%)**: Self-reported time sensitivity (1–5) × 6 (Max: 30 pts).
   - **Community Votes (20%)**: `(Votes received / Total votes cast) × 20` (Max: 20 pts).
   - **Queue Waiting Time (10%)**: `min(Days waiting, 30) × (10 / 30)` (Max: 10 pts).
   - **Total Score (0–100 pts)**: Dynamic ranking with full mathematical transparency and plain-English breakdown.

2. **Community Governance & Voting Integrity**:
   - Max **100 community members** enforced at registration.
   - Each member receives exactly **1 immutable vote** across all requests.
   - Real-time vote share calculation and instant leaderboard updates.

3. **User Experience & Roles**:
   - **Public / Unregistered Guests**: Can freely explore requests, search/filter by category, view ranked leaderboards, and inspect the algorithm explainability panel.
   - **Registered Community Members**: Can submit new resource requests and cast their community vote.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Lucide Icons, Axios |
| **Backend** | Node.js, Express, CORS, JSON Web Tokens (JWT), bcryptjs |
| **Database** | SQLite (Pure portable zero-dependency database) |
| **Styling** | Modern dark glassmorphism with high-contrast emerald & teal accents |

---

## 📁 Project Structure

```
crowd-resource-tool/
├── backend/
│   ├── algorithm/
│   │   └── weightedScore.js     # 4-factor scoring & explainability generator
│   ├── middleware/
│   │   └── auth.js              # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js              # Register (max 100), Login, Profile & Stats
│   │   ├── requests.js          # List, filter, submit requests
│   │   ├── votes.js             # 1-vote-per-member enforcement & status
│   │   └── ranking.js           # Ranked allocations computation
│   ├── db.js                    # SQLite database & initial seed data
│   ├── server.js                # Express API server
│   ├── test-api.js              # Automated integration tests
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Top navigation & user badge
│   │   │   ├── RequestCard.jsx     # Request cards on feed
│   │   │   ├── RankingCard.jsx     # Leaderboard item with score badge
│   │   │   ├── ScoreBreakdown.jsx  # Transparent algorithm explainability modal
│   │   │   └── VoteButton.jsx      # Interactive 1-vote button
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Session & vote state management
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Requests feed & community stats
│   │   │   ├── Rankings.jsx        # Ranked allocations & formula details
│   │   │   ├── Submit.jsx          # Request submission with baseline score preview
│   │   │   ├── Login.jsx           # Member sign-in + demo shortcuts
│   │   │   └── Register.jsx        # Public registration with 100-member cap
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── index.html
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or newer)
- npm (v9 or newer)
- [Git](https://git-scm.com/)

### 1. Clone or Open Project
```bash
cd crowd-resource-tool
```

### 2. Install & Run Backend
```bash
cd backend
npm install
npm start
```
The API server will run at `http://localhost:5000`.

### 3. Install & Run Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🔑 Demo Accounts

For quick testing, the database is pre-seeded with sample community members and realistic requests.

| Username | Password | Role | Voting Status |
|---|---|---|---|
| `alex_community` | `password123` | Member | 1 Vote Cast |
| `maria_health` | `password123` | Member | 1 Vote Cast |
| `david_safety` | `password123` | Member | 1 Vote Cast |
| `community_admin` | `password123` | Admin | 1 Vote Cast |

*You can also register a brand new member account with any username/password directly on the Register page.*

---

## 📡 API Endpoints Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | None | Register new user (enforces max 100 limit) |
| `POST` | `/api/auth/login` | None | Log in and receive JWT token |
| `GET` | `/api/auth/me` | JWT | Get current user profile and vote status |
| `GET` | `/api/auth/stats` | None | Public stats (members count, requests, total votes) |
| `GET` | `/api/requests` | None | Get all requests (optional query: `category`, `search`) |
| `POST` | `/api/requests` | JWT | Submit a new resource request |
| `POST` | `/api/votes` | JWT | Cast 1 community vote (immutable once cast) |
| `GET` | `/api/votes/mine` | JWT | Check if logged-in user has already voted |
| `GET` | `/api/ranking` | None | Get weighted-scored ranked allocation list with explainability |

---

## 🧪 Automated Testing

Run the automated API test suite:
```bash
cd backend
npm test
```

---

## 📤 Push to GitHub

To upload this project to your GitHub account:

```bash
# 1. In crowd-resource-tool directory:
git init
git add .
git commit -m "feat: complete Crowd-Sourced Resource Allocation tool with explainable weighted scoring"

# 2. Add your GitHub remote repository (replace with your repo URL):
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git

# 3. Push to GitHub:
git push -u origin main
```

---

## 📄 License
MIT License
