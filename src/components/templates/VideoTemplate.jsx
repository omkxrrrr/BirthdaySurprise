import { useState } from 'react'

// Video playback goes through Drive's own embedded viewer (iframe), since
// Drive files don't stream reliably into a plain <video> tag. The
// highlight-strip previews use Drive's static thumbnail image instead.
export default function VideoTemplate({ page }) {
  const media = (page.media || []).filter(Boolean)
  const [active, setActive] = useState(0)

  if (media.length === 0) return null

  if (media.length === 1) {
    return (
      <div className="video-single">
        <iframe
          src={media[0].viewUrl}
          allow="autoplay"
          allowFullScreen
          style={{ width: '100%', aspectRatio: '16 / 9', border: 'none', display: 'block' }}
        />
      </div>
    )
  }

  const go = (delta) => {
    setActive((a) => (a + delta + media.length) % media.length)
  }

  return (
    <div>
      <div className="video-slideshow-main">
        <iframe
          key={media[active].id}
          src={media[active].viewUrl}
          allow="autoplay"
          allowFullScreen
          style={{ width: '100%', aspectRatio: '16 / 9', border: 'none', display: 'block' }}
        />
        <button className="slideshow-arrow left" onClick={() => go(-1)} aria-label="Previous video">‹</button>
        <button className="slideshow-arrow right" onClick={() => go(1)} aria-label="Next video">›</button>
      </div>
      <div className="highlight-strip">
        {media.map((item, i) => (
          <button key={item.id || i} className="highlight-item" onClick={() => setActive(i)}>
            <div className={`highlight-thumb ${i === active ? 'active' : ''}`}>
              <img src={item.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div className="highlight-play">▶</div>
            </div>
            <div className="highlight-label">clip {i + 1}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
