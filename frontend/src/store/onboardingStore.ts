import { create } from 'zustand';

export type OnboardingStep =
  | 'LANDING'
  | 'LOGIN'
  | 'ACCOUNT'
  | 'NAME_KINGDOM'
  | 'AVATAR'
  | 'INCOME'
  | 'BUDGET'
  | 'SAVINGS_GOAL'
  | 'FIRST_TX'
  | 'KINGDOM_GROW'
  | 'TOUR_PROMPT';

interface OnboardingData {
  email: string;
  username: string;
  password?: string;
  kingdomName: string;
  avatarId: string;
  monthlyIncome: number;
  monthlyBudget: number;
  firstGoalName: string;
  firstGoalTarget: number;
  firstTxAmount: number;
  firstTxCategory: string;
}

interface OnboardingState {
  step: OnboardingStep;
  data: OnboardingData;
  setStep: (step: OnboardingStep) => void;
  updateData: (updates: Partial<OnboardingData>) => void;
  resetOnboarding: () => void;
}

const initialData: OnboardingData = {
  email: '',
  username: '',
  password: '',
  kingdomName: '',
  avatarId: 'avatar_king',
  monthlyIncome: 0,
  monthlyBudget: 0,
  firstGoalName: '',
  firstGoalTarget: 0,
  firstTxAmount: 0,
  firstTxCategory: 'Food_Dining'
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 'LANDING',
  data: initialData,
  setStep: (step) => set({ step }),
  updateData: (updates) => set((state) => ({ data: { ...state.data, ...updates } })),
  resetOnboarding: () => set({ step: 'LANDING', data: initialData })
}));
