export interface User {
  id: string;
  email: string;
  username: string;
  avatarId: string;
  kingdomName: string;
  xp: number;
  coins: number;
  streak: number;
  lastLoggedDate: string | null;
  tier: string;
  prosperityScore: number;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string; // ISO String
  note?: string | null;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  limitAmount: number;
  period: string;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export type MissionType = 'SAVINGS' | 'BUDGET_CAP' | 'STREAK';
export type MissionStatus = 'ACTIVE' | 'COMPLETED' | 'CLAIMED';

export interface Mission {
  id: string;
  userId: string;
  title: string;
  description: string;
  targetType: MissionType;
  targetValue: number;
  rewardXP: number;
  rewardCoins: number;
  status: MissionStatus;
  createdAt: string;
}

export interface Achievement {
  id: string;
  userId: string;
  name: string;
  description: string;
  unlockedAt: string;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  timestamp: string;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface DashboardData {
  user: User;
  recentTransactions: Transaction[];
  budgets: (Budget & { currentSpent: number })[];
  savingsGoals: SavingsGoal[];
  activeMissions: Mission[];
  achievements: Achievement[];
  monthlySummary: {
    income: number;
    expenses: number;
    balance: number;
  };
}
