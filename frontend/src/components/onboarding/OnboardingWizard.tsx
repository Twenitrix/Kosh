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
import GoldCoin from '../dashboard/GoldCoin.js';

const DEFAULT_AVATARS = [
  { id: 'avatar_king', name: 'Sovereign Ruler', icon: 'Crown' },
  { id: 'avatar_knight', name: 'Royal Guard', icon: 'Shield' },
  { id: 'avatar_wizard', name: 'Grand Mage', icon: 'Wand2' },
  { id: 'avatar_merchant', name: 'Guild Master', icon: 'Coins' }
];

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
  const loginUser = useAuthStore((state) => state.login);
  const authError = useAuthStore((state) => state.error);
  const authLoading = useAuthStore((state) => state.isLoading);
  
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sign up inputs
  const [email, setEmail] = useState(data.email);
  const [username, setUsername] = useState(data.username);
  const [password, setPassword] = useState(data.password || '');

  // Log in inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Kingdom configuration inputs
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (!loginEmail || !loginPassword) {
      setValidationError('Enter email and password scroll details.');
      return;
    }
    setSubmitting(true);
    try {
      await loginUser({ email: loginEmail, password: loginPassword });
    } catch (err: any) {
      setValidationError(err.message || 'Verification failed. Credentials invalid.');
    } finally {
      setSubmitting(false);
    }
  };

  const slideVariants = {
    enter: { y: 30, opacity: 0 },
    center: { y: 0, opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } },
    exit: { y: -30, opacity: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-brand-obsidian p-4 font-sans select-none overflow-hidden relative">
      <div className="scanlines"></div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="retro-box bg-brand-slate max-w-lg w-full p-8 relative flex flex-col justify-between min-h-[490px]"
        >
          {/* 1. Landing Screen */}
          {step === 'LANDING' && (
            <div className="flex flex-col items-center justify-center text-center my-auto">
              <div className="border-4 border-black p-3 bg-brand-obsidian mb-4">
                <Crown className="h-10 w-10 text-brand-gold animate-bounce" />
              </div>
              <h1 className="text-3xl font-extrabold text-brand-gold leading-tight mb-2 tracking-widest text-glow">KOSH</h1>
              <h2 className="text-[10px] tracking-wider text-brand-ivory opacity-90 mb-6 font-display">
                BUILD YOUR KINGDOM. MASTER YOUR MONEY.
              </h2>
              <p className="text-xs text-brand-ivory/70 leading-relaxed mb-8 max-w-sm">
                Welcome, Sovereign. Embark on a retro RPG fantasy where writing expenses grows your castle, setting budgets defends the land, and saving gold unlocks legendary vaults.
              </p>
              
              <div className="flex flex-col gap-3 w-full max-w-md">
                <button
                  onClick={() => setStep('ACCOUNT')}
                  className="pixel-btn-gold py-2.5 px-4 w-full"
                >
                  NEW GAME (CLAIM THRONE)
                </button>
                <button
                  onClick={() => setStep('LOGIN')}
                  className="pixel-btn py-2.5 px-4 w-full"
                >
                  RESTORE SAVE (LOG IN)
                </button>
              </div>
            </div>
          )}

          {/* LOGIN Screen */}
          {step === 'LOGIN' && (
            <form onSubmit={handleLogin} className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Load Saved Realm</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-6">Insure your credentials match the scrolls.</p>
                
                <div className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-gold/60" />
                    <input
                      type="email"
                      placeholder="Enter Email Address"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-xs"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-gold/60" />
                    <input
                      type="password"
                      placeholder="Enter Cipher Password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-xs"
                      required
                    />
                  </div>
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
                {authError && <p className="text-[10px] text-red-400 mt-4 font-mono">{authError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => prevStep('LANDING')}
                  className="pixel-btn py-1.5 px-3 flex items-center gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button
                  type="submit"
                  disabled={authLoading || submitting}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1 disabled:opacity-50"
                >
                  {authLoading || submitting ? 'Loading...' : 'Enter Keep 🏰'}
                </button>
              </div>
            </form>
          )}

          {/* 2. Account Screen */}
          {step === 'ACCOUNT' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Monarch Registry</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-6">Forge your account credentials to secure your royal scrolls.</p>
                
                <div className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-gold/60" />
                    <input
                      type="text"
                      placeholder="Username (e.g. Ayush)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-xs"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-gold/60" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-xs"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-brand-gold/60" />
                    <input
                      type="password"
                      placeholder="Cipher Password (min 6 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-xs"
                    />
                  </div>
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('LANDING')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('ACCOUNT', 'NAME_KINGDOM')}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 3. Name Kingdom Screen */}
          {step === 'NAME_KINGDOM' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Name Your Realm</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-8">What shall historians call the land you plan to build?</p>
                
                <input
                  type="text"
                  placeholder="e.g. Nankhatai Empire"
                  value={kingdomName}
                  onChange={(e) => setKingdomName(e.target.value)}
                  className="pixel-input w-full text-center text-sm font-display"
                />

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('ACCOUNT')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('NAME_KINGDOM', 'AVATAR')}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 4. Choose Avatar Screen */}
          {step === 'AVATAR' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Choose Avatar</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-6">Select your character card to represent you in the realm.</p>

                <div className="grid grid-cols-2 gap-4">
                  {DEFAULT_AVATARS.map((av: { id: string; name: string; icon: string }) => {
                    const Icon = avatarIcons[av.id] || Crown;
                    const isSelected = avatarId === av.id;
                    return (
                      <div
                        key={av.id}
                        onClick={() => setAvatarId(av.id)}
                        className={`border-4 border-black cursor-pointer p-4 flex flex-col items-center gap-2 transition-royal ${
                          isSelected
                            ? 'bg-brand-gold text-brand-obsidian font-bold'
                            : 'bg-brand-obsidian text-brand-ivory opacity-75 hover:opacity-100'
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                        <span className="text-[9px] font-mono">{av.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('NAME_KINGDOM')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => {
                    updateData({ avatarId });
                    setStep('INCOME');
                  }}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 5. Set Monthly Income Screen */}
          {step === 'INCOME' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Monthly Harvest</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-8">Specify your monthly income harvest. This forms the seed fund of your kingdom treasury.</p>
                
                <div className="relative max-w-md mx-auto">
                  <span className="absolute left-4 top-3.5 text-base text-brand-gold font-bold"><GoldCoin className="h-4 w-4" /></span>
                  <input
                    type="number"
                    placeholder="e.g. 20000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="pixel-input pixel-input-with-icon w-full text-center font-mono text-sm"
                  />
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('AVATAR')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('INCOME', 'BUDGET')}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 6. Set Monthly Budget Screen */}
          {step === 'BUDGET' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Raise Treasury Walls</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-8">
                  Set a monthly budget cap for **Food & Dining**. If you spend beyond this wall, economic threats will raid your Keep. (Enter 0 to skip)
                </p>
                
                <div className="relative max-w-md mx-auto">
                  <span className="absolute left-4 top-2.5 text-base text-brand-gold font-bold">🛡️</span>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={monthlyBudget}
                    onChange={(e) => setMonthlyBudget(e.target.value)}
                    className="pixel-input pixel-input-with-icon w-full text-center font-mono text-sm"
                  />
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('INCOME')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('BUDGET', 'SAVINGS_GOAL')}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 7. Create First Savings Goal Screen */}
          {step === 'SAVINGS_GOAL' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Treasury Vault Quest</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-6">Create your first savings quest to build vaults. E.g. "Build Castle Tower" (saving for a laptop).</p>
                
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Quest Name (e.g. Build Vault)"
                    value={firstGoalName}
                    onChange={(e) => setFirstGoalName(e.target.value)}
                    className="pixel-input w-full text-xs"
                  />
                  <div className="relative max-w-md mx-auto">
                    <span className="absolute left-4 top-3 text-base text-brand-gold font-bold"><GoldCoin className="h-4 w-4" /></span>
                    <input
                      type="number"
                      placeholder="Target Gold Amount (e.g. 15000)"
                      value={firstGoalTarget}
                      onChange={(e) => setFirstGoalTarget(e.target.value)}
                      className="pixel-input pixel-input-with-icon w-full text-center font-mono text-xs"
                    />
                  </div>
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('BUDGET')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('SAVINGS_GOAL', 'FIRST_TX')}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 8. Log First Transaction Expense Screen */}
          {step === 'FIRST_TX' && (
            <div className="flex flex-col h-full justify-between flex-1">
              <div>
                <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">First Market Expense</h3>
                <p className="text-[10px] text-brand-ivory/60 mb-8">
                  Log your first market purchase (expense) to complete the founding ceremony. E.g. spent 500 gold coins on dinner last night. (Enter 0 to skip)
                </p>
                
                <div className="relative max-w-md mx-auto">
                  <span className="absolute left-4 top-2.5 text-base text-brand-gold font-bold">🛒</span>
                  <input
                    type="number"
                    placeholder="e.g. 500"
                    value={firstTxAmount}
                    onChange={(e) => setFirstTxAmount(e.target.value)}
                    className="pixel-input pixel-input-with-icon w-full text-center font-mono text-sm"
                  />
                </div>

                {validationError && <p className="text-[10px] text-red-400 mt-4 font-mono">{validationError}</p>}
                {authError && <p className="text-[10px] text-red-400 mt-4 font-mono">{authError}</p>}
              </div>

              <div className="flex justify-between items-center mt-8">
                <button onClick={() => prevStep('SAVINGS_GOAL')} className="pixel-btn py-1.5 px-3 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
                <button
                  onClick={() => nextStep('FIRST_TX', 'KINGDOM_GROW')}
                  disabled={authLoading || submitting}
                  className="pixel-btn-gold py-1.5 px-4 flex items-center gap-1 disabled:opacity-50"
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
                className="border-4 border-black p-5 bg-brand-slate mb-6 relative"
              >
                <Crown className="h-12 w-12 text-brand-gold" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 360, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute -top-1 -right-1 text-xl"
                >
                  ✨
                </motion.div>
              </motion.div>

              <h3 className="text-base font-extrabold text-brand-gold mb-4 uppercase tracking-widest text-glow">Your Kingdom Rises!</h3>
              <p className="text-xs text-brand-ivory/80 max-w-sm mb-8 leading-relaxed">
                🎉 Congratulations! The maps have been drawn, the initial crops harvested, and the keep foundations laid down. Your Prosperity Score starts at 50/100!
              </p>

              <button
                onClick={() => setStep('TOUR_PROMPT')}
                className="pixel-btn-gold py-2.5 px-6 flex items-center gap-2"
              >
                Begin Reign <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 10. Tour Prompt Screen */}
          {step === 'TOUR_PROMPT' && (
            <div className="flex flex-col items-center justify-center text-center my-auto">
              <Compass className="h-12 w-12 text-brand-gold animate-pulse mb-6" />
              <h3 className="text-sm font-bold text-brand-gold font-display mb-4 uppercase tracking-wider">Inspect the Realm?</h3>
              <p className="text-xs text-brand-ivory/70 max-w-sm mb-8">
                Your Grand Chancellor stands ready. Shall we take a quick guided tour of the Keep, the Farms, the Marketplace, and the Advisors Tower?
              </p>

              <div className="flex flex-col gap-3 w-full max-w-md">
                <button
                  onClick={onTourStart}
                  className="pixel-btn-gold py-2.5 w-full text-xs"
                >
                  Embark on Tour ⚔
                </button>
                <button
                  onClick={onFinishWithoutTour}
                  className="pixel-btn py-2.5 w-full text-xs"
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
