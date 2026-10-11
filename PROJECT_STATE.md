# 📖 PROJECT STATE & HANDOVER

> **NOTE FOR AI ASSISTANT / ANTIGRAVITY AGENT:**  
> This file is a quick link to the complete master handover document:  
> **👉 See [ANTIGRAVITY_HANDOVER.md](file:///c:/Users/cishy/Documents/cishya%20IELTS%20prep/ANTIGRAVITY_HANDOVER.md) for 100% of the project context, architecture, rules, invariants, and instructions.**

## Quick Summary
- **App:** Cishya IELTS Prep (Full-stack IELTS Speaking Practice & Mock Exam)
- **Tech Stack:** React 18, Vite 8, Tailwind CSS, Three.js, Node.js Express, Firebase Auth & Firestore, Gemini 2.5 AI
- **Test Status:** 94 / 94 tests passing (`npm test -- --watchAll=false`)
- **Key Files:**
  - Handover Guide: `ANTIGRAVITY_HANDOVER.md`
  - 3D Background: `src/components/landing/OceanWavesIeltsBackground.jsx`
  - Scoring Engine: `src/utils/ieltsFeedbackEngine.js`
  - Backend Server: `backend/server.js`
  - Backend Gemini Client: `backend/utils/geminiClient.js`
  - Plan / Quota Matrix: `src/utils/planConfig.js` & `backend/services/quotaStore.js`
- **Commands:**
  - Start Frontend: `npm run dev` (Port 5173)
  - Start Backend: `cd backend && npm run dev` (Port 3001)
  - Run Tests: `npm test`
  - Production Build: `npm run build`
