import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore.js';
import { useOnboardingStore } from './store/onboardingStore.js';
import OnboardingWizard from './components/onboarding/OnboardingWizard.js';
import { startGuidedTour } from './components/tour/guidedTour.js';
import { api } from './services/api.js';

// Dashboard sub-panels
import CastleIllustration from './components/dashboard/CastleIllustration.js';
import TransactionPanel from './components/dashboard/TransactionPanel.js';
import AnalyticsPanel from './components/dashboard/AnalyticsPanel.js';
import MissionsPanel from './components/dashboard/MissionsPanel.js';
import SavingsPanel from './components/dashboard/SavingsPanel.js';
import AdvisorPanel from './components/dashboard/AdvisorPanel.js';

export default function App() {
  const { isAuthenticated, isLoading: isAuthLoading, checkAuth, user, logout } = useAuthStore();
  const { setStep } = useOnboardingStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Fetch combined dashboard payload dynamically via TanStack Query
  const { data: dashboardRes, refetch, isLoading: isDashLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.getDashboard(),
    enabled: isAuthenticated
  });

  const handleTourStart = () => {
    // Refresh states and run guided tour overlays
    refetch();
    setStep('LANDING');
    startGuidedTour(() => {
      console.log('Finished Tour');
    });
  };

  const handleFinishWithoutTour = () => {
    refetch();
    setStep('LANDING');
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0D0D12]">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 rounded-full border-2 border-brand-gold border-t-transparent animate-spin"></span>
          <span className="font-mono text-xs text-brand-gold/60">Opening Royal scrolls...</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated Onboarding
  if (!isAuthenticated) {
    return (
      <OnboardingWizard
        onTourStart={handleTourStart}
        onFinishWithoutTour={handleFinishWithoutTour}
      />
    );
  }

  const dash = dashboardRes?.data;
  const isPending = isDashLoading || !dash;

  return (
    <div className="min-h-screen bg-brand-obsidian text-brand-ivory font-sans flex flex-col">
      {/* Royal Sticky Header */}
      <header className="gold-border border-x-0 border-t-0 bg-brand-slate/40 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl">🏰</span>
          <h1 className="text-xl font-extrabold text-brand-gold font-display text-glow">KOSH</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-brand-gold font-mono font-bold">{user?.username}</p>
            <p className="text-[10px] text-brand-ivory/60 font-display">{user?.kingdomName}</p>
          </div>
          <button
            onClick={handleTourStart}
            className="gold-border bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold transition-royal text-[10px] font-mono px-3 py-1.5 rounded-full"
          >
            Show Guide ⚔️
          </button>
          <button
            onClick={logout}
            className="gold-border bg-brand-slate hover:bg-red-950/20 hover:border-red-500/40 text-brand-ivory hover:text-red-400 transition-royal px-4 py-1.5 rounded-full text-xs font-mono"
          >
            Leave Realm
          </button>
        </div>
      </header>

      {/* Main Grid Layout */}
      {isPending ? (
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="h-8 w-8 rounded-full border-2 border-brand-gold border-t-transparent animate-spin"></span>
            <span className="font-mono text-xs text-brand-gold/60">Harvesting data columns...</span>
          </div>
        </div>
      ) : (
        <main className="flex-grow p-6 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Column A (Left): Castle illustration & Metrics Summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <CastleIllustration
              score={dash.user.prosperityScore}
              streak={dash.user.streak}
              tier={dash.user.tier}
            />

            {/* Quick Metrics display */}
            <div className="gold-border bg-[#14141d]/80 rounded-xl p-4 grid grid-cols-3 gap-2 font-mono text-center">
              <div className="flex flex-col p-2 bg-brand-obsidian/40 rounded-lg">
                <span className="text-[9px] text-brand-gold opacity-80 uppercase">Gold</span>
                <span className="text-sm font-bold text-brand-ivory mt-1">🪙{dash.user.coins}</span>
              </div>
              <div className="flex flex-col p-2 bg-brand-obsidian/40 rounded-lg">
                <span className="text-[9px] text-brand-gold opacity-80 uppercase">XP</span>
                <span className="text-sm font-bold text-brand-ivory mt-1">{dash.user.xp}</span>
              </div>
              <div className="flex flex-col p-2 bg-brand-obsidian/40 rounded-lg">
                <span className="text-[9px] text-brand-gold opacity-80 uppercase">Balance</span>
                <span className={`text-sm font-bold mt-1 ${dash.monthlySummary.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  🪙{dash.monthlySummary.balance}
                </span>
              </div>
            </div>

            {/* Missions List */}
            <MissionsPanel
              missions={dash.activeMissions}
              onClaim={refetch}
            />
          </div>

          {/* Column B (Middle): Transactions & Chart Analytics */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <TransactionPanel
              transactions={dash.recentTransactions}
              onTransactionLogged={refetch}
            />

            <AnalyticsPanel
              budgets={dash.budgets}
              monthlySummary={dash.monthlySummary}
            />
          </div>

          {/* Column C (Right): Savings Quests & AI Advisor Chat */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <SavingsPanel
              savingsGoals={dash.savingsGoals}
              onSavingsUpdated={refetch}
            />

            <AdvisorPanel />
          </div>
        </main>
      )}

      {/* Royal Footer status bar */}
      <footer className="gold-border border-x-0 border-b-0 py-3 px-6 text-center text-[10px] font-mono opacity-50 bg-brand-obsidian">
        <span>© 2026 KOSH. Build Your Kingdom, Master Your Money. Handcrafted by Team Nankhatai.</span>
      </footer>
    </div>
  );
}
