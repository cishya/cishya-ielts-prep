# 🧠 Cishya IELTS Prep — Daily Plan & AI Diagnostics Master Blueprint

> **Status:** Planning Phase · Approved design before any code is written  
> **Scope:** Onboarding Flow · AI Issue Detection · Daily Plan Engine · Home Dashboard · Streak System

---

## 1. Core Philosophy

> The AI doesn't teach. It **watches you speak, catches your exact issues, and adjusts what you practice tomorrow.**

Every practice session — mock exam, AI partner, shadowing, studio, survival arcade — feeds into a **unified AI Diagnostics Layer**. That layer detects real problems across all 4 IELTS Speaking criteria:

| Criterion | AI watches for… |
|---|---|
| **Fluency & Coherence (FC)** | Long pauses (>2s), filler words (*um, uh, like, you know*), repetition of ideas, lack of discourse markers |
| **Lexical Resource (LR)** | Repeated basic words, missing collocations, low vocabulary range, overused phrases |
| **Grammatical Range & Accuracy (GRA)** | Simple sentence structures only, tense errors, agreement mistakes, missing complex clauses |
| **Pronunciation & Connected Speech (PR)** | Missing word linking, abrupt endings, flat intonation, individual sound issues |

The diagnosis result → stored as `weakPoints[]` → directly drives the **daily plan task weighting.**

---

## 2. The Onboarding Flow (First-Time Login)

Current funnel: `Sign up → Choose Plan → App`

### New funnel:

```
Sign up / Log in
    ↓
Choose Plan (Free / Plus / Pro)          ← already exists
    ↓
OnboardingModal — Step 1
  "What band score are you targeting?"
  → Band picker: 6.0 / 6.5 / 7.0 / 7.5 / 8.0 / 8.5
    ↓
OnboardingModal — Step 2
  "When is your exam?"
  → Toggle: [📅 Exact Date] | [🗓️ Approx. Month & Year]
  → Exact: date calendar input
  → Approximate: month dropdown + year (2026/2027)
    ↓
OnboardingModal — Step 3 (Diagnostic Gate)
  "Before we build your plan, take a quick 15-min diagnostic mock."
  → Single CTA: "Take Diagnostic Mock Now"
  → User takes MockExamView (full exam)
    ↓
MockExamView — on results:
  → AI extracts weakPoints from criteria scores
  → mockScore.criteria { fc, lr, gra, pr } — each scored 1–9
  → weakPoints = criteria where score < (targetBand - 0.5)
  → Saves: diagnosticDone = true, weakPoints = [...]
    ↓
Daily Plan Generated
  → generateDailyPlan(user, weakPoints, daysRemaining)
  → Shows plan preview: "Your 30-Day Plan is Ready ✨"
  → CTA: "Let's go!" → lands on Home tab with dashboard widget
```

### What's saved to `user` object after onboarding:
```js
{
  targetScore: '7.5',
  examDate: '2026-12-15',        // ISO date string
  examDateApprox: false,         // true if they picked month+year only
  diagnosticDone: true,
  weakPoints: ['gra', 'pr'],     // criteria codes below target
  onboardingDone: true
}
```

---

## 3. AI Diagnostics Layer — How It Works

This is the heart of the system. **Every practice session is an input.**

### 3a. Sessions that feed the AI:

| Session | What AI captures |
|---|---|
| **Mock Exam** | All 4 criteria scores from `mockScore.criteria` |
| **AI Partner (30-min)** | Conversation transcript → AI scores FC + LR on exit |
| **Speaking Studio** | WPM, filler count, topic coverage |
| **Fluency Survival Arcade** | HP drain events = FC issues; filler HP drain = LR issues |
| **Shadowing Lab** | Completion rate, skipped segments = PR issues |
| **Connected Speech Gym** | Incorrect linking attempts = PR issues |

### 3b. What the AI does with captures:

