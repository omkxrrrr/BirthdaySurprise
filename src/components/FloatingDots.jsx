const COLORS = ['#FFC53D', '#FF8FB3', '#63B8F2']

/**
 * A handful of small dots that gently float in place, built with plain
 * absolutely-positioned spans + a CSS keyframe animation — no canvas, no
 * size measurement of the parent. Safe to drop behind any layout
 * (including a CSS multi-column grid whose height depends on images that
 * haven't loaded yet), since it never needs to know the parent's size.
 */
export default function FloatingDots({ count = 18, className = '' }) {
  const dots = Array.from({ length: count }).map((_, i) => ({
    id: i,
    size: 4 + Math.random() * 5,
    left: Math.random() * 100,
    top: Math.random() * 100,
    color: COLORS[i % COLORS.length],
    duration: 6 + Math.random() * 6,
    delay: Math.random() * 6,
  }))

  return (
    <div className={`floating-dots ${className}`}>
      {dots.map((d) => (
        <span
          key={d.id}
          className="floating-dot"
          style={{
            width: d.size,
            height: d.size,
            left: `${d.left}%`,
            top: `${d.top}%`,
            background: d.color,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
