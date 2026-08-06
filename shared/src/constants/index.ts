export const TRANSACTION_CATEGORIES = {
  INCOME: ['Salary', 'Freelance', 'Allowance', 'Investment', 'Other_Income'],
  EXPENSE: [
    'Food_Dining',
    'Shopping',
    'Transport',
    'Entertainment',
    'Bills_Utilities',
    'Rent_Housing',
    'Education',
    'Healthcare',
    'Other_Expense'
  ]
};

export const KINGDOM_TIERS = [
  { name: 'Apprentice', minXP: 0, title: 'Apprentice Builder' },
  { name: 'Builder', minXP: 1000, title: 'Royal Craftsman' },
  { name: 'Knight', minXP: 3000, title: 'Guardian of the Treasury' },
  { name: 'Ruler', minXP: 6000, title: 'Lord Treasurer' },
  { name: 'Emperor', minXP: 10000, title: 'Grand Sovereign' }
];

export const DEFAULT_AVATARS = [
  { id: 'avatar_king', name: 'Sovereign Ruler', icon: 'Crown' },
  { id: 'avatar_knight', name: 'Royal Guard', icon: 'Shield' },
  { id: 'avatar_wizard', name: 'Grand Mage', icon: 'Wand2' },
  { id: 'avatar_merchant', name: 'Guild Master', icon: 'Coins' }
];

export const INITIAL_KINGDOM_STATE = {
  xp: 0,
  coins: 100,
  streak: 0,
  tier: 'Apprentice',
  prosperityScore: 50
};

export const PROSPERITY_WEIGHTS = {
  budgetAdherence: 0.40,
  savingsGoalProgress: 0.35,
  streakConsistency: 0.25
};