After each session → Gemini API call:
```
Input: transcript + session type + existing weakPoints[]
Output: {
  detectedIssues: [
    { criterion: 'gra', issue: 'overusing simple present tense', severity: 'high' },
    { criterion: 'fc',  issue: 'filler "you know" used 8 times', severity: 'medium' },
    { criterion: 'pr',  issue: 'missing linking on consonant clusters', severity: 'low' }
  ],
  suggestedFocus: ['gra', 'fc'],
  positiveNote: 'Strong use of Band 8+ collocations in Part 2'
}
```

### 3c. Issue accumulation (rolling weights):

```js
// cishya_ai_diagnostics  (localStorage + Firestore)
{
  fc:  { score: 6.5, issues: ['long pauses in Part 1', 'filler: you know x8'], weight: 3 },
  lr:  { score: 7.5, issues: ['strong collocations'], weight: 1 },
  gra: { score: 6.0, issues: ['simple tenses only', 'no conditionals used'], weight: 4 },
  pr:  { score: 6.5, issues: ['missing consonant linking'], weight: 2 },
  lastUpdated: '2026-10-02',
  sessionCount: 7
}
```

`weight` = how many sessions flagged this criterion. Higher weight = more daily plan slots.

---

## 4. Daily Plan Engine

### 4a. Generation Logic

```js
function generateDailyPlan(user, diagnostics, today) {
  const daysLeft = daysBetween(today, user.examDate);
  const phase = daysLeft > 45 ? 'foundation' : daysLeft > 14 ? 'intensive' : 'sprint';
  const dayOfWeek = today.getDay();

  // Base tasks — every single day:
  const baseTasks = [
    { id: 'part1-drill',   label: 'Part 1 Topic Drill',        criterion: 'fc',  duration: 15, tab: 'part1' },
    { id: 'part2-story',   label: 'Part 2 Master Story',       criterion: 'lr',  duration: 15, tab: 'master-stories' },
    { id: 'part3-discuss', label: 'Part 3 Discussion',         criterion: 'fc',  duration: 15, tab: 'part3' },
    { id: 'vocab-tfm',     label: 'Vocab Transformer',         criterion: 'lr',  duration: 10, modal: 'vocab' },
    { id: 'shadowing',     label: 'Shadowing Lab (30 min)',    criterion: 'pr',  duration: 30, tab: 'shadowing' },
  ];

  // Conditional tasks — added based on weakPoints:
  const conditionalTasks = [
    { id: 'grammar-coach', label: 'Grammar Coach',             criterion: 'gra', duration: 15, modal: 'grammar' },
    { id: 'connected',     label: 'Connected Speech Gym',      criterion: 'pr',  duration: 15, modal: 'connected' },
    { id: 'survival',      label: 'Fluency Survival Arcade',   criterion: 'fc',  duration: 10, modal: 'survival' },
    { id: 'ai-partner',    label: 'AI Partner Session',        criterion: 'fc',  duration: 30, modal: 'ai-partner' },
  ];

  // Weekly tasks — specific days only:
  const weeklyTasks = [
    { id: 'mock-exam', label: 'Full Mock Exam', criterion: 'all', duration: 15, tab: 'mock-exam', day: 1 }, // Monday
  ];
  if (phase === 'sprint') weeklyTasks.push(
    { id: 'mock-exam-2', label: 'Sprint Mock Exam', criterion: 'all', duration: 15, tab: 'mock-exam', day: 4 }
  );

  // Sort by worst criterion weight → add top 2 weak-point tasks:
  const sortedWeak = Object.entries(diagnostics)
    .filter(([k]) => ['fc', 'lr', 'gra', 'pr'].includes(k))
    .sort((a, b) => b[1].weight - a[1].weight)
    .map(([k]) => k);

  const todayTasks = [...baseTasks];
  sortedWeak.slice(0, 2).forEach(criterion => {
    const task = conditionalTasks.find(t => t.criterion === criterion);
    if (task) todayTasks.push(task);
  });

  const todayWeekly = weeklyTasks.find(t => t.day === dayOfWeek);
  if (todayWeekly) todayTasks.push(todayWeekly);

  return {
    generatedDate: today.toISOString().split('T')[0],
    phase,
    daysLeft,
    tasks: todayTasks.map(t => ({ ...t, done: false }))
  };
}
```

