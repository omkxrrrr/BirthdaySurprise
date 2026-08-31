// Small original SVG motifs used across the site. Kept abstract/generic
// (a bell shape, a bow, a sunflower) so nothing here reproduces any
// copyrighted character artwork — just the colors and vibe she likes.

export function Sunflower({ size = 120 }) {
  const petals = Array.from({ length: 12 })
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: 'block', margin: '0 auto' }}>
      <g transform="translate(100,100)">
        {petals.map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-58"
            rx="20"
            ry="42"
            fill="#FFC53D"
            stroke="#F5A300"
            strokeWidth="2"
            transform={`rotate(${(360 / petals.length) * i})`}
          />
        ))}
        <circle r="34" fill="#7A4E2A" />
        <circle r="34" fill="url(#seedGrad)" />
        <defs>
          <radialGradient id="seedGrad">
            <stop offset="0%" stopColor="#8A5A32" />
            <stop offset="100%" stopColor="#5E3B1F" />
          </radialGradient>
        </defs>
      </g>
    </svg>
  )
}

export function Bow({ size = 52, color = '#FF7FA8' }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 100 60">
      <path d="M50 30 C50 30 40 8 15 8 C2 8 2 30 15 30 C2 30 2 52 15 52 C40 52 50 30 50 30 Z" fill={color} />
      <path d="M50 30 C50 30 60 8 85 8 C98 8 98 30 85 30 C98 30 98 52 85 52 C60 52 50 30 50 30 Z" fill={color} />
      <circle cx="50" cy="30" r="9" fill="#fff" stroke={color} strokeWidth="3" />
    </svg>
  )
}

export function Bell({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx="50" cy="48" r="40" fill="#FFD54A" stroke="#F5A300" strokeWidth="4" />
      <circle cx="50" cy="48" r="8" fill="#F5A300" />
      <rect x="46" y="6" width="8" height="14" rx="4" fill="#7CB342" />
    </svg>
  )
}

export function PetalDivider() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, margin: '10px 0' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: i === 2 ? '#FF7FA8' : '#FFC53D',
            opacity: 0.8,
          }}
        />
      ))}
    </div>
  )
}

const BADGE_STYLES = {
  text: { from: '#63B8F2', to: '#2C86BE', glow: 'rgba(99,184,242,0.45)' },
  photo: { from: '#FFC53D', to: '#F5A300', glow: 'rgba(255,197,61,0.45)' },
  video: { from: '#FF8FB3', to: '#FF5C8A', glow: 'rgba(255,143,179,0.45)' },
  polaroid: { from: '#FFB4CB', to: '#FF5C8A', glow: 'rgba(255,143,179,0.45)' },
  constellation: { from: '#A79BF7', to: '#4C3AA6', glow: 'rgba(139,124,246,0.5)' },
}

// A glossy, slightly-3D icon badge: gradient fill, an inset highlight near
// the top to fake a light source, and a soft colored glow behind it.
export function IconBadge({ type = 'text', Icon, size = 74 }) {
  const style = BADGE_STYLES[type] || BADGE_STYLES.text
  return (
    <div
      className="icon-badge"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, ${style.from}, ${style.to})`,
        boxShadow: `0 10px 22px ${style.glow}, inset 0 3px 4px rgba(255,255,255,0.35), inset 0 -6px 10px rgba(0,0,0,0.25)`,
      }}
    >
      <Icon size={size * 0.44} color="#fff" strokeWidth={2.2} />
    </div>
  )
}

