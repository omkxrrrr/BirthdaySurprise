import { useEffect, useRef } from 'react'

/**
 * A lightweight ambient particle field drawn on a canvas — small dots that
 * drift slowly upward with a gentle side-to-side sway, like pollen or
 * fireflies. Purely decorative: pointer-events are disabled so it never
 * intercepts clicks. Sized to fill its parent, so wrap it in a
 * positioned (relative/fixed) container.
 */
export default function ParticleField({
  density = 40,
  colors = ['#FFC53D', '#FF8FB3', '#63B8F2'],
  className = '',
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width, height, particles, raf

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect()
      width = canvas.width = rect.width
      height = canvas.height = rect.height
    }

    function makeParticles() {
      particles = Array.from({ length: density }).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.4,
        speedY: 0.15 + Math.random() * 0.35,
        speedX: (Math.random() - 0.5) * 0.25,
        drift: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.25 + Math.random() * 0.45,
      }))
    }

    function tick() {
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        p.drift += 0.01
        p.y -= p.speedY
        p.x += p.speedX + Math.sin(p.drift) * 0.2
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10
        ctx.beginPath()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }

    resize()
    makeParticles()
    tick()

    // Window resize alone isn't enough — the parent's size can also
    // change because of its own content (e.g. images loading), which a
    // ResizeObserver catches and a plain 'resize' listener would miss.
    const observer = new ResizeObserver(() => resize())
    observer.observe(canvas.parentElement)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [density, colors.join(',')])

  return <canvas ref={canvasRef} className={`particle-field ${className}`} />
}
