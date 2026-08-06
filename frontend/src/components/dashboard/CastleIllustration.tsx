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
  let bannerColor = '#E2B13C'; // Gold
  let skyColor = 'bg-[#181824]';

  if (score < 50) {
    theme = 'threat';
    statusText = 'Threat ⛈️';
    bannerColor = '#d94545'; // Brick Red
    skyColor = 'bg-[#2a1717]';
  } else if (score >= 90) {
    theme = 'imperial';
    statusText = 'Imperial 🌟';
    skyColor = 'bg-[#1c2418]';
  } else if (score >= 75) {
    theme = 'majestic';
    statusText = 'Majestic 🏰';
    bannerColor = '#3a78c4'; // Mana Blue
    skyColor = 'bg-[#18212e]';
  } else {
    statusText = 'Flourishing 🏡';
  }

  const hasFlags = streak >= 3;
  const hasGardens = streak >= 5;

  return (
    <div className={`retro-box ${skyColor} p-4 flex flex-col justify-between h-[230px] overflow-hidden`}>
      {/* Stars or rain effects */}
      {theme === 'threat' && (
        <div className="absolute inset-0 pointer-events-none opacity-30 select-none">
          <div className="text-[10px] animate-bounce absolute top-2 left-6">⛈️</div>
          <div className="text-[10px] animate-bounce absolute top-4 left-32">⚡</div>
          <div className="text-[10px] animate-bounce absolute top-2 right-12">⛈️</div>
        </div>
      )}

      {/* Header details */}
      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-[8px] font-display uppercase tracking-wider text-brand-gold opacity-80">Realm Status</span>
          <h4 className="text-[10px] font-display font-bold text-brand-ivory mt-1">{statusText}</h4>
        </div>
        <div className="border-4 border-black bg-brand-obsidian px-2.5 py-0.5 flex items-center gap-1.5">
          <span className="h-2 w-2 bg-brand-gold inline-block"></span>
          <span className="text-[8px] font-display font-bold text-brand-gold">{tier}</span>
        </div>
      </div>

      {/* 8-bit Blocky pixelated keep SVG */}
      <div className="w-full flex justify-center items-end relative h-[120px]">
        <svg viewBox="0 0 200 100" className="w-[180px] h-[90px] select-none">
          {/* Ground */}
          <rect x="0" y="85" width="200" height="15" fill="#000000" />
          <rect x="5" y="87" width="190" height="5" fill="#4d4d60" />

          {/* Main Vault Block Keep */}
          <rect x="50" y="45" width="100" height="40" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
          
          {/* Main Keep Bricks detail */}
          <rect x="56" y="52" width="12" height="6" fill="#4d4d60" />
          <rect x="80" y="65" width="12" height="6" fill="#4d4d60" />
          <rect x="120" y="55" width="12" height="6" fill="#4d4d60" />
          <rect x="132" y="70" width="12" height="6" fill="#4d4d60" />

          {/* Battlements */}
          <rect x="52" y="38" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
          <rect x="74" y="38" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
          <rect x="96" y="38" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
          <rect x="118" y="38" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
          <rect x="134" y="38" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />

          {/* Main Gate */}
          <rect x="88" y="65" width="24" height="20" fill="#000000" />
          <rect x="92" y="65" width="16" height="20" fill={theme === 'threat' ? '#3d0d0d' : '#8f3d3d'} stroke="#000000" strokeWidth="2" />

          {/* Left Tower */}
          <rect x="25" y="25" width="25" height="60" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
          {/* Triangular Roof styled blocky */}
          <rect x="30" y="17" width="15" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />
          <rect x="34" y="9" width="7" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />

          {/* Right Tower */}
          <rect x="150" y="25" width="25" height="60" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
          {/* Triangular Roof styled blocky */}
          <rect x="155" y="17" width="15" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />
          <rect x="159" y="9" width="7" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />

          {/* Spire / Imperial extras */}
          {(theme === 'majestic' || theme === 'imperial') && (
            <>
              <rect x="85" y="20" width="30" height="25" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
              <rect x="92" y="12" width="16" height="8" fill="#E2B13C" stroke="#000000" strokeWidth="3" />
              <rect x="96" y="4" width="8" height="8" fill="#E2B13C" stroke="#000000" strokeWidth="3" />
            </>
          )}

          {/* Flag indicator (Streaks triggered) */}
          {hasFlags && (
            <>
              {/* Left Tower Flag */}
              <line x1="37" y1="9" x2="37" y2="1" stroke="#000000" strokeWidth="2" />
              <rect x="37" y="1" width="10" height="5" fill="#E2B13C" stroke="#000000" strokeWidth="1.5" />
              
              {/* Right Tower Flag */}
              <line x1="162" y1="9" x2="162" y2="1" stroke="#000000" strokeWidth="2" />
              <rect x="162" y="1" width="10" height="5" fill="#E2B13C" stroke="#000000" strokeWidth="1.5" />
            </>
          )}
        </svg>

        {/* Streak Fire block */}
        {streak > 0 && (
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut' }}
            className="absolute top-[40%] left-[49%] -translate-x-1/2 text-sm select-none"
          >
            🔥
          </motion.div>
        )}

        {/* Garden plants (Streak triggered) */}
        {hasGardens && (
          <div className="absolute bottom-1 inset-x-8 flex justify-between text-[10px] select-none opacity-80">
            <span>🌿</span>
            <span>🌿</span>
          </div>
        )}
      </div>

      {/* Footer statistics */}
      <div className="flex justify-between items-center z-10 text-[8px] font-display">
        <span>STREAK: {streak} DAYS</span>
        <span className="text-brand-gold">PROSPERITY: {score}/100</span>
      </div>
    </div>
  );
}
