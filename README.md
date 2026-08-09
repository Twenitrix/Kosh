# 🏰 KOSH — Retro RPG Gamified Personal Finance

**KOSH** is a retro 8-bit gamified personal finance ledger that transforms budgeting and saving into a medieval kingdom-building RPG. Inspired by *Habitica* and classic 16-bit RPGs, KOSH allows you to track expenses, set budget walls, complete savings quests, and build a glorious empire.

---

## 📸 Screenshots

### ⚔️ The Royal Treasury Dashboard
Behold your castle keep, active missions, marketplace transaction panel, savings quests, and real-time financial stats inside a retro pixel CRT screen layout:
![Dashboard Overview](./screenshots/dashboard.png)

### 🏰 Castle Progression Tiers
Watch your realm upgrade dynamically through 5 visual levels based on your XP:
![Castle Progressive Levels](./screenshots/castle.png)

---

## 🌟 Key Features

1. **🏡 Castle Keep Progression (5 Levels)**
   * **Level 1 (Apprentice Village 🏡):** A humble log cottage.
   * **Level 2 (Builder Keep 🏰):** A solid stone keep with basic spires.
   * **Level 3 (Knight Castle 🛡️):** Adds pointy blue roofs and defensive walls.
   * **Level 4 (Ruler Kingdom 👑):** Triple watchtowers, massive battlements, and a golden gate.
   * **Level 5 (Emperor Empire 🌟):** A glorious golden fortress with beacon lights and crown-domed central towers.
   * *Economic Threat:* Overspending on your budget caps triggers rainstorms and lightning raids `⛈️` on your keep!

2. **🌾 The Farms (Monthly Harvest)**
   * Input your monthly income harvest to seed your kingdom's treasury.

3. **⚖️ The Marketplace (Expense Logs)**
   * Log market transactions and category spending. 

4. **🗝️ The Treasury (Savings Quests)**
   * Launch construction quests to build vaults (savings goals) and deposit gold coins to secure your realm's future.

5. **📜 Royal Missions (Scrolls)**
   * Fulfill active budget challenges to earn XP and chests filled with gold coins.

6. **🧙‍♂️ Grand Chancellor AI (Royal Advisor)**
   * Talk to your Grand Chancellor (powered by **Llama 3.1 8B**) for budget strategies, ledger analytics, and spending forecasts in full medieval RP character.

---

## ⚡ Tech Stack & Architecture

* **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Google Pixel Fonts (`Press Start 2P`, `VT323`).
* **Database & API:** 100% Client-Side LocalStorage Mock Database layer allowing instant, stateless hosting on Vercel with zero database configuration.
* **AI Engine:** Direct secure browser fetch calling Meta's Llama-3.1 model via the NVIDIA API catalog.

---

## 🚀 1-Click Deployment (Vercel)

KOSH is designed to build and deploy immediately on Vercel with zero server setup or database configurations:

1. Import your repository to [Vercel](https://vercel.com).
2. Configure project parameters:
   * **Root Directory:** `frontend`
   * **Framework Preset:** `Vite`
   * **Environment Variables:** *(Leave completely empty!)*
3. Click **Deploy**. Your pixel kingdom is live!
