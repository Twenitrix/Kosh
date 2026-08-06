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
    <div className="retro-box bg-brand-slate p-5 flex flex-col justify-between">
      <div>
        <h3 className="text-[10px] font-display font-bold text-brand-gold uppercase tracking-wider mb-4">Royal Quests (Scrolls)</h3>

        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
          {activeMissions.length === 0 ? (
            <p className="text-[9px] text-brand-ivory/40 font-mono py-8 text-center">
              No active mission scrolls. Stay tuned, Monarch!
            </p>
          ) : (
            activeMissions.map((m) => {
              const isCompleted = m.status === 'COMPLETED';
              return (
                <div
                  key={m.id}
                  className={`border-4 border-black p-3 flex items-center justify-between transition-royal ${
                    isCompleted
                      ? 'bg-amber-950/20 border-brand-gold'
                      : 'bg-brand-obsidian'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Scroll className={`h-4 w-4 mt-0.5 ${isCompleted ? 'text-brand-gold' : 'text-brand-ivory/50'}`} />
                    <div>
                      <p className="text-[10px] font-bold text-brand-ivory font-mono">
                        {m.title}
                      </p>
                      <p className="text-[9px] text-brand-ivory/60 mt-0.5 leading-relaxed">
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
                        className="pixel-btn-gold py-1 px-2.5 text-[8px]"
                      >
                        <Award className="inline h-3 w-3 mr-0.5" />
                        {claimingId === m.id ? 'Claiming...' : 'Claim'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-[8px] font-mono text-brand-ivory/40">
                        <span className="h-1.5 w-1.5 bg-brand-gold inline-block"></span>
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
