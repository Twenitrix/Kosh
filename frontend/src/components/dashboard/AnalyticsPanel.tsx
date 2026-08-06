import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

interface AnalyticsPanelProps {
  budgets: any[];
  monthlySummary: {
    income: number;
    expenses: number;
    balance: number;
  };
}

export default function AnalyticsPanel({ budgets, monthlySummary }: AnalyticsPanelProps) {
  // Chart 1: Doughnut Chart (Expense by category)
  const categoriesWithSpend = budgets.filter((b) => b.currentSpent > 0);
  
  const doughnutData = {
    labels: categoriesWithSpend.map((b) => b.category.replace('_', ' ')),
    datasets: [
      {
        data: categoriesWithSpend.map((b) => b.currentSpent),
        backgroundColor: [
          '#C9A84C', // Gold
          '#E63B2E', // Signal Red
          '#4CAF50', // Emerald
          '#3b82f6', // Blue
          '#a855f7', // Purple
          '#f97316'  // Orange
        ],
        borderWidth: 1,
        borderColor: '#0D0D12'
      }
    ]
  };

  const doughnutOptions = {
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#FAF8F5',
          font: { family: 'JetBrains Mono', size: 9 }
        }
      }
    },
    maintainAspectRatio: false
  };

  // Chart 2: Bar Chart (Income vs Expense)
  const barData = {
    labels: ['Harvest (Income)', 'Market (Expense)'],
    datasets: [
      {
        label: 'Gold Coins',
        data: [monthlySummary.income, monthlySummary.expenses],
        backgroundColor: ['rgba(76, 175, 80, 0.4)', 'rgba(230, 59, 46, 0.4)'],
        borderColor: ['#4CAF50', '#E63B2E'],
        borderWidth: 1.5,
        borderRadius: 8
      }
    ]
  };

  const barOptions = {
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        ticks: { color: '#FAF8F5', font: { family: 'JetBrains Mono', size: 9 } },
        grid: { color: 'rgba(250, 248, 245, 0.05)' }
      },
      x: {
        ticks: { color: '#FAF8F5', font: { family: 'JetBrains Mono', size: 9 } },
        grid: { display: false }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <div id="tour-analytics" className="gold-border bg-[#14141d]/80 rounded-xl p-5 flex flex-col justify-between flex-1">
      <div>
        <h3 className="text-sm font-bold text-brand-gold font-display uppercase tracking-wider mb-4">Scrying Mirrors (Analytics)</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Doughnut Split */}
          <div className="flex flex-col">
            <h4 className="text-xs font-bold text-brand-ivory opacity-80 mb-2 font-mono">Market Splits</h4>
            <div className="h-[120px] relative">
              {categoriesWithSpend.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-brand-ivory/40 font-mono">
                  No expense records logged this month.
                </div>
              ) : (
                <Doughnut data={doughnutData} options={doughnutOptions} />
              )}
            </div>
          </div>

          {/* Bar summary */}
          <div className="flex flex-col">
            <h4 className="text-xs font-bold text-brand-ivory opacity-80 mb-2 font-mono">Harvest vs Trade</h4>
            <div className="h-[120px] relative">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Treasury Wall budget warnings (Economic Threats) */}
        <div className="mt-4 pt-4 border-t border-brand-slate/30 space-y-2">
          <h4 className="text-[10px] font-mono uppercase tracking-wider text-brand-gold">Treasury Wall Health (Budgets)</h4>
          {budgets.length === 0 ? (
            <p className="text-[9px] text-brand-ivory/40 font-mono">No treasury walls (budgets) have been raised yet.</p>
          ) : (
            budgets.map((b) => {
              const ratio = b.currentSpent / b.limitAmount;
              const isBreached = ratio > 1;
              const isWarning = ratio >= 0.8 && ratio <= 1;
              
              return (
                <div key={b.id} className="flex justify-between items-center text-xs">
                  <span className="font-mono text-brand-ivory/80">{b.category.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-[100px] bg-brand-obsidian h-1.5 rounded-full overflow-hidden border border-brand-slate/40">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isBreached ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, ratio * 100)}%` }}
                      ></div>
                    </div>
                    <span className={`font-mono text-[10px] font-bold ${
                      isBreached ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {Math.round(ratio * 100)}%
                    </span>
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
