import { useState } from 'react';
import { Plus, Trash2, Calendar, DollarSign, FileText } from 'lucide-react';
import { api } from '../../services/api.js';
import { TRANSACTION_CATEGORIES } from 'shared';

interface TransactionPanelProps {
  transactions: any[];
  onTransactionLogged: () => void;
}

export default function TransactionPanel({ transactions, onTransactionLogged }: TransactionPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(TRANSACTION_CATEGORIES.EXPENSE[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Toggle type -> set default category
  const handleTypeChange = (newType: 'INCOME' | 'EXPENSE') => {
    setType(newType);
    setCategory(
      newType === 'INCOME'
        ? TRANSACTION_CATEGORIES.INCOME[0]
        : TRANSACTION_CATEGORIES.EXPENSE[0]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numericAmount = Number(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive gold amount.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createTransaction({
        type,
        amount: numericAmount,
        category,
        date: new Date().toISOString(),
        note: note.trim() || null
      });

      // Reset
      setAmount('');
      setNote('');
      setIsOpen(false);
      onTransactionLogged();
    } catch (err: any) {
      setError(err.message || 'Failed to record transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to strike this record from the scrolls?')) return;
    try {
      await api.deleteTransaction(id);
      onTransactionLogged();
    } catch (err) {
      alert('Failed to delete record');
    }
  };

  return (
    <div className="gold-border bg-[#14141d]/80 rounded-xl p-5 flex flex-col justify-between flex-1">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-brand-gold font-display uppercase tracking-wider">Kingdom Ledger</h3>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="gold-border bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold transition-royal text-xs font-mono font-bold px-3 py-1 rounded-full flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Log Record
          </button>
        </div>

        {/* Add Transaction Form Drawer/Box */}
        {isOpen && (
          <form onSubmit={handleSubmit} className="gold-border border-x-0 border-t-0 pb-5 mb-5 space-y-4">
            {/* Type selector */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('EXPENSE')}
                className={`flex-1 text-center py-1.5 rounded-lg text-xs font-mono font-bold transition-royal border ${
                  type === 'EXPENSE'
                    ? 'bg-red-950/20 border-red-500/50 text-red-400'
                    : 'bg-brand-obsidian border-brand-slate opacity-65 text-brand-ivory'
                }`}
              >
                Market Expense 🛒
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('INCOME')}
                className={`flex-1 text-center py-1.5 rounded-lg text-xs font-mono font-bold transition-royal border ${
                  type === 'INCOME'
                    ? 'bg-emerald-950/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-brand-obsidian border-brand-slate opacity-65 text-brand-ivory'
                }`}
              >
                Farms Harvest 🌾
              </button>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-brand-gold/60" />
                <input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-2 pl-8 pr-3 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold font-mono font-bold"
                  required
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-brand-obsidian border border-brand-slate rounded-lg py-2 px-3 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold font-mono"
              >
                {type === 'INCOME'
                  ? TRANSACTION_CATEGORIES.INCOME.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))
                  : TRANSACTION_CATEGORIES.EXPENSE.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))}
              </select>
            </div>

            <div className="relative">
              <FileText className="absolute left-2.5 top-2.5 h-4 w-4 text-brand-gold/60" />
              <input
                type="text"
                placeholder="Ledger Note (e.g. bought wood)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-2 pl-8 pr-3 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold"
              />
            </div>

            {error && <p className="text-[10px] text-red-400 font-mono">{error}</p>}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold text-xs py-2 rounded-lg"
              >
                {submitting ? 'Writing scrolls...' : 'Log Entry 🖋️'}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="gold-border bg-brand-slate hover:bg-brand-slate/80 text-brand-ivory transition-royal text-xs py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Ledger List */}
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {transactions.length === 0 ? (
            <p className="text-[10px] text-brand-ivory/40 font-mono py-8 text-center">
              The ledger scrolls are empty. Log your first harvest or expense.
            </p>
          ) : (
            transactions.map((t) => {
              const isExpense = t.type === 'EXPENSE';
              const dateStr = new Date(t.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric'
              });
              return (
                <div
                  key={t.id}
                  className="gold-border bg-brand-obsidian/40 px-3 py-2 rounded-lg flex items-center justify-between group hover:bg-brand-slate/20 transition-royal"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base">{isExpense ? '🛒' : '🌾'}</span>
                    <div>
                      <p className="text-xs font-bold text-brand-ivory font-mono">
                        {t.category.replace('_', ' ')}
                      </p>
                      <p className="text-[9px] text-brand-ivory/50 flex items-center gap-1">
                        <Calendar className="h-2.5 w-2.5" /> {dateStr}
                        {t.note && <span>• {t.note}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono font-bold ${
                        isExpense ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {isExpense ? '-' : '+'}🪙{t.amount}
                    </span>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="opacity-0 group-hover:opacity-100 text-brand-ivory/50 hover:text-red-400 transition-royal p-1"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
