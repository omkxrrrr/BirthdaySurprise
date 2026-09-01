import { useEffect, useRef, useState } from 'react'
import { Clock, Camera, Clapperboard, Images, Sparkles } from 'lucide-react'
import { listPages } from '../api'
import { Bow, IconBadge } from '../components/Decorations'
import TextTemplate from '../components/templates/TextTemplate'
import PhotoTemplate from '../components/templates/PhotoTemplate'
import VideoTemplate from '../components/templates/VideoTemplate'
import PolaroidTemplate from '../components/templates/PolaroidTemplate'
import ConstellationTemplate from '../components/templates/ConstellationTemplate'

const POLL_MS = 8000
const ICONS = { text: Clock, photo: Camera, video: Clapperboard, polaroid: Images, constellation: Sparkles }

export default function Viewer() {
  const [pages, setPages] = useState(null)
  const [error, setError] = useState(null)
  const [index, setIndex] = useState(0)
  const [anim, setAnim] = useState('in-next') // animation class for the current card
  const touchStartX = useRef(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listPages()
        if (!cancelled) {
          setPages(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      }
    }
    load()
    const interval = setInterval(load, POLL_MS)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  const count = pages?.length || 0

  useEffect(() => {
    if (pages && index > pages.length - 1) {
      setIndex(Math.max(0, pages.length - 1))
    }
  }, [pages])

  function goTo(newIndex, direction) {
    if (newIndex < 0 || newIndex >= count) return
    setAnim(direction === 'next' ? 'in-next' : 'in-prev')
    setIndex(newIndex)
  }
  const goNext = () => goTo(index + 1, 'next')
  const goPrev = () => goTo(index - 1, 'prev')

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, count])

  function onTouchStart(e) { touchStartX.current = e.touches[0].clientX }
  function onTouchEnd(e) {
    if (touchStartX.current == null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (delta < -50) goNext()
    else if (delta > 50) goPrev()
    touchStartX.current = null
  }

  if (error) {
    return (
      <div className="carousel-wrap">
        <div className="empty-note">
          couldn't load the plan ({error}). check the Apps Script URL in .env, or try refreshing.
        </div>
      </div>
    )
  }

  if (pages === null) {
    return (
      <div className="carousel-wrap">
        <div className="empty-note">loading the Surprise...</div>
      </div>
    )
  }

  if (count === 0) {
    return (
      <div className="carousel-wrap">
        <div className="empty-note">the Surprise is yet to be revealed — check back soon!</div>
      </div>
    )
  }

  const page = pages[Math.min(index, count - 1)]
  const Icon = ICONS[page.type] || Clock
  const isConstellation = page.type === 'constellation'

  return (
    <div className="carousel-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="carousel-topline">Surprise made with love, just for you 🌻</div>

      <div className="carousel-progress">
        {pages.map((_, i) => (
          <span key={i} className={`dot ${i === index ? 'active' : ''}`} />
        ))}
      </div>

      <div className="carousel-stage">
        <div className="single-card-frame">
          <div key={page.id} className={`single-card ${anim} ${isConstellation ? 'single-card-sky' : ''} ${page.type === 'polaroid' ? 'single-card-cheetah' : ''}`}>
            <div className="card-top-bow"><Bow size={44} /></div>
            {isConstellation && <ConstellationTemplate page={page} />}
            <div className="single-card-inner">
              <div className="badge-row">
                <IconBadge type={page.type || 'text'} Icon={Icon} />
              </div>

              <div className="tag-time">
                {page.time}{page.timeEnd ? ` – ${page.timeEnd}` : ''}
              </div>
              {page.location && <div className="tag-location">📍 {page.location}</div>}
              <h2 className="tag-title">{page.title}</h2>
              <div className="tag-title-flourish" aria-hidden="true">
                <span>✦</span><span>✦</span><span>✦</span>
              </div>
              {page.mood && <div className="tag-mood">{page.mood}</div>}

              <div className="single-card-body">
                {page.type === 'photo' && <PhotoTemplate page={page} />}
                {page.type === 'video' && <VideoTemplate page={page} />}
                {page.type === 'polaroid' && <PolaroidTemplate page={page} />}
                {(page.type === 'text' || !page.type) && <TextTemplate page={page} />}

                {page.type !== 'text' && (page.description || (page.bullets || []).some(Boolean)) && (
                  <div style={{ marginTop: 16 }}>
                    <TextTemplate page={page} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="nav-row">
        <button className="nav-btn" onClick={goPrev} disabled={index === 0} aria-label="Previous">‹</button>
        <div className="nav-count">{index + 1} / {count}</div>
        {index < count - 1 ? (
          <button className="nav-btn nav-btn-primary" onClick={goNext} aria-label="Next">›</button>
        ) : (
          <div className="nav-end">that's the end 💛</div>
        )}
      </div>
      <div className="swipe-hint">swipe, use ← → , or tap next</div>
    </div>
  )
}
