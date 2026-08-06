# Technical Requirements Document (TRD)
## KOSH — Build Your Kingdom, Master Your Money

**Team:** Nankhatai (Ayush Dharmendra Giri, Divyam Pradeep Pathak)
**Event:** PixxelHack 2.0 Webathon

---

## 1. Technology Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js | SSR/routing, fast dev velocity for hackathon timeline |
| UI Library | React | Component architecture |
| Language | TypeScript | Type safety across transaction/gamification models |
| Styling | Tailwind CSS | Rapid, consistent styling; matches monochrome design system |
| Charts | Chart.js | Monthly summary bars, category donut |
| Animation | Framer Motion | Level-up, mission-complete, and progress-bar transitions |
| Storage (MVP) | Local Storage | No backend; zero infrastructure cost, per feasibility notes |
| Deployment | Vercel | One-click deploy, matches frontend-first approach |

**Architecture principle:** Frontend-first, responsive design, modular components, consistent "Pixel UI" visual language (as stated in deck footer).

## 2. System Flow

```
User
  └─> Add Transaction
        └─> Transaction Engine
              ├─> Analytics Engine (Charts & Insights)
              │     └─> Analytics Update
              └─> Kingdom Engine (Gamification)
                    └─> Buildings/Tier Update
                          └─> Dashboard Refresh
                                └─> Progress Saved (Local Storage)
```

## 3. Core Modules

### 3.1 Transaction Engine
- Handles create/edit/delete of transactions.
- Validates amount, category, date, type (income/expense).
- Emits events consumed by both the Analytics Engine and Kingdom Engine (decoupled — a bug in one must not corrupt the other).

### 3.2 Analytics Engine
- Computes monthly summary (income − expense, running balance).
- Computes category-wise aggregation for the donut chart.
- Computes month-over-month trend data for the bar chart.
- Pure derived state — recalculated from transaction history, never stored redundantly, to avoid drift.

### 3.3 Kingdom Engine (Gamification)
- Maintains: XP, Coins, Streak, Kingdom Tier, Prosperity Score, active Missions, unlocked Achievements.
- **Prosperity Score formula (proposed):** weighted composite of (a) budget adherence %, (b) savings goal progress %, (c) logging consistency (streak-based). Exact weights to be tuned during implementation/testing.
- **XP curve:** exponential (e.g., `xpForTier(n) = base * growthRate^n`) so later tiers require sustained good behavior, not just volume of transactions.
- **Streak logic:** compares `lastLoggedDate` to current date on load; increments, resets, or applies decay accordingly. No server-side cron needed since it's a client-side, on-load check.
- **Mission engine:** each mission has a target condition (e.g., `savingsProgress >= targetAmount`), a reward (XP + coins), and a status (active/complete/failed). Evaluated against Analytics Engine outputs.
- **Economic Threats:** triggered when category spend exceeds a defined cap; surfaces as a warning state rather than a blocking action.

### 3.4 Data Models

```ts
type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string; // ISO
  note?: string;
};

type SavingsGoal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
};

type Mission = {
  id: string;
  title: string;
  description: string;
  targetType: "savings" | "budgetCap" | "streak";
  targetValue: number;
  rewardXP: number;
  rewardCoins: number;
  status: "active" | "complete" | "failed";
};

type KingdomState = {
  xp: number;
  coins: number;
  streak: number;
  lastLoggedDate: string;
  tier: string;
  prosperityScore: number;
  achievements: string[];
};
```

## 4. Storage Strategy (MVP)

- All state (`transactions`, `savingsGoals`, `missions`, `kingdomState`) persisted to `localStorage` under versioned keys.
- No PII beyond what the user manually enters; no data transmitted off-device in MVP — addresses the "Data Privacy" risk from the PRD by design, not policy.
- Migration path noted for post-MVP: swap local storage for a backend (e.g., Supabase/Firebase) without changing the Analytics/Kingdom Engine interfaces, since both operate on in-memory derived state regardless of persistence layer.

## 5. Non-Functional Requirements

- **Responsive:** must work cleanly from mobile width up to desktop (explicit deck requirement).
- **Performance:** all derived calculations (analytics, prosperity score) should run in-memory on transaction change — no perceptible lag for typical transaction volumes (hundreds, not millions, of records).
- **Accessibility:** sufficient color contrast for the monochrome + accent palette; keyboard-navigable nav and forms.
- **Resilience:** corrupted or missing localStorage data should fail gracefully to an empty-state dashboard, not crash the app.

## 6. Implementation Process (per deck)

1. Research
2. Wireframing
3. UI Design
4. Frontend Development
5. Gamification Engine
6. Testing
7. Deployment

## 7. Testing Considerations

- Unit tests for Analytics Engine calculations (category aggregation, monthly totals) — these are the most bug-prone area given multiple derived views of the same data.
- Unit tests for Kingdom Engine (XP curve, streak decay logic, mission completion conditions).
- Manual QA pass for gamification "moments" (level-up, mission complete, threat warning) across breakpoints.

## 8. Deployment

- Vercel, connected to the team's repository.
- Environment-agnostic since there is no backend/API keys required for MVP.
