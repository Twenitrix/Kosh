// 100% Client-Side Local Storage-Based API Mock Layer
// This removes the database and Express backend entirely.
// All data resides in the user's browser localStorage.
// LLM AI advisor queries are sent directly to the NVIDIA catalog using the user's private key.

const DEFAULT_USER = {
  id: 'seeded-user-id',
  email: 'chancellor@kosh.com',
  name: 'Chancellor Ayush',
  coins: 500,
  xp: 150,
  tier: 'Builder Keep',
  prosperityScore: 85,
  streak: 4
};

const DEFAULT_MISSIONS = [
  { id: 'm1', name: 'First Crops', description: 'Log your first income harvest', rewardXp: 50, rewardCoins: 100, isCompleted: false, isClaimed: false },
  { id: 'm2', name: 'Construct Vault', description: 'Create a savings quest', rewardXp: 75, rewardCoins: 150, isCompleted: false, isClaimed: false },
  { id: 'm3', name: 'Shield of Thrift', description: 'Keep monthly food spending under budget', rewardXp: 100, rewardCoins: 200, isCompleted: false, isClaimed: false }
];

const DEFAULT_TRANSACTIONS = [
  { id: 't1', amount: 3500, type: 'INCOME', category: 'Salary', note: 'Monthly stipend harvest', createdAt: new Date().toISOString() },
  { id: 't2', amount: 450, type: 'EXPENSE', category: 'Food & Dining', note: 'Rations at tavern', createdAt: new Date().toISOString() }
];

const DEFAULT_BUDGETS = [
  { id: 'b1', category: 'Food & Dining', limitAmount: 2000 }
];

const DEFAULT_SAVINGS = [
  { id: 's1', name: 'Royal Guard Armor', targetAmount: 5000, currentAmount: 1500, isCompleted: false }
];

// Database initializers
function getStorageItem<T>(key: string, defaultValue: T): T {
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  return JSON.parse(item);
}

function setStorageItem<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Logic: recalculate user status metrics based on transactions and budgets
function updateKingdomMetrics() {
  const user = getStorageItem('kosh_user', DEFAULT_USER);
  const txs = getStorageItem('kosh_transactions', DEFAULT_TRANSACTIONS);
  const budgets = getStorageItem('kosh_budgets', DEFAULT_BUDGETS);
  const goals = getStorageItem('kosh_savings_goals', DEFAULT_SAVINGS);
  const missions = getStorageItem('kosh_missions', DEFAULT_MISSIONS);

  // Calculate monthly stats
  const incomes = txs.filter((t: any) => t.type === 'INCOME').reduce((sum: number, t: any) => sum + t.amount, 0);
  const expenses = txs.filter((t: any) => t.type === 'EXPENSE').reduce((sum: number, t: any) => sum + t.amount, 0);
  const balance = incomes - expenses;

  // Calculate budget utilization and potential economic threat
  const foodBudget = budgets.find((b: any) => b.category === 'Food & Dining');
  const foodExpenses = txs
    .filter((t: any) => t.type === 'EXPENSE' && t.category === 'Food & Dining')
    .reduce((sum: number, t: any) => sum + t.amount, 0);

  let newScore = 100;
  if (foodBudget && foodBudget.limitAmount > 0) {
    const ratio = foodExpenses / foodBudget.limitAmount;
    if (ratio > 1) {
      newScore = Math.max(10, Math.round(100 - (ratio - 1) * 70));
    } else {
      newScore = Math.round(100 - ratio * 20);
    }
  } else {
    newScore = 80;
  }

  // Update missions completion criteria
  const hasIncome = txs.some((t: any) => t.type === 'INCOME');
  const hasSavings = goals.length > 0;
  const foodUnderBudget = foodBudget && foodExpenses <= foodBudget.limitAmount;

  const updatedMissions = missions.map((m: any) => {
    if (m.id === 'm1' && hasIncome) m.isCompleted = true;
    if (m.id === 'm2' && hasSavings) m.isCompleted = true;
    if (m.id === 'm3' && foodUnderBudget && txs.length > 2) m.isCompleted = true;
    return m;
  });
  setStorageItem('kosh_missions', updatedMissions);

  // Recalculate Tier levels based on XP thresholds
  let newTier = 'Apprentice Village';
  if (user.xp >= 10000) newTier = 'Emperor Empire';
  else if (user.xp >= 3000) newTier = 'Ruler Kingdom';
  else if (user.xp >= 1000) newTier = 'Knight Castle';
  else if (user.xp >= 300) newTier = 'Builder Keep';

  user.prosperityScore = newScore;
  user.tier = newTier;
  setStorageItem('kosh_user', user);

  return {
    user,
    transactions: txs,
    budgets,
    savingsGoals: goals,
    missions: updatedMissions,
    monthlySummary: {
      totalIncome: incomes,
      totalExpense: expenses,
      balance
    }
  };
}

