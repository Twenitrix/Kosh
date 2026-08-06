# Product Requirements Document (PRD)
## KOSH — Build Your Kingdom, Master Your Money

**Team:** Nankhatai (Ayush Dharmendra Giri, Divyam Pradeep Pathak)
**Event:** PixxelHack 2.0 Webathon
**Problem Statement:** #4 — Personal Finance Tracker

---

## 1. Overview

KOSH reframes personal finance tracking as kingdom-building. Instead of a spreadsheet-style dashboard, users manage a "kingdom" — income becomes Farms, spending becomes the Market, savings becomes the Treasury, and financial discipline is expressed through a single Prosperity Score. The goal is to make budgeting feel like progress in a game rather than a chore.

## 2. Problem Statement

Students and young professionals rarely track spending consistently. Existing finance trackers are functional but emotionally flat — they show numbers without motivating better behavior. Drop-off is high because there's no reward loop tied to good financial habits.

## 3. Goals

- Provide all core finance-tracking functionality (income/expense logging, monthly summaries, category breakdown, savings goals, charts) as required by the problem statement.
- Layer a gamified system on top that increases daily engagement and repeat usage without compromising the accuracy or clarity of the underlying financial data.
- Ship a frontend-only MVP deployable within the hackathon timeline.

## 4. Non-Goals (for MVP)

- No real bank/UPI integration — manual transaction entry only.
- No multi-user or social/leaderboard features in v1.
- No backend persistence — local storage only (explicitly listed as a feasibility/viability decision in the deck).

## 5. Target Users

Students, freelancers, and early-career professionals — as stated in the deck's Viability section: large, growing audience with real, everyday financial management needs and low tolerance for complex tools.

## 6. Core Features (Must-Have)

| Feature | Description |
|---|---|
| Transaction Tracker | Add/edit/delete income and expense entries with category tagging |
| Monthly Summary | Aggregated income, expenses, and balance for the current month |
| Category-wise Spending | Visual breakdown of expenses by category (donut/pie) |
| Savings Goals | User-defined goal with target amount, deadline, and progress tracking |
| Charts | Chart.js-based visualizations for spending trends and category splits |
| Kingdom Progression | Districts/tiers that upgrade as financial habits improve |
| Prosperity Score | Single composite score representing overall financial health |
| Royal Missions | Time-boxed challenges (e.g., "save ₹15,000 this month") with XP/coin rewards |
| Economic Threats | Warnings/penalties triggered by overspending patterns |
| Monthly Report | Full performance summary of the kingdom for the month |

## 7. Gamification Layer (Differentiator)

- **XP & Coins** — earned per logged transaction and completed mission.
- **Streaks** — consecutive days of engagement tracked and displayed.
- **Kingdom Tiers** — unlockable progression stages (e.g., Apprentice → Builder) as Prosperity Score rises.
- **Missions** — recurring and one-off challenges tied to real financial behaviors (saving, staying under budget).
- **Prosperity Score** — a derived metric combining budget adherence, savings progress, and consistency into one number the user can watch grow.

Design rationale (from research slide): gamification is used specifically to address the "User Consistency" risk — the deck's own mitigation for users losing interest over time is gamification, streaks, and rewards.

## 8. User Stories

- As a student, I want to log an expense in under 10 seconds so tracking doesn't feel like a chore.
- As a user, I want to see one number (Prosperity Score) that tells me how I'm doing financially without reading a full report.
- As a user, I want a savings goal that feels like progress toward something (a "quest"), not just a percentage bar.
- As a user, I want to be warned before I overspend in a category, framed constructively rather than as a scolding notification.

## 9. Success Metrics (for demo/judging purposes)

- Time-to-first-transaction (should be near-instant, no login friction for MVP).
- Visual clarity of Prosperity Score and category breakdown at a glance.
- Perceived "delight" of mission completion / level-up moments (qualitative, judged live).

## 10. Risks & Mitigations (from deck)

| Risk | Mitigation |
|---|---|
| Users lose interest over time | Gamification, streaks, rewards |
| Sensitive financial data exposure | Local-storage-only MVP; no data leaves device |
| Feature overload hurting usability | Strict MVP scope; iterate post-feedback |
| Future scalability | Modular component architecture, cloud-ready design |

## 11. Out of Scope / Future Roadmap

- AI-powered financial recommendations (mentioned as future potential in deck).
- Backend sync and multi-device support.
- Analytics/integrations beyond MVP charting.
