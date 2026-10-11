# 🎓 Cishya IELTS Prep

A production-grade, evidence-based IELTS Speaking preparation platform featuring 3D liquid glass ocean aesthetics, realistic AI examiner personas, strict band scoring, and comprehensive mock exams.

---

## 🤖 AI Assistant / Antigravity Handover Instructions

If you are continuing development on this project using Google Antigravity or another AI coding assistant:
👉 **Read [ANTIGRAVITY_HANDOVER.md](./ANTIGRAVITY_HANDOVER.md) first!**

It contains:
- Complete system architecture & technology stack
- Core non-negotiable invariants (strict scoring rules, 94 passing tests)
- 3D ocean wave physics & particle system specifications
- Multi-language localization guidelines (Uzbek, Russian, English)
- Directory layout & file map
- Running commands & environment variable configuration
- Roadmap of next tasks

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Frontend
npm install

# Backend
cd backend && npm install
cd ..
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the root folder, and `backend/.env.example` to `backend/.env`. Add your `GEMINI_API_KEY` in `backend/.env`.

### 3. Run Development Servers
```bash
# Terminal 1: Frontend (http://localhost:5173)
npm run dev

# Terminal 2: Backend (http://localhost:3001)
cd backend && npm run dev
```

### 4. Run Test Suite
```bash
npm test -- --watchAll=false
```
All 94 tests must pass cleanly.

### 5. Build for Production
```bash
npm run build
```
Generates production assets in `dist/`.
