import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown,
  Shield,
  Wand2,
  Coins,
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Compass
} from 'lucide-react';
import { useOnboardingStore, OnboardingStep } from '../../store/onboardingStore.js';
import { useAuthStore } from '../../store/authStore.js';
import { DEFAULT_AVATARS } from 'shared';

const avatarIcons: Record<string, any> = {
  avatar_king: Crown,
  avatar_knight: Shield,
  avatar_wizard: Wand2,
  avatar_merchant: Coins
};

interface OnboardingWizardProps {
  onTourStart: () => void;
  onFinishWithoutTour: () => void;
}

export default function OnboardingWizard({ onTourStart, onFinishWithoutTour }: OnboardingWizardProps) {
  const { step, data, setStep, updateData } = useOnboardingStore();
  const registerKingdom = useAuthStore((state) => state.registerKingdom);
  const authError = useAuthStore((state) => state.error);
  const authLoading = useAuthStore((state) => state.isLoading);
  
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // local state helpers for inputs
  const [email, setEmail] = useState(data.email);
  const [username, setUsername] = useState(data.username);
  const [password, setPassword] = useState(data.password || '');
  const [kingdomName, setKingdomName] = useState(data.kingdomName);
  const [avatarId, setAvatarId] = useState(data.avatarId);
  const [monthlyIncome, setMonthlyIncome] = useState(data.monthlyIncome || '');
  const [monthlyBudget, setMonthlyBudget] = useState(data.monthlyBudget || '');
  const [firstGoalName, setFirstGoalName] = useState(data.firstGoalName);
  const [firstGoalTarget, setFirstGoalTarget] = useState(data.firstGoalTarget || '');
  const [firstTxAmount, setFirstTxAmount] = useState(data.firstTxAmount || '');

  const nextStep = (current: OnboardingStep, next: OnboardingStep) => {
    setValidationError(null);
    
    // Validations
    if (current === 'ACCOUNT') {
      if (!email || !username || !password) {
        setValidationError('Pray fill all scrolls to proceed.');
        return;
      }
      if (password.length < 6) {
        setValidationError('Your cipher (password) must be at least 6 characters.');
        return;
      }
      updateData({ email, username, password });
    }
    
    if (current === 'NAME_KINGDOM') {
      if (!kingdomName.trim()) {
        setValidationError('Every kingdom requires a grand title.');
        return;
      }
      updateData({ kingdomName });
    }

    if (current === 'INCOME') {
      const val = Number(monthlyIncome);
      if (isNaN(val) || val <= 0) {
        setValidationError('Your harvest (income) must be a positive amount of gold coins.');
        return;
      }
      updateData({ monthlyIncome: val });
    }

    if (current === 'BUDGET') {
      const val = Number(monthlyBudget);
      if (isNaN(val) || val < 0) {
        setValidationError('Set a valid wall height (budget) or enter 0 to skip.');
        return;
      }
      updateData({ monthlyBudget: val });
    }

    if (current === 'SAVINGS_GOAL') {
      const target = Number(firstGoalTarget);
      if (firstGoalName && (isNaN(target) || target <= 0)) {
        setValidationError('Quest target must be a positive gold amount.');
        return;
      }
      updateData({ firstGoalName, firstGoalTarget: target || 0 });
    }

    if (current === 'FIRST_TX') {
      const val = Number(firstTxAmount);
      if (isNaN(val) || val < 0) {
        setValidationError('Enter a valid expense amount or 0 to skip.');
        return;
      }
      updateData({ firstTxAmount: val });
      
      // Perform backend registration and setups
      handleRegisterKingdom();
      return;
    }

    setStep(next);
  };

  const prevStep = (prev: OnboardingStep) => {
    setValidationError(null);
    setStep(prev);
  };

  const handleRegisterKingdom = async () => {
    setSubmitting(true);
    setValidationError(null);
    try {
      // Package onboarding bundle
      const onboardingBundle = {
        email,
        username,
        password,
        kingdomName,
        avatarId,
        monthlyIncome: Number(monthlyIncome) || 0,
        monthlyBudget: Number(monthlyBudget) || 0,
        firstGoalName,
        firstGoalTarget: Number(firstGoalTarget) || 0,
        firstTxAmount: Number(firstTxAmount) || 0,
        firstTxCategory: 'Food_Dining'
      };

      await registerKingdom(onboardingBundle);
      setStep('KINGDOM_GROW');
    } catch (err: any) {
      setValidationError(err.message || 'The registry failed. Try checking database connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const slideVariants = {
    enter: { x: 100, opacity: 0 },
    center: { x: 0, opacity: 1, transition: { duration: 0.3 } },
    exit: { x: -100, opacity: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-brand-obsidian p-4 font-sans select-none overflow-hidden relative">
      {/* Background radial gold glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-gold opacity-5 blur-[150px] pointer-events-none rounded-full"></div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="gold-border gold-glow bg-[#14141d]/90 rounded-2xl max-w-lg w-full p-8 relative flex flex-col justify-between min-h-[480px]"
        >
          {/* 1. Landing Screen */}
          {step === 'LANDING' && (
            <div className="flex flex-col items-center justify-center text-center my-auto">
              <div className="gold-border p-4 rounded-full bg-brand-obsidian/60 mb-6">
                <Crown className="h-12 w-12 text-brand-gold animate-bounce" />
              </div>
              <h1 className="text-4xl font-extrabold text-brand-gold text-glow leading-tight mb-2">KOSH</h1>
              <h2 className="text-xl font-bold tracking-widest text-brand-ivory opacity-90 mb-4 font-display">
                BUILD YOUR KINGDOM. MASTER YOUR MONEY.
              </h2>
              <p className="text-sm text-brand-ivory/70 leading-relaxed mb-8">
                Welcome, traveler. Embark on an epic journey where logging expenses strengthens your castle, setting budgets raises treasury walls, and saving gold fulfills legendary quests.
              </p>
              <button
                onClick={() => setStep('ACCOUNT')}
                className="gold-border gold-glow bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold py-3 px-8 rounded-full flex items-center gap-2"
              >
                Claim Your Throne <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 2. Account Screen */}
          {step === 'ACCOUNT' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Monarch Registration</h3>
                <p className="text-xs text-brand-ivory/60 mb-6">Forge your account credentials to secure your royal ledger.</p>
                
                <div className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-brand-gold/60" />
                    <input
                      type="text"
                      placeholder="Monarch Username (e.g. Ayush)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-brand-gold/60" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-brand-gold/60" />
                    <input
                      type="password"
                      placeholder="Cipher Password (min 6 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-sm"
                    />
                  </div>
                </div>

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('LANDING')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('ACCOUNT', 'NAME_KINGDOM')}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 3. Name Kingdom Screen */}
          {step === 'NAME_KINGDOM' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Name Your Realm</h3>
                <p className="text-xs text-brand-ivory/60 mb-8">What shall historians call the land you plan to build?</p>
                
                <input
                  type="text"
                  placeholder="e.g. Nankhatai Empire, Goldcrest Valley"
                  value={kingdomName}
                  onChange={(e) => setKingdomName(e.target.value)}
                  className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 px-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-base text-center font-display"
                />

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('ACCOUNT')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('NAME_KINGDOM', 'AVATAR')}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 4. Choose Avatar Screen */}
          {step === 'AVATAR' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Choose Avatar Character</h3>
                <p className="text-xs text-brand-ivory/60 mb-6">Select your character card to represent you in the realm.</p>

                <div className="grid grid-cols-2 gap-4">
                  {DEFAULT_AVATARS.map((av) => {
                    const Icon = avatarIcons[av.id] || Crown;
                    const isSelected = avatarId === av.id;
                    return (
                      <div
                        key={av.id}
                        onClick={() => setAvatarId(av.id)}
                        className={`gold-border cursor-pointer p-4 rounded-xl flex flex-col items-center gap-2 transition-royal ${
                          isSelected
                            ? 'bg-brand-gold text-brand-obsidian gold-glow'
                            : 'bg-brand-obsidian text-brand-ivory opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Icon className="h-8 w-8" />
                        <span className="text-xs font-mono font-bold">{av.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('NAME_KINGDOM')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => {
                    updateData({ avatarId });
                    setStep('INCOME');
                  }}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 5. Set Monthly Income Screen */}
          {step === 'INCOME' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Establish Monthly Harvest</h3>
                <p className="text-xs text-brand-ivory/60 mb-8">Specify your monthly income (e.g. stipend, allowance, wages). This forms the seed fund of your kingdom.</p>
                
                <div className="relative max-w-xs mx-auto">
                  <span className="absolute left-4 top-3 text-lg text-brand-gold font-bold">🪙</span>
                  <input
                    type="number"
                    placeholder="e.g. 20000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-lg text-center font-mono font-bold"
                  />
                </div>

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('AVATAR')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('INCOME', 'BUDGET')}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 6. Set Monthly Budget Screen */}
          {step === 'BUDGET' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Raise Treasury Walls</h3>
                <p className="text-xs text-brand-ivory/60 mb-8">
                  Set a monthly budget cap for **Food & Dining**. If you spend beyond this wall, economic threats will raid your Keep. (Enter 0 to skip)
                </p>
                
                <div className="relative max-w-xs mx-auto">
                  <span className="absolute left-4 top-3 text-lg text-brand-gold font-bold">🛡️</span>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={monthlyBudget}
                    onChange={(e) => setMonthlyBudget(e.target.value)}
                    className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-lg text-center font-mono font-bold"
                  />
                </div>

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('INCOME')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('BUDGET', 'SAVINGS_GOAL')}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 7. Create First Savings Goal Screen */}
          {step === 'SAVINGS_GOAL' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">Your First Construction Quest</h3>
                <p className="text-xs text-brand-ivory/60 mb-6">Create your first savings quest to build vaults. E.g. "Build Castle Tower" (saving for a laptop).</p>
                
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Quest Name (e.g. Build Vault)"
                    value={firstGoalName}
                    onChange={(e) => setFirstGoalName(e.target.value)}
                    className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 px-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-sm"
                  />
                  <div className="relative max-w-xs mx-auto">
                    <span className="absolute left-4 top-3 text-lg text-brand-gold font-bold">🪙</span>
                    <input
                      type="number"
                      placeholder="Target Gold Amount (e.g. 15000)"
                      value={firstGoalTarget}
                      onChange={(e) => setFirstGoalTarget(e.target.value)}
                      className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-center font-mono text-sm"
                    />
                  </div>
                </div>

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('BUDGET')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('SAVINGS_GOAL', 'FIRST_TX')}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* 8. Log First Transaction Expense Screen */}
          {step === 'FIRST_TX' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-2xl font-bold text-brand-gold font-display mb-2">First Market Expense</h3>
                <p className="text-xs text-brand-ivory/60 mb-8">
                  Log your first market purchase (expense) to complete the founding ceremony. E.g. spent 500 gold coins on dinner last night. (Enter 0 to skip)
                </p>
                
                <div className="relative max-w-xs mx-auto">
                  <span className="absolute left-4 top-3 text-lg text-brand-gold font-bold">🛒</span>
                  <input
                    type="number"
                    placeholder="e.g. 500"
                    value={firstTxAmount}
                    onChange={(e) => setFirstTxAmount(e.target.value)}
                    className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-3 pl-12 pr-4 text-brand-ivory focus:outline-none focus:border-brand-gold transition-royal text-lg text-center font-mono font-bold"
                  />
                </div>

                {validationError && <p className="text-xs text-red-400 mt-4 font-mono">{validationError}</p>}
                {authError && <p className="text-xs text-red-400 mt-4 font-mono">{authError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('SAVINGS_GOAL')} className="text-xs opacity-75 hover:opacity-100 flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Back</button>
                <button
                  onClick={() => nextStep('FIRST_TX', 'KINGDOM_GROW')}
                  disabled={authLoading || submitting}
                  className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold px-6 py-2 rounded-full flex items-center gap-1 text-sm disabled:opacity-50"
                >
                  {authLoading || submitting ? 'Constructing...' : 'Found Kingdom 👑'}
                </button>
              </div>
            </div>
          )}

          {/* 9. Kingdom Visual Grow Stage */}
          {step === 'KINGDOM_GROW' && (
            <div className="flex flex-col items-center justify-center text-center my-auto">
              <motion.div
                initial={{ scale: 0.8, rotate: -10 }}
                animate={{ scale: 1.1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                className="gold-border p-6 rounded-full bg-brand-slate/60 mb-6 gold-glow relative"
              >
                <Crown className="h-16 w-16 text-brand-gold" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 360, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute -top-1 -right-1 text-2xl"
                >
                  ✨
                </motion.div>
              </motion.div>

              <h3 className="text-3xl font-extrabold text-brand-gold text-glow mb-4">Your Kingdom Rises!</h3>
              <p className="text-sm text-brand-ivory/80 max-w-sm mb-8 leading-relaxed">
                🎉 Congratulations! The maps have been drawn, the initial crops harvested, and the keep foundations laid down. Your Prosperity Score starts at **50/100**!
              </p>

              <button
                onClick={() => setStep('TOUR_PROMPT')}
                className="gold-border gold-glow bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold py-3 px-8 rounded-full flex items-center gap-2"
              >
                Begin Reign <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 10. Tour Prompt Screen */}
          {step === 'TOUR_PROMPT' && (
            <div className="flex flex-col items-center justify-center text-center my-auto">
              <Compass className="h-16 w-16 text-brand-gold animate-pulse mb-6" />
              <h3 className="text-2xl font-bold text-brand-gold font-display mb-4">Inspect the Realm?</h3>
              <p className="text-sm text-brand-ivory/70 max-w-sm mb-8">
                Your Grand Chancellor stands ready. Shall we take a quick guided tour of the Keep, the Farms, the Marketplace, and the Advisors Tower?
              </p>

              <div className="flex flex-col gap-3 w-full max-w-xs">
                <button
                  onClick={onTourStart}
                  className="gold-border gold-glow bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold py-3 rounded-full text-sm"
                >
                  Embark on Tour ⚔️
                </button>
                <button
                  onClick={onFinishWithoutTour}
                  className="gold-border bg-brand-slate hover:bg-brand-slate/80 transition-royal text-brand-ivory py-3 rounded-full text-sm font-medium"
                >
                  Enter Keep directly 🏰
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
