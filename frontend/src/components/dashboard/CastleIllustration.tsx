interface CastleIllustrationProps {
  score: number;
  streak: number;
  tier: string;
}

export default function CastleIllustration({ score, streak, tier }: CastleIllustrationProps) {
  // Parse level/stage based on tier string
  let stage = 2; // Default is Builder Keep
  let statusText = 'Stable';
  let bannerColor = '#E2B13C'; // Gold
  let skyColor = 'bg-[#181824]';

  const t = tier.toLowerCase();
  if (t.includes('apprentice') || t.includes('village')) {
    stage = 1;
    statusText = 'Apprentice Village 🏡';
    bannerColor = '#8f3d3d'; // Wood / Brick brown
  } else if (t.includes('builder') || t.includes('keep')) {
    stage = 2;
    statusText = 'Builder Keep 🏰';
    bannerColor = '#a8a8b8'; // Slate silver
  } else if (t.includes('knight') || t.includes('castle')) {
    stage = 3;
    statusText = 'Knight Castle 🛡️';
    bannerColor = '#3a78c4'; // Mana Blue
    skyColor = 'bg-[#18212e]';
  } else if (t.includes('ruler') || t.includes('kingdom')) {
    stage = 4;
    statusText = 'Ruler Kingdom 👑';
    bannerColor = '#4caf50'; // Emerald Green
    skyColor = 'bg-[#152720]';
  } else if (t.includes('emperor') || t.includes('empire')) {
    stage = 5;
    statusText = 'Emperor Empire 🌟';
    bannerColor = '#E2B13C';
    skyColor = 'bg-[#292215]';
  }

  // Handle Economic Threat overlay if Prosperity Score is low
  const isThreat = score < 50;
  if (isThreat) {
    statusText = `Threatened ${statusText.split(' ')[0]} ⛈️`;
    skyColor = 'bg-[#2c1515]';
  }

  const hasFlags = streak >= 3;
  const hasGardens = streak >= 5;

  return (
    <div id="tour-castle" className={`retro-box ${skyColor} p-4 flex flex-col justify-between h-[230px] overflow-hidden`}>
      {/* CRT screen threat lines */}
      {isThreat && (
        <div className="absolute inset-0 pointer-events-none opacity-40 select-none">
          <div className="text-[10px] animate-bounce absolute top-2 left-6">⛈️</div>
          <div className="text-[10px] animate-bounce absolute top-4 left-32">⚡</div>
          <div className="text-[10px] animate-bounce absolute top-2 right-12">⛈️</div>
        </div>
      )}

      {/* Header details */}
      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-[8px] font-display uppercase tracking-wider text-brand-gold opacity-80">Realm Status</span>
          <h4 className="text-[9px] font-display font-bold text-brand-ivory mt-1">{statusText}</h4>
        </div>
        <div className="border-4 border-black bg-brand-obsidian px-2.5 py-0.5 flex items-center gap-1.5">
          <span className="h-2 w-2 bg-brand-gold inline-block"></span>
          <span className="text-[8px] font-display font-bold text-brand-gold">LVL {stage}</span>
        </div>
      </div>

      {/* Dynamic 8-bit Blocky SVG Castle Graphics */}
      <div className="w-full flex justify-center items-end relative h-[120px]">
        <svg viewBox="0 0 200 100" className="w-[180px] h-[90px] select-none">
          {/* Ground */}
          <rect x="0" y="85" width="200" height="15" fill="#000000" />
          <rect x="5" y="87" width="190" height="5" fill="#4d4d60" />

          {/* STAGE 1: Apprentice Village (Cute log cottage) */}
          {stage === 1 && (
            <>
              {/* Wooden cabin */}
              <rect x="70" y="55" width="60" height="30" fill="#8b5a2b" stroke="#000000" strokeWidth="4" />
              {/* Roof */}
              <polygon points="65,55 100,30 135,55" fill="#502222" stroke="#000000" strokeWidth="4" />
              {/* Door */}
              <rect x="92" y="68" width="16" height="17" fill="#000000" />
              <rect x="95" y="68" width="10" height="17" fill="#d7a15c" stroke="#000000" strokeWidth="2" />
              {/* Chimney */}
              <rect x="115" y="38" width="8" height="15" fill="#502222" stroke="#000000" strokeWidth="2" />
            </>
          )}

          {/* STAGE 2: Builder Keep (Simple fortkeep) */}
          {stage === 2 && (
            <>
              {/* Main Keep */}
              <rect x="60" y="45" width="80" height="40" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
              <rect x="65" y="40" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              <rect x="93" y="40" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              <rect x="121" y="40" width="14" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              
              {/* Towers */}
              <rect x="35" y="30" width="25" height="55" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              <rect x="140" y="30" width="25" height="55" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              <rect x="38" y="22" width="19" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />
              <rect x="143" y="22" width="19" height="8" fill={bannerColor} stroke="#000000" strokeWidth="3" />

              {/* Gate */}
              <rect x="88" y="65" width="24" height="20" fill="#000000" />
              <rect x="92" y="65" width="16" height="20" fill="#8f3d3d" stroke="#000000" strokeWidth="2" />
            </>
          )}

          {/* STAGE 3: Knight Castle (Double towers and shield plaque) */}
          {stage === 3 && (
            <>
              {/* Main Wall */}
              <rect x="55" y="40" width="90" height="45" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
              <rect x="60" y="34" width="12" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              <rect x="80" y="34" width="12" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              <rect x="100" y="34" width="12" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />
              <rect x="120" y="34" width="12" height="8" fill="#4d4d60" stroke="#000000" strokeWidth="3" />

              {/* Taller Side Towers with blue pointy roofs */}
              <rect x="25" y="20" width="30" height="65" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              <rect x="145" y="20" width="30" height="65" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              
              {/* Pointy Roofs */}
              <polygon points="20,20 40,0 60,20" fill="#3a78c4" stroke="#000000" strokeWidth="3.5" />
              <polygon points="140,20 160,0 180,20" fill="#3a78c4" stroke="#000000" strokeWidth="3.5" />

              {/* Portcullis Gate */}
              <rect x="85" y="60" width="30" height="25" fill="#000000" />
              <rect x="90" y="60" width="20" height="25" fill="#1f1f2e" stroke="#E2B13C" strokeWidth="2.5" />

              {/* Shield emblem decoration */}
              <rect x="95" y="44" width="10" height="10" fill="#E2B13C" stroke="#000000" strokeWidth="2" />
              <rect x="98" y="47" width="4" height="4" fill="#3a78c4" />
            </>
          )}

          {/* STAGE 4: Ruler Kingdom (Triple spires and massive double walls) */}
          {stage === 4 && (
            <>
              {/* Double layers walls */}
              <rect x="40" y="45" width="120" height="40" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
              <rect x="50" y="35" width="100" height="50" fill="#4d4d60" stroke="#000000" strokeWidth="4" />

              {/* Left and Right watch towers */}
              <rect x="15" y="25" width="25" height="60" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              <rect x="160" y="25" width="25" height="60" fill="#4d4d60" stroke="#000000" strokeWidth="4" />
              <polygon points="10,25 27,8 45,25" fill="#4caf50" stroke="#000000" strokeWidth="3" />
              <polygon points="155,25 172,8 190,25" fill="#4caf50" stroke="#000000" strokeWidth="3" />

              {/* Grand Central Spire */}
              <rect x="85" y="15" width="30" height="70" fill="#6d6d80" stroke="#000000" strokeWidth="4" />
              <polygon points="80,15 100,-2 120,15" fill="#E2B13C" stroke="#000000" strokeWidth="3.5" />

              {/* Large Gold Gate */}
              <rect x="88" y="55" width="24" height="30" fill="#000000" />
              <rect x="92" y="55" width="16" height="30" fill="#E2B13C" stroke="#000000" strokeWidth="2.5" />
            </>
          )}

          {/* STAGE 5: Emperor Empire (Golden Palace Keep with sparkling crown spires) */}
          {stage === 5 && (
            <>
              {/* Golden Outer Palace Walls */}
              <rect x="45" y="35" width="110" height="50" fill="#efc453" stroke="#000000" strokeWidth="4" />
              <rect x="55" y="25" width="90" height="60" fill="#E2B13C" stroke="#000000" strokeWidth="4" />

              {/* Golden Side Turrets */}
              <rect x="15" y="15" width="30" height="70" fill="#E2B13C" stroke="#000000" strokeWidth="4" />
              <rect x="155" y="15" width="30" height="70" fill="#E2B13C" stroke="#000000" strokeWidth="4" />

              {/* Diamond spires */}
              <polygon points="10,15 30,-5 50,15" fill="#FAF8F5" stroke="#000000" strokeWidth="4" />
              <polygon points="150,15 170,-5 190,15" fill="#FAF8F5" stroke="#000000" strokeWidth="4" />

              {/* Central Dome Tower */}
              <rect x="80" y="8" width="40" height="77" fill="#efc453" stroke="#000000" strokeWidth="4" />
              <polygon points="75,8 100,-15 125,8" fill="#8f3d3d" stroke="#000000" strokeWidth="4" />

              {/* Double Palace Gate */}
              <rect x="88" y="50" width="24" height="35" fill="#000000" />
              <rect x="90" y="50" width="10" height="35" fill="#FAF8F5" stroke="#000000" strokeWidth="2" />
              <rect x="100" y="50" width="10" height="35" fill="#FAF8F5" stroke="#000000" strokeWidth="2" />

              {/* Sparkling light beams */}
              <circle cx="50" cy="15" r="2" fill="#fff" className="animate-ping" />
              <circle cx="150" cy="15" r="2" fill="#fff" className="animate-ping" />
              <circle cx="100" cy="5" r="3" fill="#E2B13C" className="animate-pulse" />
            </>
          )}

          {/* Banners & Flags (Streak triggered) */}
          {hasFlags && (
            <>
              {/* Left flag line */}
              <line x1="30" y1="12" x2="30" y2="2" stroke="#000000" strokeWidth="2.5" />
              <rect x="30" y="2" width="12" height="6" fill="#FAF8F5" stroke="#000000" strokeWidth="1.5" />

              {/* Right flag line */}
              <line x1="170" y1="12" x2="170" y2="2" stroke="#000000" strokeWidth="2.5" />
              <rect x="170" y="2" width="12" height="6" fill="#FAF8F5" stroke="#000000" strokeWidth="1.5" />
            </>
          )}
        </svg>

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
