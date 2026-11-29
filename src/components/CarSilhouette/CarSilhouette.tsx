type Props = {
  type: string
  className?: string
}

function Wheel({ cx, cy, r = 12 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.5" strokeOpacity={0.3} />
      <circle cx={cx} cy={cy} r={r * 0.44} fill="currentColor" fillOpacity={0.14} />
    </g>
  )
}

function HatchbackSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Body outline */}
      <path d="M24 54 Q34 50 54 50 L70 50 L84 26 L146 26 L163 50 L190 52 Q200 54 200 60 L200 68 L24 68 Z"
        fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.2" strokeOpacity={0.2} />
      {/* Windshield */}
      <path d="M73 50 L86 28 L118 28 L118 50 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Rear glass — steep (hatchback characteristic) */}
      <path d="M120 50 L120 28 L146 28 L160 50 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Door line */}
      <line x1="119" y1="50" x2="119" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      <Wheel cx={68} cy={78} r={11} />
      <Wheel cx={158} cy={78} r={11} />
      <ellipse cx={110} cy={91} rx={80} ry={3.5} fill="currentColor" fillOpacity={0.07} />
    </svg>
  )
}

function SedanSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Three-box body */}
      <path d="M20 54 Q30 50 54 50 L76 50 L92 26 L142 26 L158 50 L176 50 L196 56 L198 68 L20 68 Z"
        fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.2" strokeOpacity={0.2} />
      {/* Windshield */}
      <path d="M78 50 L94 28 L126 28 L126 50 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Rear glass — gradual slope (sedan characteristic) */}
      <path d="M128 50 L128 28 L152 28 L156 50 Z" fill="currentColor" fillOpacity={0.13} />
      {/* B-pillar */}
      <line x1="127" y1="50" x2="127" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      {/* Trunk lid hint */}
      <line x1="158" y1="50" x2="176" y2="50" stroke="currentColor" strokeWidth="1" strokeOpacity={0.1} />
      <Wheel cx={68} cy={78} r={11} />
      <Wheel cx={162} cy={78} r={11} />
      <ellipse cx={110} cy={91} rx={82} ry={3.5} fill="currentColor" fillOpacity={0.07} />
    </svg>
  )
}

function SuvSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Tall boxy body */}
      <path d="M20 50 Q28 46 50 44 L70 44 L80 20 L152 20 L166 44 L196 48 Q202 50 202 56 L202 68 L20 68 Z"
        fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.2" strokeOpacity={0.2} />
      {/* Windshield — more vertical */}
      <path d="M72 44 L82 22 L116 22 L116 44 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Rear glass */}
      <path d="M118 44 L118 22 L150 22 L163 44 Z" fill="currentColor" fillOpacity={0.13} />
      {/* B-pillar */}
      <line x1="117" y1="44" x2="117" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      {/* Skid plate / underbody */}
      <line x1="30" y1="68" x2="195" y2="68" stroke="currentColor" strokeWidth="1.5" strokeOpacity={0.12} />
      <Wheel cx={70} cy={78} r={13} />
      <Wheel cx={158} cy={78} r={13} />
      <ellipse cx={110} cy={91} rx={84} ry={3.5} fill="currentColor" fillOpacity={0.07} />
    </svg>
  )
}

function CompactSuvSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Medium-height body with slight rear slope */}
      <path d="M22 52 Q30 48 52 46 L70 46 L82 24 L146 24 L162 46 L190 50 Q198 52 200 58 L200 68 L22 68 Z"
        fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.2" strokeOpacity={0.2} />
      {/* Windshield */}
      <path d="M72 46 L84 26 L116 26 L116 46 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Rear glass — moderate slope */}
      <path d="M118 46 L118 26 L146 26 L159 46 Z" fill="currentColor" fillOpacity={0.13} />
      {/* B-pillar */}
      <line x1="117" y1="46" x2="117" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      <Wheel cx={68} cy={78} r={12} />
      <Wheel cx={158} cy={78} r={12} />
      <ellipse cx={110} cy={91} rx={82} ry={3.5} fill="currentColor" fillOpacity={0.07} />
    </svg>
  )
}

function MpvSVG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Tall boxy body, minimal hood */}
      <path d="M20 50 Q24 46 44 44 L56 44 L64 18 L162 18 L174 44 L200 48 Q204 50 204 56 L204 68 L20 68 Z"
        fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth="1.2" strokeOpacity={0.2} />
      {/* Windshield — tall */}
      <path d="M58 44 L66 20 L104 20 L104 44 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Middle window */}
      <path d="M106 44 L106 20 L146 20 L146 44 Z" fill="currentColor" fillOpacity={0.13} />
      {/* Rear quarter */}
      <path d="M148 44 L148 20 L164 20 L171 44 Z" fill="currentColor" fillOpacity={0.13} />
      {/* B/C pillar lines */}
      <line x1="105" y1="44" x2="105" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      <line x1="147" y1="44" x2="147" y2="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.12} />
      <Wheel cx={62} cy={78} r={12} />
      <Wheel cx={162} cy={78} r={12} />
      <ellipse cx={112} cy={91} rx={86} ry={3.5} fill="currentColor" fillOpacity={0.07} />
    </svg>
  )
}

export default function CarSilhouette({ type, className = '' }: Props) {
  const t = (type ?? '').toLowerCase()

  if (t === 'suv') return <SuvSVG className={className} />
  if (t === 'compact suv' || t === 'crossover') return <CompactSuvSVG className={className} />
  if (t === 'sedan') return <SedanSVG className={className} />
  if (t === 'mpv' || t === 'muv' || t === 'minivan') return <MpvSVG className={className} />
  return <HatchbackSVG className={className} />
}
