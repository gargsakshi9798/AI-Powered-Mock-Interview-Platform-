# InterviewIQ — AI-Powered Mock Interview Platform

InterviewIQ is a full-stack web application that helps candidates prepare for technical interviews using AI-generated questions, real-time evaluation, and detailed scorecards.

---

## Features

- **AI Mock Interviews** — Gemini AI generates role-specific questions based on your resume and job description
- **Live Interview Mode** — Timed question-answer sessions with early-stop logic
- **Practice Mode** — Topic and difficulty-based practice with instant AI feedback
- **Detailed Scorecards** — Radar charts, skill breakdowns, and improvement suggestions
- **Interview History** — Track all past sessions and performance trends
- **Admin Dashboard** — Manage users, view analytics, and monitor all sessions
- **JWT Authentication** — Secure login/register with role-based access (candidate / admin)
- **Resume Parsing** — Upload PDF resume for auto-filled interview context

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| AI | Google Gemini API |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Security | Helmet, express-rate-limit, express-validator |

---

## Project Structure

```
interviewiq_professional/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route-level pages (candidate, admin, public)
│   │   ├── context/         # Auth context
│   │   ├── hooks/           # Custom React hooks
│   │   └── config/          # Navigation config
│   └── package.json
│
└── server/                  # Express backend
    ├── controllers/         # Route handlers
    ├── routes/              # API route definitions
    ├── models/              # Mongoose models
    ├── services/            # Business logic (AI, evaluation)
    ├── middleware/          # Auth, validation middleware
    ├── utils/               # DB, Gemini, session helpers
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local) or a [MongoDB Atlas](https://www.mongodb.com/atlas/database) free cluster
- Google Gemini API key — get one free at [aistudio.google.com](https://aistudio.google.com/app/apikey)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/interviewiq.git
cd interviewiq
```

### 2. Setup the Server

```bash
cd server
npm install
```

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `server/.env`:

```env
MONGO_URI=mongodb://localhost:27017/interviewiq
JWT_SECRET=your_secret_here
GEMINI_API_KEY=your_gemini_key_here
```

Start the server:

```bash
npm run dev       # development (nodemon)
npm start         # production
```

Server runs on `http://localhost:5000`

---

### 3. Setup the Client

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173`

---

## Default Admin Account

On first server start, an admin account is auto-seeded using the credentials in your `.env`:

```
Email:    admin@interviewiq.com
Password: Admin@1234
```

Change these in your `.env` before deploying.

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/interview/start` | Start new interview session |
| POST | `/api/interview/answer` | Submit answer |
| GET | `/api/interview/history` | Get interview history |
| GET | `/api/interview/scorecard/:id` | Get session scorecard |
| POST | `/api/parse/resume` | Upload and parse resume PDF |
| GET/POST | `/api/practice/*` | Practice mode endpoints |
| GET | `/api/admin/*` | Admin-only endpoints |

---

## Environment Variables

See `server/.env.example` for all required variables.

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `GEMINI_API_KEY` | Google Gemini AI API key |
| `MAX_QUESTIONS` | Max questions per interview |
| `SESSION_EXPIRY_HOURS` | Session timeout in hours |

---

## Deployment Notes

- Set `CLIENT_URL` in server `.env` to your frontend's deployed URL (for CORS)
- Use MongoDB Atlas for production database
- Never commit your `.env` file — it's in `.gitignore`
- Build the frontend with `npm run build` inside the `client/` folder

---

## License

MIT
