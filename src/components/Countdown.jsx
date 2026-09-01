import { useEffect, useState } from 'react'

/**
 * A live ticking countdown to `targetDate` (an ISO string). Updates every
 * second. Once the date has passed, shows a "today's the day" message
 * instead of negative numbers.
 */
export default function Countdown({ targetDate }) {
  const [remaining, setRemaining] = useState(() => getRemaining(targetDate))

  useEffect(() => {
    if (!targetDate) return
    const id = setInterval(() => setRemaining(getRemaining(targetDate)), 1000)
    return () => clearInterval(id)
  }, [targetDate])

  if (!targetDate) return null

  if (remaining.total <= 0) {
    return <div className="countdown-today">Belated Happiest Birthday! 🎉</div>
  }

  return (
    <div className="countdown-row">
      <CountdownUnit value={remaining.days} label="days" />
      <CountdownUnit value={remaining.hours} label="hrs" />
      <CountdownUnit value={remaining.minutes} label="min" />
      <CountdownUnit value={remaining.seconds} label="sec" />
    </div>
  )
}

function CountdownUnit({ value, label }) {
  return (
    <div className="countdown-unit">
      <div className="countdown-num">{String(value).padStart(2, '0')}</div>
      <div className="countdown-label">{label}</div>
    </div>
  )
}

function getRemaining(targetDate) {
  const target = new Date(targetDate).getTime()
  const total = target - Date.now()
  if (!targetDate || isNaN(target) || total <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  return {
    total,
    days: Math.floor(total / 86400000),
    hours: Math.floor((total / 3600000) % 24),
    minutes: Math.floor((total / 60000) % 60),
    seconds: Math.floor((total / 1000) % 60),
  }
}
