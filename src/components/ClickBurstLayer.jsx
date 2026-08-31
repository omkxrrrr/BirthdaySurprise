import { useEffect } from 'react'

const BURST_COLORS = ['#FFC53D', '#FF8FB3', '#63B8F2', '#8BC34A']

/**
 * Mounted once at the app root. Listens for clicks anywhere, and when the
 * click lands on a button/link/interactive chip, spawns a little burst of
 * particles at the cursor that fly outward and fade — a satisfying bit of
 * feedback on every tap. Renders nothing itself.
 */
export default function ClickBurstLayer() {
  useEffect(() => {
    function handleClick(e) {
      const interactive = e.target.closest(
        'button, a, .dot, .template-chip, .highlight-item, .slideshow-arrow'
      )
      if (!interactive || interactive.disabled) return
      spawnBurst(e.clientX, e.clientY)
    }
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])

  return null
}

function spawnBurst(x, y) {
  const count = 10
  const container = document.createElement('div')
  container.className = 'burst-container'
  container.style.left = x + 'px'
  container.style.top = y + 'px'
  document.body.appendChild(container)

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span')
    p.className = 'burst-particle'
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
    const dist = 28 + Math.random() * 38
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`)
    p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`)
    p.style.background = BURST_COLORS[i % BURST_COLORS.length]
    p.style.animationDelay = `${Math.random() * 0.05}s`
    container.appendChild(p)
  }

  setTimeout(() => container.remove(), 700)
}
