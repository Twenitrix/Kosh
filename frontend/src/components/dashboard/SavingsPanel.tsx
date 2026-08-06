import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { api } from '../../services/api.js';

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

  // Deposit states
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositing, setDepositing] = useState(false);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const target = Number(targetAmount);

    if (!name.trim() || isNaN(target) || target <= 0) {
      setError('Please fill in a valid quest name and target gold amount.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createSavingsGoal({
        name: name.trim(),
        targetAmount: target,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // Default 30 days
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
    <div id="tour-treasury" className="gold-border bg-[#14141d]/80 rounded-xl p-5 flex flex-col justify-between flex-1">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-brand-gold font-display uppercase tracking-wider">Royal Treasury (Quests)</h3>
          <button
            onClick={() => setIsAddOpen(!isAddOpen)}
            className="gold-border bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold transition-royal text-xs font-mono font-bold px-3 py-1 rounded-full flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Start Quest
          </button>
        </div>

        {/* Add Savings Quest Form */}
        {isAddOpen && (
          <form onSubmit={handleCreateGoal} className="gold-border border-x-0 border-t-0 pb-5 mb-5 space-y-4">
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Quest Name (e.g. Build Vault)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-2 px-3 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold"
                required
              />
              <input
                type="number"
                placeholder="Target Gold Amount (e.g. 15000)"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-2 px-3 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold font-mono"
                required
              />
            </div>
            {error && <p className="text-[10px] text-red-400 font-mono">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold text-xs py-2 rounded-lg"
              >
                {submitting ? 'Raising scaffolding...' : 'Embark Quest 🗺️'}
              </button>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="gold-border bg-brand-slate hover:bg-brand-slate/80 text-brand-ivory transition-royal text-xs py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Quest List */}
        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
          {savingsGoals.length === 0 ? (
            <p className="text-[10px] text-brand-ivory/40 font-mono py-8 text-center">
              No active treasury construction quests. Start a new goal.
            </p>
          ) : (
            savingsGoals.map((g) => {
              const isCompleted = g.status === 'COMPLETED';
              const progressRatio = g.currentAmount / g.targetAmount;
              const isDepositingThis = selectedGoalId === g.id;

              return (
                <div
                  key={g.id}
                  className={`gold-border p-3 rounded-lg flex flex-col gap-2 transition-royal ${
                    isCompleted
                      ? 'bg-emerald-950/10 border-emerald-500/40'
                      : 'bg-brand-obsidian/40 border-brand-slate/40'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{isCompleted ? '👑' : '🗝️'}</span>
                      <div>
                        <h4 className="text-xs font-bold text-brand-ivory font-mono">{g.name}</h4>
                        <p className="text-[9px] text-brand-ivory/50 font-mono">
                          Goal: 🪙{g.targetAmount} | Gathered: 🪙{g.currentAmount}
                        </p>
                      </div>
                    </div>

                    {!isCompleted && !isDepositingThis && (
                      <button
                        onClick={() => setSelectedGoalId(g.id)}
                        className="gold-border bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold transition-royal text-[9px] font-mono px-2 py-0.5 rounded-full"
                      >
                        Deposit Gold
                      </button>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-brand-obsidian h-2 rounded-full overflow-hidden border border-brand-slate/30">
                    <div
                      className="h-full bg-brand-gold rounded-full transition-all"
                      style={{ width: `${Math.min(100, progressRatio * 100)}%` }}
                    ></div>
                  </div>

                  {/* Deposit input drawer for this goal */}
                  {isDepositingThis && (
                    <form onSubmit={handleDeposit} className="flex gap-2 items-center mt-2 border-t border-brand-slate/20 pt-2">
                      <input
                        type="number"
                        placeholder="Deposit Amount"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="flex-1 bg-brand-obsidian border border-brand-slate rounded-lg py-1 px-3 text-[10px] text-brand-ivory focus:outline-none focus:border-brand-gold font-mono"
                        required
                      />
                      <button
                        type="submit"
                        disabled={depositing}
                        className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold text-[9px] px-3 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        <Check className="h-3 w-3" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGoalId(null)}
                        className="text-[10px] opacity-75 hover:opacity-100"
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
