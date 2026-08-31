import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

// Small deterministic PRNG so star positions stay stable across re-renders
// (and between polls) instead of jumping around every time data refreshes.
function seededRandom(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function hashCode(str) {
  let hash = 0
  const s = String(str)
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) || 1
}

// A dark night sky that covers the *entire screen* (fixed, behind the
// badge/time/title text and the nav controls), with tiny twinkling
// background stars plus one bigger glowing star per memory. Tapping a star
// reveals its memory in a small glass card that floats above everything
// else — rendered as its own separate fixed layer so it's never trapped
// underneath the starfield or the header.
export default function ConstellationTemplate({ page }) {
  const stars = (page.media || []).filter((m) => m && (m.caption || m.url))
  const [activeIndex, setActiveIndex] = useState(null)

  const bgStars = useMemo(() => {
    const rand = seededRandom(hashCode(page.id || 'sky'))
    return Array.from({ length: 70 }).map(() => ({
      left: rand() * 100,
      top: rand() * 100,
      size: 1 + rand() * 2,
      delay: rand() * 4,
      duration: 2.4 + rand() * 2.4,
    }))
  }, [page.id])

  const starPositions = useMemo(() => {
    const rand = seededRandom(hashCode(page.id || 'stars') + 99)
    return stars.map(() => ({
      left: 10 + rand() * 80,
      // Biased toward the lower ~2/3 of the screen so most stars land
      // clear of the time/title/mood text sitting near the top.
      top: 32 + rand() * 58,
      delay: rand() * 3,
      duration: 3.2 + rand() * 2.2,
      driftX: 6 + rand() * 10,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stars.length, page.id])

  if (stars.length === 0) return null

  const active = activeIndex != null ? stars[activeIndex] : null

  // Both layers below are `position: fixed`, but this component renders
  // *inside* `.single-card`, whose ancestors include `.carousel-stage`
  // (which sets `perspective`) and `.single-card` itself (which gets a
  // `transform`-based slide animation on every page change). Per the CSS
  // spec, a `perspective` or a non-`none` `transform` on an ancestor
  // creates a new *containing block* for any `position: fixed`
  // descendant — so instead of being fixed to the viewport, the sky and
  // the memory modal were actually being fixed to that small card box.
  // That's why the background never covered the whole screen and would
  // clip/jump during the slide-in animation. Portaling straight to
  // `document.body` sidesteps this: these layers are no longer
  // descendants of anything transformed, so `position: fixed` behaves
  // the way it looks like it should below.
  //
  // The star *buttons* live in their own layer, separate from the
  // decorative background. `.app-content` (the app's root wrapper) sets
  // `z-index: 1`, so a negative-z-index background always loses to it in
  // stacking — taps on empty (but transparent, so still visible) parts
  // of the app wrapper would land on that wrapper instead of a star
  // underneath. The star layer instead sits *above* `.app-content`
  // (z-index 5) but ignores pointer events everywhere except each star
  // button itself, so it never blocks the card, nav row, or swipe area
  // beneath it.
  return createPortal(
    <>
      <div className="constellation-fullscreen-bg" aria-hidden="true">
        {bgStars.map((s, i) => (
          <span
            key={i}
            className="bg-star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="constellation-star-layer">
        {stars.map((star, i) => {
          const pos = starPositions[i]
          return (
            <button
              key={star.id || star.clientId || i}
              type="button"
              className={`memory-star ${activeIndex === i ? 'active' : ''}`}
              style={{
                left: `${pos.left}%`,
                top: `${pos.top}%`,
                animationDelay: `${pos.delay}s`,
                animationDuration: `${pos.duration}s`,
                '--drift-x': `${pos.driftX}px`,
              }}
              onClick={(e) => { e.stopPropagation(); setActiveIndex(i === activeIndex ? null : i) }}
              aria-label="Reveal memory"
            >
              ★
            </button>
          )
        })}

        <div className="constellation-hint">tap a star ✦</div>
      </div>

      {/* Its own fixed layer (a sibling of the sky, not nested inside it)
          with a higher z-index, so it floats above the badge, title, and
          nav controls too — never trapped behind them. Kept deliberately
          small rather than full-screen so the close button always stays
          reachable. */}
      {active && (
        <div className="memory-reveal" onClick={() => setActiveIndex(null)}>
          <div className="memory-reveal-card" onClick={(e) => e.stopPropagation()}>
            <button className="memory-reveal-close" onClick={() => setActiveIndex(null)} aria-label="Close">✕</button>
            {active.url && (
              <div className="memory-reveal-photo">
                <img src={active.url} alt="" />
              </div>
            )}
            <p className="memory-reveal-text">{active.caption || 'a memory'}</p>
          </div>
        </div>
      )}
    </>,
    document.body
  )
}