### 4b. Task Completion Hooks

Each existing completion handler in `App.jsx` gets one extra call:

```js
handleSessionComplete()         → markTaskDone('mock-exam')
handleIncrementShadowing()      → markTaskDone('shadowing')
// closing AI Partner modal     → markTaskDone('ai-partner')
// closing Survival modal       → markTaskDone('survival')
// closing Connected Speech     → markTaskDone('connected')
// closing Grammar Coach        → markTaskDone('grammar-coach')
// Vocab Transformer on output  → markTaskDone('vocab-tfm')
```

### 4c. Daily Reset

On first app open of a new day:
```js
if (dailyPlan.generatedDate !== today) {
  // Check yesterday's completion before resetting
  const tasksCompletedYesterday = dailyPlan.tasks.filter(t => t.done).length;
  if (tasksCompletedYesterday >= 4) incrementStreak();
  else if (tasksCompletedYesterday === 0) breakStreak();
  // else: partial — streak protected, shows warning

  setDailyPlan(generateDailyPlan(user, diagnostics, today));
}
```

---

## 5. Home Dashboard Widget

Placed **above** the feature card grid in `HomeView.jsx`.  
Only shown when `user.onboardingDone === true`.

### Visual layout:

```
┌──────────────────────────────────────────────────────────────┐
│  🗓️ Day 18 of 60  ·  Target Band 7.5  ·  42 days left        │
├──────────────────────────────────────────────────────────────┤
│  TODAY'S MISSION                ██████████░░  5 / 7  71%     │
│                                                              │
│  ✅  Part 1 Topic Drill · 15 min                             │
│  ✅  Part 2 Master Story · 15 min                            │
│  ✅  Vocab Transformer · 10 min                              │
│  ✅  Part 3 Discussion · 15 min                              │
│  ✅  Shadowing Lab · 30 min                                  │
│  ◻️   Grammar Coach · 15 min  ⚠️ Weak Area        [→ Go]     │
│  ◻️   Full Mock Exam · 15 min  📅 Weekly           [→ Go]    │
├──────────────────────────────────────────────────────────────┤
│  🔥 12-day streak  ·  2/3 mocks this week  ·  Phase: Intensive│
└──────────────────────────────────────────────────────────────┘
```

### UI Details:
- **[→ Go]** on each incomplete task → navigates to right tab OR opens right modal
- **⚠️ Weak Area** badge = AI flagged this criterion as the user's weak point
- **📅 Weekly** badge = only appears on the designated day
- Progress bar: liquid cyan gradient, same style as existing bars
- Widget uses `glass-panel` with shiny border (same as nav capsule)
- Mobile: horizontal scrollable task chips

---

## 6. AI Auto-Generated Issue Notes

After every session that has transcript/measurable output, an AI Note is **automatically** saved to NotesView:

```
📋 AI Diagnostic Note — Mock Exam · Oct 2, 2026
─────────────────────────────────────────────────────
⚠️ Fluency & Coherence
   · Long pause detected before Part 3 Q2 (>3 seconds)
   · Filler "you know" used 6 times

⚠️ Grammatical Range
   · All responses used simple present/past — no conditionals, no passive
   · Practice: "if I were to…", "it is often argued that…", "had I been…"

✅ Lexical Resource
   · Strong: "left an indelible mark", "pivotal turning point" used naturally

🎯 Tomorrow prioritized: Grammar Coach + Fluency Survival Arcade
```

These notes:
- Appear in NotesView with `type: 'AI Diagnostic'` style badge
- Are separated from user-saved Golden Notes
- Generated **automatically on session end** — zero effort from user
- Feed back into `diagnostics` state to update weighting

---

## 7. Streak & Motivation System

```js
// cishya_streak  (localStorage)
{
  count: 12,
  lastCompletedDate: '2026-10-01',
  longestStreak: 18,
  weeklyMocks: [false, true, true],   // Mon/Wed/Fri this week
}
```

