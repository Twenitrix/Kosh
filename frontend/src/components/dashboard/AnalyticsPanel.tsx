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
  const categoriesWithSpend = budgets.filter((b) => b.currentSpent > 0);
  
  const doughnutData = {
    labels: categoriesWithSpend.map((b) => b.category.replace('_', ' ')),
    datasets: [
      {
        data: categoriesWithSpend.map((b) => b.currentSpent),
        backgroundColor: [
          '#E2B13C', // Gold
          '#8f3d3d', // Brick Red
          '#4caf50', // Emerald Green
          '#3a78c4', // Mana Blue
          '#8a2be2', // Purple
          '#ff8c00'  // Orange
        ],
        borderWidth: 3,
        borderColor: '#12121c'
      }
    ]
  };

  const doughnutOptions = {
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#f4edd4',
          font: { family: 'VT323', size: 12 }
        }
      }
    },
    maintainAspectRatio: false
  };

  const barData = {
    labels: ['Harvest', 'Expense'],
    datasets: [
      {
        label: 'Gold Coins',
        data: [monthlySummary.income, monthlySummary.expenses],
        backgroundColor: ['rgba(76, 175, 80, 0.4)', 'rgba(143, 61, 61, 0.4)'],
        borderColor: ['#4caf50', '#8f3d3d'],
        borderWidth: 3,
        borderRadius: 0
      }
    ]
  };

  const barOptions = {
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        ticks: { color: '#f4edd4', font: { family: 'VT323', size: 12 } },
        grid: { color: 'rgba(244, 237, 212, 0.05)' }
      },
      x: {
        ticks: { color: '#f4edd4', font: { family: 'VT323', size: 12 } },
        grid: { display: false }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <div id="tour-analytics" className="retro-box bg-brand-slate p-5 flex flex-col justify-between">
      <div>
        <h3 className="text-[10px] font-display font-bold text-brand-gold uppercase tracking-wider mb-4">Scrying Mirrors</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Doughnut Split */}
          <div className="flex flex-col">
            <h4 className="text-[9px] font-display font-bold text-brand-ivory opacity-80 mb-2">Market Splits</h4>
            <div className="h-[120px] relative">
              {categoriesWithSpend.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-brand-ivory/40 font-mono">
                  No expense records logged.
                </div>
              ) : (
                <Doughnut data={doughnutData} options={doughnutOptions} />
              )}
            </div>
          </div>

          {/* Bar summary */}
          <div className="flex flex-col">
            <h4 className="text-[9px] font-display font-bold text-brand-ivory opacity-80 mb-2">Harvest vs Trade</h4>
            <div className="h-[120px] relative">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Treasury Wall budget warnings */}
        <div className="mt-4 pt-4 border-t-4 border-black space-y-2">
          <h4 className="text-[9px] font-display font-bold uppercase tracking-wider text-brand-gold">Treasury Wall Health</h4>
          {budgets.length === 0 ? (
            <p className="text-[9px] text-brand-ivory/40 font-mono">No budget walls raised yet.</p>
          ) : (
            budgets.map((b) => {
              const ratio = b.currentSpent / b.limitAmount;
              const isBreached = ratio > 1;
              const isWarning = ratio >= 0.8 && ratio <= 1;
              
              return (
                <div key={b.id} className="flex justify-between items-center text-xs">
                  <span className="font-mono text-brand-ivory/80 text-[10px]">{b.category.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-[100px] bg-[#12121c] border-2 border-black h-3 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isBreached ? 'bg-red-600' : isWarning ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${Math.min(100, ratio * 100)}%` }}
                      ></div>
                    </div>
                    <span className={`font-mono text-xs font-bold ${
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
