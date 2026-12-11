# MedLink — Multimodal AI Medical Screening & Clinical Decision Support

MedLink is a full-stack clinical decision-support prototype built with **React (Vite)**, **Node.js + Express**, **MongoDB**, and **Google Gemini API**. It connects patients and clinicians through structured PDF record management, timed-access sharing, and multimodal AI screening with human-in-the-loop review.

> **Disclaimer:** MedLink is a decision-support prototype, not a diagnostic tool. All AI outputs use non-diagnostic language (*"possible findings"*, *"suggests"*, *"requires clinical confirmation"*).

---

## Demo Logins (Seeded Automatically)

- **Doctor Portal:**
  - Email: `doctor@demo.com`
  - Password: `doc123`
  - Name: Dr. Demo Sharma (Department: Radiology)
- **Patient Portal:**
  - Email: `patient@demo.com`
  - Password: `pat123`
  - Name: Demo Patient (pre-seeded with 3 sample reports)

---

## Setup Instructions

### 1. Backend
```bash
cd backend
cp .env.example .env
# Add your GEMINI_API_KEY in .env (keep DEMO_MODE=true for demo/testing, false in production)
npm install
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
