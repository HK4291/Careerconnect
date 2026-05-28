# HRConnect Pro – CareerOS 🚀

> **A Career Operating System** — AI + Human career guidance with in-app audio/video calls, job discovery, and gamified career readiness tracking.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|------------------------------------------------|
| Frontend   | React 18, Vite 5, Tailwind CSS, Framer Motion, Zustand, React Query |
| Backend    | Node.js (ESM), Express, Socket.io              |
| Database   | SQL Server 2019+                               |
| Calls      | Daily.co WebRTC                                |
| Payments   | Razorpay                                       |
| Auth       | JWT (RS256)                                    |

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- SQL Server 2019+ (local or Azure SQL)
- Daily.co account (free tier works for dev)
- Razorpay account (test mode)

### 2. Database Setup

```bash
# Open SQL Server Management Studio or sqlcmd and run in order:
sqlcmd -S localhost -U sa -P YourPassword -i database/schema/01_tables.sql
sqlcmd -S localhost -U sa -P YourPassword -i database/schema/02_indexes.sql
sqlcmd -S localhost -U sa -P YourPassword -i database/procedures/01_stored_procedures.sql
sqlcmd -S localhost -U sa -P YourPassword -i database/views/01_views.sql
sqlcmd -S localhost -U sa -P YourPassword -i database/seeds/01_seed_data.sql
```

### 3. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials, Daily.co key, Razorpay keys
npm install
npm run dev
# Server runs on http://localhost:5000
```

### 4. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit .env with your Razorpay public key
npm install
npm run dev
# App runs on http://localhost:5173
```

---

## Demo Credentials

| Role        | Email                   | Password    |
|-------------|-------------------------|-------------|
| Candidate   | candidate@demo.com      | Demo@1234   |
| Consultant  | consultant@demo.com     | Demo@1234   |
| Admin       | admin@demo.com          | Demo@1234   |

---

## Project Structure

```
hrconnect-pro/
├── frontend/                    # React (Vite) app
│   └── src/
│       ├── pages/
│       │   ├── auth/            # Login, Register, Onboarding
│       │   ├── candidate/       # Dashboard, Jobs, Consultants, Calls, Progress
│       │   ├── consultant/      # Dashboard, Availability, Earnings, Sessions
│       │   └── admin/           # Dashboard, Consultants, Revenue
│       ├── components/shared/   # Layouts (Candidate, Consultant, Admin)
│       ├── store/               # Zustand auth store
│       ├── hooks/               # useSocket, useDebounce
│       └── utils/               # Axios instance
│
├── backend/                     # Node.js / Express API
│   └── src/
│       ├── config/              # Database connection pool
│       ├── controllers/         # auth, candidate, consultant, job, session, payment, admin
│       ├── middleware/          # JWT auth, role guard
│       └── routes/              # All API routes
│
└── database/                    # SQL Server
    ├── schema/                  # Tables + Indexes
    ├── procedures/              # Stored Procedures
    ├── views/                   # Reporting views
    └── seeds/                   # Demo data
```

---

## Hooked Model Implementation

This product is built around Nir Eyal's **Hooked Model**:

| Hook Stage      | Implementation                                                  |
|-----------------|----------------------------------------------------------------|
| **Trigger**     | Email notifications, streak counters, "Free call" banners      |
| **Action**      | One-tap consultant booking, quick job apply                    |
| **Variable Reward** | Career Readiness Score boost, badges, job matches          |
| **Investment**  | Onboarding data, reviews post-call, next-steps commitments     |

---

## API Reference

### Auth
| Method | Endpoint            | Description        |
|--------|---------------------|--------------------|
| POST   | /api/auth/register  | Register new user  |
| POST   | /api/auth/login     | Login              |
| GET    | /api/auth/me        | Current user       |

### Candidate
| Method | Endpoint                    | Description           |
|--------|-----------------------------|-----------------------|
| GET    | /api/candidate/dashboard    | Dashboard data        |
| POST   | /api/candidate/onboarding   | Save onboarding       |
| GET    | /api/candidate/progress     | Career progress       |
| GET    | /api/candidate/call-status  | Free call eligibility |

### Sessions (Calls)
| Method | Endpoint                   | Description        |
|--------|----------------------------|--------------------|
| POST   | /api/sessions/book         | Book a session     |
| GET    | /api/sessions/:id          | Session + Daily token |
| GET    | /api/sessions/:id/summary  | Post-call summary  |
| POST   | /api/sessions/:id/review   | Submit rating      |

### Payments
| Method | Endpoint               | Description           |
|--------|------------------------|-----------------------|
| POST   | /api/payments/verify   | Verify Razorpay payment |

---

## Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy dist/ to Vercel
```

### Backend → Render / Railway
```bash
# Set environment variables in dashboard
# Start command: node src/server.js
```

### Database → Azure SQL
- Create Azure SQL Database (Basic tier ~$5/month for dev)
- Update DB_SERVER in .env to your Azure SQL server URL
- Enable "Allow Azure services" in firewall settings

---

## License
Proprietary – HRConnect Pro © 2025. All rights reserved.
