import { create } from 'zustand';
import { api } from '../services/api.js';

interface AuthState {
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  registerKingdom: (onboardingData: any) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  updateUserLocal: (updates: Partial<any>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('kosh_token'),
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.login(credentials);
      localStorage.setItem('kosh_token', response.data.accessToken);
      set({
        user: response.data.user,
        token: response.data.accessToken,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (err: any) {
      set({ error: err.message || 'Login failed', isLoading: false });
      throw err;
    }
  },

  registerKingdom: async (onboardingData) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Register base user
      const response = await api.register({
        email: onboardingData.email,
        password: onboardingData.password,
        username: onboardingData.username,
        avatarId: onboardingData.avatarId,
        kingdomName: onboardingData.kingdomName
      });

      const token = response.data.accessToken;
      localStorage.setItem('kosh_token', token);

      set({
        user: response.data.user,
        token,
        isAuthenticated: true
      });

      // 2. Add first income (if provided)
      if (onboardingData.monthlyIncome > 0) {
        await api.createTransaction({
          type: 'INCOME',
          amount: onboardingData.monthlyIncome,
          category: 'Salary',
          date: new Date().toISOString(),
          note: 'Royal Initial Harvest'
        });
      }

      // 3. Set monthly budget (if provided)
      if (onboardingData.monthlyBudget > 0) {
        await api.setBudget({
          category: 'Food_Dining',
          limitAmount: onboardingData.monthlyBudget
        });
      }

      // 4. Create first savings quest (if provided)
      if (onboardingData.firstGoalName && onboardingData.firstGoalTarget > 0) {
        await api.createSavingsGoal({
          name: onboardingData.firstGoalName,
          targetAmount: onboardingData.firstGoalTarget,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        });
      }

      // 5. Add first transaction expense (if provided)
      if (onboardingData.firstTxAmount > 0) {
        await api.createTransaction({
          type: 'EXPENSE',
          amount: onboardingData.firstTxAmount,
          category: onboardingData.firstTxCategory || 'Other_Expense',
          date: new Date().toISOString(),
          note: 'Kingdom Founding Ceremony'
        });
      }

      // Fetch refreshed user status
      const updatedUserRes = await api.getMe();
      set({ user: updatedUserRes.data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Onboarding failed', isLoading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('kosh_token');
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  checkAuth: async () => {
    const token = get().token;
    if (!token) {
      set({ isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      const response = await api.getMe();
      set({ user: response.data, isAuthenticated: true, isLoading: false });
    } catch (err) {
      localStorage.removeItem('kosh_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateUserLocal: (updates) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...updates } });
    }
  }
}));
