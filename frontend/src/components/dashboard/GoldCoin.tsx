interface GoldCoinProps {
  className?: string;
}

export default function GoldCoin({ className = "h-3.5 w-3.5" }: GoldCoinProps) {
  return (
    <svg
      viewBox="0 0 8 8"
      className={`inline-block fill-[#E2B13C] ${className}`}
      style={{ imageRendering: 'pixelated', verticalAlign: 'middle' }}
    >
      {/* Black Outer Border */}
      <rect x="2" y="0" width="4" height="1" fill="#000000" />
      <rect x="2" y="7" width="4" height="1" fill="#000000" />
      <rect x="0" y="2" width="1" height="4" fill="#000000" />
      <rect x="7" y="2" width="1" height="4" fill="#000000" />
      <rect x="1" y="1" width="1" height="1" fill="#000000" />
      <rect x="6" y="1" width="1" height="1" fill="#000000" />
      <rect x="1" y="6" width="1" height="1" fill="#000000" />
      <rect x="6" y="6" width="1" height="1" fill="#000000" />

      {/* Gold Inner Core */}
      <rect x="2" y="1" width="4" height="1" fill="#E2B13C" />
      <rect x="1" y="2" width="6" height="4" fill="#E2B13C" />
      <rect x="2" y="6" width="4" height="1" fill="#E2B13C" />

      {/* Highlights */}
      <rect x="2" y="2" width="1" height="1" fill="#FAF8F5" />
      <rect x="3" y="2" width="2" height="1" fill="#FCE4A0" />
      <rect x="2" y="3" width="1" height="2" fill="#FCE4A0" />

      {/* Shadows */}
      <rect x="5" y="4" width="1" height="2" fill="#B1851B" />
      <rect x="4" y="5" width="2" height="1" fill="#B1851B" />
    </svg>
  );
}
