import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { api } from '../../services/api.js';
import GoldCoin from './GoldCoin.js';

interface SavingsPanelProps {
  savingsGoals: any[];
  onSavingsUpdated: () => void;
}

export default function SavingsPanel({ savingsGoals, onSavingsUpdated }: SavingsPanelProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositing, setDepositing] = useState(false);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const target = Number(targetAmount);

    if (!name.trim() || isNaN(target) || target <= 0) {
      setError('Invalid quest target details.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createSavingsGoal({
        name: name.trim(),
        targetAmount: target,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
      setName('');
      setTargetAmount('');
      setIsAddOpen(false);
      onSavingsUpdated();
    } catch (err: any) {
      setError(err.message || 'Failed to start savings quest');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId) return;
    const amount = Number(depositAmount);

    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a positive gold deposit amount.');
      return;
    }

    setDepositing(true);
    try {
      await api.updateSavingsGoalProgress(selectedGoalId, amount);
      setDepositAmount('');
      setSelectedGoalId(null);
      onSavingsUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to deposit gold');
    } finally {
      setDepositing(false);
    }
  };

  return (
    <div className="retro-box bg-brand-slate p-5 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-display font-bold text-brand-gold uppercase tracking-wider">Treasury Vaults</h3>
          <button
            onClick={() => setIsAddOpen(!isAddOpen)}
            className="pixel-btn-gold py-1 px-3 text-[8px]"
          >
            <Plus className="inline h-3 w-3 mr-0.5" /> Start Quest
          </button>
        </div>

        {/* Add Savings Quest Form */}
        {isAddOpen && (
          <form onSubmit={handleCreateGoal} className="border-b-4 border-black pb-4 mb-4 space-y-4">
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Quest Name (e.g. Build Spire)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pixel-input w-full text-xs"
                required
              />
              <input
                type="number"
                placeholder="Target Gold Amount"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="pixel-input w-full text-xs font-mono"
                required
              />
            </div>
            {error && <p className="text-[9px] text-red-400 font-mono">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 pixel-btn-gold py-1.5"
              >
                {submitting ? 'Raising...' : 'Embark Quest 🗺️'}
              </button>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="pixel-btn py-1.5 px-4"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Quest List */}
        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
          {savingsGoals.length === 0 ? (
            <p className="text-[9px] text-brand-ivory/40 font-mono py-8 text-center">
              No active treasury construction quests.
            </p>
          ) : (
            savingsGoals.map((g) => {
              const isCompleted = g.status === 'COMPLETED';
              const progressRatio = g.currentAmount / g.targetAmount;
              const isDepositingThis = selectedGoalId === g.id;

              return (
                <div
                  key={g.id}
                  className={`border-4 border-black p-3 flex flex-col gap-2 transition-royal ${
                    isCompleted
                      ? 'bg-emerald-950/20 border-emerald-500'
                      : 'bg-brand-obsidian'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{isCompleted ? '👑' : '🗝️'}</span>
                      <div>
                        <h4 className="text-[10px] font-bold text-brand-ivory font-mono">{g.name}</h4>
                        <p className="text-[9px] text-brand-ivory/50 font-mono flex items-center gap-1 mt-0.5">
                          Goal: <GoldCoin className="h-3 w-3" /> {g.targetAmount} | Save: <GoldCoin className="h-3 w-3" /> {g.currentAmount}
                        </p>
                      </div>
                    </div>

                    {!isCompleted && !isDepositingThis && (
                      <button
                        onClick={() => setSelectedGoalId(g.id)}
                        className="pixel-btn-gold py-0.5 px-2 text-[8px]"
                      >
                        Deposit
                      </button>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-[#12121c] border-2 border-black h-3 overflow-hidden">
                    <div
                      className="h-full bg-brand-gold transition-all"
                      style={{ width: `${Math.min(100, progressRatio * 100)}%` }}
                    ></div>
                  </div>

                  {/* Deposit input drawer for this goal */}
                  {isDepositingThis && (
                    <form onSubmit={handleDeposit} className="flex gap-2 items-center mt-2 border-t-2 border-black pt-2">
                      <input
                        type="number"
                        placeholder="Gold Amount"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="flex-1 pixel-input text-[10px] font-mono py-1"
                        required
                      />
                      <button
                        type="submit"
                        disabled={depositing}
                        className="pixel-btn-gold py-1 px-3 text-[8px]"
                      >
                        <Check className="inline h-3 w-3" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGoalId(null)}
                        className="text-[9px] opacity-75 hover:opacity-100 font-mono"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