export const api = {
  register: async (body: any) => {
    const newUser = {
      ...DEFAULT_USER,
      email: body.email,
      name: body.name || 'Sovereign',
      coins: 200,
      xp: 0,
      tier: 'Apprentice Village',
      prosperityScore: 100,
      streak: 1
    };
    setStorageItem('kosh_user', newUser);
    setStorageItem('kosh_transactions', []);
    setStorageItem('kosh_budgets', []);
    setStorageItem('kosh_savings_goals', []);
    setStorageItem('kosh_missions', DEFAULT_MISSIONS);
    localStorage.setItem('kosh_token', 'mock-token-session-active');
    return { data: { token: 'mock-token-session-active', user: newUser } };
  },

  login: async (body: any) => {
    const existing = getStorageItem('kosh_user', DEFAULT_USER);
    if (body.email === 'chancellor@kosh.com' || body.email === existing.email) {
      localStorage.setItem('kosh_token', 'mock-token-session-active');
      return { data: { token: 'mock-token-session-active', user: existing } };
    }
    throw new Error('Invalid email or passcode credentials');
  },

  getMe: async () => {
    const user = getStorageItem('kosh_user', DEFAULT_USER);
    return { data: user };
  },

  getDashboard: async () => {
    const metrics = updateKingdomMetrics();
    return {
      data: {
        user: metrics.user,
        recentTransactions: metrics.transactions.slice(0, 10),
        budgets: metrics.budgets,
        savingsGoals: metrics.savingsGoals,
        activeMissions: metrics.missions,
        monthlySummary: metrics.monthlySummary
      }
    };
  },

  getTransactions: async () => {
    return { data: getStorageItem('kosh_transactions', DEFAULT_TRANSACTIONS) };
  },

  createTransaction: async (body: any) => {
    const txs = getStorageItem('kosh_transactions', DEFAULT_TRANSACTIONS);
    const user = getStorageItem('kosh_user', DEFAULT_USER);

    const newTx = {
      id: `tx-${Date.now()}`,
      amount: Number(body.amount),
      type: body.type,
      category: body.category,
      note: body.note || '',
      createdAt: new Date().toISOString()
    };

    txs.unshift(newTx);
    setStorageItem('kosh_transactions', txs);

    // Reward XP on transaction logs to simulate leveling up
    user.xp += 10;
    user.coins += body.type === 'INCOME' ? 0 : 5; // Loot gold on logs
    setStorageItem('kosh_user', user);

    updateKingdomMetrics();
    return { data: newTx };
  },

  updateTransaction: async (id: string, body: any) => {
    const txs = getStorageItem('kosh_transactions', DEFAULT_TRANSACTIONS);
    const idx = txs.findIndex((t: any) => t.id === id);
    if (idx !== -1) {
      txs[idx] = { ...txs[idx], ...body, amount: Number(body.amount) };
      setStorageItem('kosh_transactions', txs);
      updateKingdomMetrics();
    }
    return { data: txs[idx] };
  },

  deleteTransaction: async (id: string) => {
    let txs = getStorageItem('kosh_transactions', DEFAULT_TRANSACTIONS);
    txs = txs.filter((t: any) => t.id !== id);
    setStorageItem('kosh_transactions', txs);
    updateKingdomMetrics();
    return { data: { success: true } };
  },

  getBudgets: async () => {
    return { data: getStorageItem('kosh_budgets', DEFAULT_BUDGETS) };
  },

  setBudget: async (body: any) => {
    const budgets = getStorageItem('kosh_budgets', DEFAULT_BUDGETS);
    const existingIdx = budgets.findIndex((b: any) => b.category === body.category);
    
    const newBudget = {
      id: `b-${Date.now()}`,
      category: body.category,
      limitAmount: Number(body.limitAmount)
    };

    if (existingIdx !== -1) {
      budgets[existingIdx] = newBudget;
    } else {
      budgets.push(newBudget);
    }

    setStorageItem('kosh_budgets', budgets);
    updateKingdomMetrics();
    return { data: newBudget };
  },

  createSavingsGoal: async (body: any) => {
    const goals = getStorageItem('kosh_savings_goals', DEFAULT_SAVINGS);
    const newGoal = {
      id: `s-${Date.now()}`,
      name: body.name,
      targetAmount: Number(body.targetAmount),
      currentAmount: 0,
      isCompleted: false
    };
    goals.push(newGoal);
    setStorageItem('kosh_savings_goals', goals);
    updateKingdomMetrics();
    return { data: newGoal };
  },

  updateSavingsGoalProgress: async (id: string, amountOrObj: any) => {
    const goals = getStorageItem('kosh_savings_goals', DEFAULT_SAVINGS);
    const idx = goals.findIndex((g: any) => g.id === id);
    if (idx !== -1) {
      const g = goals[idx];
      const amount = typeof amountOrObj === 'object' ? amountOrObj.amount : amountOrObj;
      g.currentAmount += Number(amount);
      if (g.currentAmount >= g.targetAmount) {
        g.isCompleted = true;
      }
      setStorageItem('kosh_savings_goals', goals);
      
      // Upgrade user XP/Coins on savings goals
      const user = getStorageItem('kosh_user', DEFAULT_USER);
      user.xp += 50;
      user.coins += 20;
      setStorageItem('kosh_user', user);

      updateKingdomMetrics();
    }
    return { data: goals[idx] };
  },

  claimMission: async (id: string) => {
    const missions = getStorageItem('kosh_missions', DEFAULT_MISSIONS);
    const user = getStorageItem('kosh_user', DEFAULT_USER);
    
    const m = missions.find((m: any) => m.id === id);
    if (m && m.isCompleted && !m.isClaimed) {
      m.isClaimed = true;
      user.xp += m.rewardXp;
      user.coins += m.rewardCoins;
      setStorageItem('kosh_user', user);
      setStorageItem('kosh_missions', missions);
      updateKingdomMetrics();
    }
    return { data: { success: true } };
  },

  askAdvisor: async (message: string) => {
    const apiKey = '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';
    const SYSTEM_PROMPT = `You are the Grand Chancellor of Kosh, a retro 8-bit kingdom. The user is the Sovereign.
Respond in a retro RPG narrative tone. Use medieval/fantasy jargon (harvest for income, raids for budget overruns, vault for savings).
Provide actionable personal finance counsel in this style. Keep responses under 4 sentences.`;

    try {
      const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'meta/llama-3.1-8b-instruct',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: message }
          ],
          temperature: 0.2,
          max_tokens: 512
        })
      });

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content || 'The Grand Chancellor is temporarily reviewing scrolls in the archives. Please consult him shortly!';
      return { data: { response: content } };
    } catch (err) {
      return { data: { response: 'The archives are locked. Please try querying the Grand Chancellor again later.' } };
    }
  }
};