### Rules:
- **+1 streak** = 4+ tasks done in a day
- **Streak broken** = 0 tasks done (missed day)
- **Streak protected** = 1–3 tasks done → streak holds but shows ⚡ "at risk" warning
- Displayed in: Home widget footer, AnalyticsView, small 🔥 next to profile in Navbar

---

## 8. Grammar Coach (The Missing Piece)

New modal: `GrammarCoachModal.jsx`

Triggered via daily plan task → modal opens. **AI-powered, not manual drills.**

### Section 1 — Sentence Upgrader
User speaks or types a basic response → AI rewrites it with:
- Conditionals: *"If I had the chance, I would undoubtedly…"*
- Relative clauses: *"…which, in retrospect, proved to be pivotal…"*
- Passive voice: *"It is widely acknowledged that…"*
- Nominalization: *"The rapid urbanization of major cities…"*

### Section 2 — Error Catch Replay
Shows AI-flagged errors from user's last session:
`[what you said]` → `[what you should say]` + brief explanation

### Section 3 — Structure Roulette
Random IELTS Part 3 topic + a grammar structure to use → user speaks it → AI scores **only the grammar structure**, not full band score

---

## 9. New State in App.jsx

```js
const [dailyPlan, setDailyPlan]       = useState(() => loadOrGenerate());
const [streak, setStreak]             = useState(() => loadStreak());
const [diagnostics, setDiagnostics]   = useState(() => loadDiagnostics());
const [onboardingOpen, setOnboardingOpen] = useState(
  user && !user.onboardingDone
);
const [grammarCoachOpen, setGrammarCoachOpen] = useState(false);

// New localStorage keys:
// cishya_daily_plan
// cishya_streak
// cishya_ai_diagnostics
// (user object gains: onboardingDone, diagnosticDone, weakPoints, examDate, targetScore)
```

---

## 10. New Files to Create

| File | Purpose |
|---|---|
| `OnboardingModal.jsx` | 3-step onboarding (band → date → diagnostic prompt) |
| `DailyPlanWidget.jsx` | "Today's Mission" card in HomeView |
| `GrammarCoachModal.jsx` | Grammar practice powered by AI |
| `useDailyPlan.js` | Custom hook: generate plan, mark tasks, daily reset |
| `useStreak.js` | Custom hook: streak tracking, weekly mock counter |
| `useDiagnostics.js` | Custom hook: accumulate AI issues, update weights |
| `aiDiagnostics.js` | Pure functions: parse session output → detected issues |

---

## 11. Existing Files to Modify

| File | What changes |
|---|---|
| `App.jsx` | Add new state + hooks; wire `markTaskDone()` to existing handlers; add OnboardingModal + GrammarCoachModal |
| `HomeView.jsx` | Add `<DailyPlanWidget>` above feature cards when `onboardingDone` |
| `MockExamView.jsx` | On results: extract weakPoints; call `onDiagnosticComplete(mockScore, weakPoints)` |
| `NotesView.jsx` | Add `type: 'AI Diagnostic'` note card style |
| `AnalyticsView.jsx` | Add streak display + diagnostics weight bars |
| `Navbar.jsx` | Add 🔥 streak counter near profile button |

---

## 12. Build Order

```
Phase 1 — Data Layer (no UI yet)
  useDiagnostics.js · useDailyPlan.js · useStreak.js · aiDiagnostics.js

Phase 2 — Onboarding
  OnboardingModal.jsx (3 steps) → wired to App.jsx handleLoginSuccess

Phase 3 — Daily Plan Widget
  DailyPlanWidget.jsx → added to HomeView.jsx

Phase 4 — AI Issue Detection
  MockExamView.jsx → onDiagnosticComplete()
  AI Partner → transcript analysis on close
  Auto-generate AI Diagnostic Notes to NotesView

Phase 5 — Grammar Coach
  GrammarCoachModal.jsx

Phase 6 — Polish
  Streak flame in Navbar · Diagnostics section in AnalyticsView
```

---

> **Core rule:** The user never manually decides what to practice.  
> The AI watches every session, catches the exact issues, and builds tomorrow's plan automatically.  
> They just show up and follow it.
