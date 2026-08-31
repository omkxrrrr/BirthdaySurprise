import { useEffect, useMemo, useState } from 'react'
import FloatingDots from '../FloatingDots'

// CSS `columns` (multi-column layout) is what this used to use for the
// "Pinterest" grid, but browsers balance column heights inconsistently —
// on some it visually collapses into a plain even grid instead of a
// staggered waterfall. Distributing images into real flex columns in JS
// (round-robin, shortest-first once loaded) is what actually guarantees
// the staggered look everywhere.
function useColumnCount() {
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 560 ? 3 : 2
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 560px)')
    const update = () => setCols(mq.matches ? 3 : 2)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return cols
}

export default function PhotoTemplate({ page }) {
  const media = (page.media || []).filter(Boolean)
  const colCount = useColumnCount()

  // Tracks each loaded image's natural aspect ratio so items can be placed
  // into the shortest running column, like a real masonry board. Falls
  // back to simple round-robin until an image has loaded.
  const [ratios, setRatios] = useState({})

  const columns = useMemo(() => {
    const cols = Array.from({ length: colCount }, () => ({ items: [], height: 0 }))
    media.forEach((item, i) => {
      const key = item.id || i
      const ratio = ratios[key] || 1 // assume square until we know better
      const shortest = cols.reduce((a, b) => (b.height < a.height ? b : a))
      shortest.items.push({ item, i })
      shortest.height += 1 / ratio
    })
    return cols.map((c) => c.items)
  }, [media, colCount, ratios])

  if (media.length === 0) return null

  if (media.length === 1) {
    return (
      <div className="photo-single">
        <img src={media[0].url} alt={page.title || 'photo'} loading="lazy" />
      </div>
    )
  }

  function handleLoad(key, e) {
    const { naturalWidth, naturalHeight } = e.target
    if (!naturalWidth || !naturalHeight) return
    const ratio = naturalWidth / naturalHeight
    setRatios((prev) => (prev[key] === ratio ? prev : { ...prev, [key]: ratio }))
  }

  return (
    <div className="masonry-particle-wrap">
      <FloatingDots count={18} />
      <div className="photo-masonry">
        {columns.map((col, ci) => (
          <div className="photo-masonry-col" key={ci}>
            {col.map(({ item, i }) => {
              const key = item.id || i
              return (
                <img
                  key={key}
                  src={item.url}
                  alt={`${page.title || 'photo'} ${i + 1}`}
                  loading="lazy"
                  onLoad={(e) => handleLoad(key, e)}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
