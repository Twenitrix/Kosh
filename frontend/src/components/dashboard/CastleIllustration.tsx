import { motion } from 'framer-motion';

interface CastleIllustrationProps {
  score: number;
  streak: number;
  tier: string;
}

export default function CastleIllustration({ score, streak, tier }: CastleIllustrationProps) {
  // Determine Visual Tier based on Prosperity Score
  let theme = 'standard'; // standard, threat, majestic, imperial
  let statusText = 'Stable';
  let bannerColor = '#C9A84C'; // Gold
  let skyColor = 'from-[#14141d] to-[#0D0D12]';

  if (score < 50) {
    theme = 'threat';
    statusText = 'Under Economic Threat ⛈️';
    bannerColor = '#E63B2E'; // Signal Red
    skyColor = 'from-[#1c0d0d] to-[#0D0D12]';
  } else if (score >= 90) {
    theme = 'imperial';
    statusText = 'Imperial Splendor 🌟';
    bannerColor = '#C9A84C';
    skyColor = 'from-[#1a1c12] to-[#0D0D12]';
  } else if (score >= 75) {
    theme = 'majestic';
    statusText = 'Majestic Keep 🏰';
    bannerColor = '#4CAF50'; // Emerald
    skyColor = 'from-[#121c17] to-[#0D0D12]';
  } else {
    statusText = 'Flourishing Village 🏡';
  }

  // Generate banners, decorations based on Streak
  const hasFlags = streak >= 3;
  const hasGardens = streak >= 5;

  return (
    <div className={`relative w-full h-[220px] rounded-xl overflow-hidden bg-gradient-to-b ${skyColor} gold-border p-4 flex flex-col justify-between`}>
      {/* Background Starry Particles */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 via-transparent to-transparent pointer-events-none"></div>

      {/* Cloud overlay for Threat Theme */}
      {theme === 'threat' && (
        <div className="absolute top-2 inset-x-0 flex justify-around opacity-40">
          <span className="text-xl animate-pulse">☁️</span>
          <span className="text-2xl animate-pulse delay-700">☁️</span>
          <span className="text-xl animate-pulse delay-1000">⛈️</span>
        </div>
      )}

      {/* Status Badges */}
      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-brand-gold opacity-80">Kingdom Status</span>
          <h4 className="text-sm font-bold text-brand-ivory font-display">{statusText}</h4>
        </div>
        <div className="bg-brand-obsidian/75 gold-border px-3 py-1 rounded-full flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full pulse-indicator" style={{ backgroundColor: bannerColor }}></span>
          <span className="text-[10px] font-mono font-bold text-brand-gold">{tier}</span>
        </div>
      </div>

      {/* Dynamic Vector SVG Castle Keep */}
      <div className="w-full flex justify-center items-end relative h-[120px]">
        <svg viewBox="0 0 200 100" className="w-[180px] h-[90px] drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
          {/* Base Ground */}
          <rect x="10" y="85" width="180" height="15" rx="5" fill="#2A2A35" />
          
          {/* Main Vault Walls */}
          <rect x="50" y="45" width="100" height="40" fill="#3D3D4D" />
          
          {/* Wall Battlements */}
          <rect x="55" y="40" width="10" height="8" fill="#2A2A35" />
          <rect x="75" y="40" width="10" height="8" fill="#2A2A35" />
          <rect x="95" y="40" width="10" height="8" fill="#2A2A35" />
          <rect x="115" y="40" width="10" height="8" fill="#2A2A35" />
          <rect x="135" y="40" width="10" height="8" fill="#2A2A35" />

          {/* Main Gate */}
          <path d="M 90 85 L 90 65 A 10 10 0 0 1 110 65 L 110 85 Z" fill={theme === 'threat' ? '#1c0d0d' : '#C9A84C'} />

          {/* Left Tower */}
          <rect x="35" y="25" width="20" height="60" fill="#2A2A35" />
          <polygon points="30,25 45,5 60,25" fill={bannerColor} />
          
          {/* Right Tower */}
          <rect x="145" y="25" width="20" height="60" fill="#2A2A35" />
          <polygon points="140,25 155,5 170,25" fill={bannerColor} />

          {/* Majestic Tier Extras: Central Spire */}
          {(theme === 'majestic' || theme === 'imperial') && (
            <>
              <rect x="90" y="20" width="20" height="25" fill="#4B4B5B" />
              <polygon points="85,20 100,0 115,20" fill="#C9A84C" />
            </>
          )}

          {/* Imperial Tier Extras: Guard towers and flags */}
          {theme === 'imperial' && (
            <>
              <circle cx="100" cy="40" r="10" fill="none" stroke="#C9A84C" strokeWidth="1.5" />
              <rect x="70" y="55" width="8" height="15" fill="#C9A84C" />
              <rect x="122" y="55" width="8" height="15" fill="#C9A84C" />
            </>
          )}

          {/* Banners & Flags (Streak triggered) */}
          {hasFlags && (
            <>
              <line x1="45" y1="5" x2="45" y2="15" stroke="#FAF8F5" strokeWidth="1" />
              <polygon points="45,5 58,9 45,13" fill="#C9A84C" />
              <line x1="155" y1="5" x2="155" y2="15" stroke="#FAF8F5" strokeWidth="1" />
              <polygon points="155,5 168,9 155,13" fill="#C9A84C" />
            </>
          )}
        </svg>

        {/* Streak Flame indicator */}
        {streak > 0 && (
          <motion.div
            animate={{ scale: [1, 1.15, 1], y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute top-1/2 left-[48%] -translate-x-1/2 text-lg drop-shadow-[0_0_8px_#C9A84C]"
          >
            🔥
          </motion.div>
        )}

        {/* Garden Banners decoration */}
        {hasGardens && (
          <div className="absolute bottom-1 inset-x-8 flex justify-between pointer-events-none opacity-80 text-xs">
            <span>🌿</span>
            <span>🌿</span>
          </div>
        )}
      </div>

      {/* Footer Info details */}
      <div className="flex justify-between items-center z-10 text-[10px] font-mono opacity-70">
        <span>Streak: {streak} days</span>
        <span className="text-brand-gold font-bold">Prosperity: {score}/100</span>
      </div>
    </div>
  );
}
