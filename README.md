# KAI Mastery App

A modern Calisthenics & Fitness Mastery web application styled with the luxury **Electric Violet / "Gym-Tech"** aesthetic inspired by Captain Workout and modern fitness apps.

## Architecture

```
kai mastery app/
├── backend/
│   ├── kai_mastery.db      <-- Local SQLite Database (stored strictly in project folder)
│   ├── db.js               <-- Native node:sqlite schema & query engine
│   ├── server.js           <-- Express API with JWT auth & bcrypt password hashing
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AuthScreen.tsx       <-- Styled Login & Signup screens
    │   │   └── DashboardScreen.tsx  <-- Post-login warrior dashboard & metrics
    │   ├── api.ts                   <-- Auth & API connector
    │   ├── types.ts                 <-- User & data types
    │   └── App.tsx
    ├── vite.config.ts
    └── package.json
```

## Quick Start

### 1. Start the Backend API (Port 5000)
```bash
cd "kai mastery app/backend"
npm start
```

### 2. Start the Frontend (Port 3000)
```bash
cd "kai mastery app/frontend"
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features Implemented

- **Design System**:
  - Primary Electric Violet (`#7C3AED` / `#6D28D9`)
  - Soft cool lavender background canvas (`#F4F3F9`)
  - Smooth 40px rounded card geometry (`rounded-[2.5rem]`)
  - High-contrast Obsidian Black pill actions (`#111827`)
  - Floating status pills: Streak 🔥, Biomechanics accuracy ⚡, and local DB indicator.
- **Authentication**:
  - **Sign Up**: Full name, email, password, target focus goal, and experience level selection.
  - **Login**: Email and password with show/hide password toggle.
  - **Token Management**: JWT tokens stored in localStorage with session persistence.
- **Local SQLite Database**:
  - Stored inside `kai mastery app/backend/kai_mastery.db`.
  - Zero external database services needed; runs locally out of the box.
