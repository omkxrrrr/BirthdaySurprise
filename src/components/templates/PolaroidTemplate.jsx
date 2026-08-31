import { useEffect, useRef, useState } from 'react'

// A swipeable stack of polaroid-style photos. Drag/swipe left-right moves
// between photos; the photo layer inside each card moves at a slightly
// different rate than the card itself while dragging (a cheap parallax),
// and there's a subtle cursor-tilt parallax on desktop too. Captions sit
// in a frosted glassmorphism chip over the bottom of each photo.
//
// The card-swap animation: on a successful swipe, the front card slides
// fully off-screen while the previously-tucked-behind card grows up into
// the resting/front spot at the same time — so it reads as "this photo
// leaves, the next one rises into place" rather than a flat crossfade.
// Both cards share one EXIT_MS duration so the two animations stay in
// lockstep, and the state reset after the exit is done with the CSS
// transition briefly disabled ("resetting") so swapping the underlying
// photo doesn't itself re-trigger a visible slide.
const EXIT_MS = 260

export default function PolaroidTemplate({ page }) {
  const media = (page.media || []).filter((m) => m && m.url)
  const [index, setIndex] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [exit, setExit] = useState(null) // 'left' | 'right' | null
  const [resetting, setResetting] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const startX = useRef(null)
  const resetFrame = useRef(null)

  // After the exit animation finishes and the index/exit/dragX state
  // resets, hold off one paint before re-enabling the transition so the
  // browser never animates the "snap back" — it needs two rAFs (not one)
  // because the first just confirms the no-transition style actually
  // painted before we flip it back on.
  useEffect(() => {
    if (!resetting) return
    resetFrame.current = requestAnimationFrame(() => {
      resetFrame.current = requestAnimationFrame(() => setResetting(false))
    })
    return () => cancelAnimationFrame(resetFrame.current)
  }, [resetting])

  if (media.length === 0) return null

  const count = media.length
  const clamp = (i) => ((i % count) + count) % count
  const current = media[index]
  const upcoming = media[clamp(index + 1)]

  function beginDrag(clientX) {
    if (exit) return // ignore new drags mid-transition
    startX.current = clientX
    setDragging(true)
  }
  function moveDrag(clientX) {
    if (startX.current == null) return
    setDragX(clientX - startX.current)
  }
  function endDrag() {
    if (startX.current == null) return
    const threshold = 65
    const direction = dragX < -threshold ? 'left' : dragX > threshold ? 'right' : null
    if (count > 1 && direction) {
      setExit(direction)
      setTimeout(() => {
        setIndex((i) => clamp(direction === 'left' ? i + 1 : i - 1))
        setExit(null)
        setDragX(0)
        setResetting(true)
      }, EXIT_MS)
    } else {
      setDragX(0)
    }
    startX.current = null
    setDragging(false)
  }

  function handleTilt(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: px * 8, y: py * -8 })
  }
  function resetTilt() { setTilt({ x: 0, y: 0 }) }

  const cardStyle = exit
    ? {
        transform: exit === 'left'
          ? 'translateX(-130%) rotate(-16deg)'
          : 'translateX(130%) rotate(16deg)',
        opacity: 0,
        transition: `transform ${EXIT_MS}ms ease, opacity ${EXIT_MS}ms ease`,
      }
    : {
        transform: `translateX(${dragX}px) rotate(${dragX / 18}deg)`,
        transition: resetting || dragging ? 'none' : 'transform 0.35s cubic-bezier(.2,.8,.3,1)',
      }

  // The behind card sits scaled-down/rotated/faded at rest (see CSS). While
  // the front card is exiting, this animates it up to full size/opacity —
  // it visibly "becomes" the new front card — then the moment state resets
  // it's swapped back to the small resting look with no transition, right
  // as the (now-repurposed) front card pops in already looking identical,
  // so the handoff itself is invisible.
  const behindStyle = exit
    ? {
        transform: 'scale(1) translateY(0) rotate(0deg)',
        opacity: 1,
        transition: `transform ${EXIT_MS}ms ease, opacity ${EXIT_MS}ms ease`,
      }
    : resetting
      ? { transform: 'scale(0.94) translateY(10px) rotate(3deg)', opacity: 0.55, transition: 'none' }
      : undefined

  const photoStyle = {
    transform: `translateX(${dragX * -0.16}px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
  }

  return (
    <div className="polaroid-stage">
      <div className="polaroid-stack">
        {count > 1 && (
          <div className="polaroid-card polaroid-behind" style={behindStyle} aria-hidden="true">
            <div className="polaroid-photo">
              <img src={upcoming.url} alt="" />
            </div>
          </div>
        )}
        <div
          className="polaroid-card polaroid-front"
          style={cardStyle}
          onTouchStart={(e) => { e.stopPropagation(); beginDrag(e.touches[0].clientX) }}
          onTouchMove={(e) => { e.stopPropagation(); moveDrag(e.touches[0].clientX) }}
          onTouchEnd={(e) => { e.stopPropagation(); endDrag() }}
          onMouseDown={(e) => { e.stopPropagation(); beginDrag(e.clientX) }}
          onMouseMove={(e) => { if (dragging) moveDrag(e.clientX); handleTilt(e) }}
          onMouseUp={(e) => { e.stopPropagation(); endDrag() }}
          onMouseLeave={() => { if (dragging) endDrag(); resetTilt() }}
        >
          <div className="polaroid-photo" style={photoStyle}>
            <img src={current.url} alt={page.title || 'photo'} draggable={false} />
            {current.caption && <div className="polaroid-glass-caption">{current.caption}</div>}
          </div>
        </div>
      </div>

      {count > 1 && (
        <>
          <div className="polaroid-dots">
            {media.map((_, i) => (
              <span key={i} className={`polaroid-dot ${i === index ? 'active' : ''}`} />
            ))}
          </div>
          <div className="polaroid-hint">swipe left or right ✦</div>
        </>
      )}
    </div>
  )
}
