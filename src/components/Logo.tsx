export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="ct-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7f68fb" />
          <stop offset="1" stopColor="#3d8fff" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#ct-g)" />
      <circle cx="25" cy="32" r="11" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="41" cy="32" r="11" fill="none" stroke="#fff" strokeWidth="4" opacity=".7" />
    </svg>
  );
}

export function Logo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="font-display font-extrabold text-lg tracking-tight">
        Cogni<span className="text-brand-600">Twin</span>
      </span>
    </span>
  );
}
