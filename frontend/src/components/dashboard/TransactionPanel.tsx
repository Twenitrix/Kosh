import { useState } from 'react';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { api } from '../../services/api.js';
import GoldCoin from './GoldCoin.js';

const TRANSACTION_CATEGORIES = {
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
      setError('Invalid gold coin amount.');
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

      setAmount('');
      setNote('');
      setIsOpen(false);
      onTransactionLogged();
    } catch (err: any) {
      setError(err.message || 'Failed to write ledger');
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
    <div className="retro-box bg-brand-slate p-5 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-display font-bold text-brand-gold uppercase tracking-wider">Kingdom Ledger</h3>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="pixel-btn-gold py-1 px-3 text-[8px]"
          >
            <Plus className="inline h-3 w-3 mr-0.5" /> Log Entry
          </button>
        </div>

        {/* Add Transaction Drawer */}
        {isOpen && (
          <form onSubmit={handleSubmit} className="border-b-4 border-black pb-4 mb-4 space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('EXPENSE')}
                className={`flex-1 text-center py-1.5 border-4 border-black text-[9px] font-display transition-royal ${
                  type === 'EXPENSE'
                    ? 'bg-brand-brick text-brand-ivory font-bold'
                    : 'bg-brand-obsidian text-brand-ivory opacity-60'
                }`}
              >
                Expense 🛒
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('INCOME')}
                className={`flex-1 text-center py-1.5 border-4 border-black text-[9px] font-display transition-royal ${
                  type === 'INCOME'
                    ? 'bg-emerald-900 text-brand-ivory font-bold'
                    : 'bg-brand-obsidian text-brand-ivory opacity-60'
                }`}
              >
                Harvest 🌾
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-xs"><GoldCoin className="h-3 w-3" /></span>
                <input
                  type="number"
                  placeholder="Gold"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pixel-input pixel-input-with-icon w-full text-xs font-mono"
                  required
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="pixel-input w-full text-xs font-mono"
              >
                {type === 'INCOME'
                  ? TRANSACTION_CATEGORIES.INCOME.map((cat: string) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))
                  : TRANSACTION_CATEGORIES.EXPENSE.map((cat: string) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))}
              </select>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs">🖋️</span>
              <input
                type="text"
                placeholder="Ledger Note (e.g. bought stone)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="pixel-input pixel-input-with-icon w-full text-xs"
              />
            </div>

            {error && <p className="text-[9px] text-red-400 font-mono">{error}</p>}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 pixel-btn-gold py-1.5"
              >
                {submitting ? 'Writing...' : 'Write Entry 🖋️'}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="pixel-btn py-1.5 px-4"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Ledger List */}
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {transactions.length === 0 ? (
            <p className="text-[9px] text-brand-ivory/40 font-mono py-8 text-center">
              The ledger scrolls are empty. Log your first harvest.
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
                  className="border-4 border-black bg-brand-obsidian px-3 py-2 flex items-center justify-between group hover:bg-brand-slate transition-royal"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm">{isExpense ? '🛒' : '🌾'}</span>
                    <div>
                      <p className="text-[10px] font-bold text-brand-ivory font-mono">
                        {t.category.replace('_', ' ')}
                      </p>
                      <p className="text-[9px] text-brand-ivory/50 flex items-center gap-1 font-mono">
                        <Calendar className="h-2.5 w-2.5" /> {dateStr}
                        {t.note && <span>• {t.note}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono font-bold flex items-center ${
                        isExpense ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {isExpense ? '-' : '+'}<GoldCoin className="h-3 w-3 mr-0.5" />{t.amount}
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
