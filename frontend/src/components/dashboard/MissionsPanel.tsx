import { useState } from 'react';
import { Scroll, Award } from 'lucide-react';
import { api } from '../../services/api.js';

interface MissionsPanelProps {
  missions: any[];
  onClaim: () => void;
}

export default function MissionsPanel({ missions, onClaim }: MissionsPanelProps) {
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleClaim = async (id: string) => {
    setClaimingId(id);
    try {
      await api.claimMission(id);
      onClaim();
    } catch (err: any) {
      alert(err.message || 'Failed to claim reward');
    } finally {
      setClaimingId(null);
    }
  };

  const activeMissions = missions.filter((m) => m.status === 'ACTIVE' || m.status === 'COMPLETED');

  return (
    <div id="tour-scrolls" className="gold-border bg-[#14141d]/80 rounded-xl p-5 flex flex-col justify-between flex-1">
      <div>
        <h3 className="text-sm font-bold text-brand-gold font-display uppercase tracking-wider mb-4">Royal Missions (Scrolls)</h3>

        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
          {activeMissions.length === 0 ? (
            <p className="text-[10px] text-brand-ivory/40 font-mono py-8 text-center">
              No active mission scrolls. Stay tuned, Monarch!
            </p>
          ) : (
            activeMissions.map((m) => {
              const isCompleted = m.status === 'COMPLETED';
              return (
                <div
                  key={m.id}
                  className={`gold-border p-3 rounded-lg flex items-center justify-between transition-royal ${
                    isCompleted
                      ? 'bg-amber-950/10 border-amber-500/40'
                      : 'bg-brand-obsidian/40 border-brand-slate/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Scroll className={`h-5 w-5 mt-0.5 ${isCompleted ? 'text-brand-gold' : 'text-brand-ivory/50'}`} />
                    <div>
                      <p className="text-xs font-bold text-brand-ivory font-mono">
                        {m.title}
                      </p>
                      <p className="text-[10px] text-brand-ivory/60 mt-0.5 leading-relaxed">
                        {m.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 font-mono text-[9px] text-brand-gold font-bold">
                        <span>XP: +{m.rewardXP}</span>
                        <span>Coins: +{m.rewardCoins}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isCompleted ? (
                      <button
                        onClick={() => handleClaim(m.id)}
                        disabled={claimingId === m.id}
                        className="gold-border gold-glow bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal font-bold text-[10px] px-3 py-1 rounded-full flex items-center gap-1"
                      >
                        <Award className="h-3 w-3" />
                        {claimingId === m.id ? 'Claiming...' : 'Claim Gold'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-[10px] font-mono text-brand-ivory/40">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-gold/60 pulse-indicator"></span>
                        <span>Active</span>
                      </div>
                    )}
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
