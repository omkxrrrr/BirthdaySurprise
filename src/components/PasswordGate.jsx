import { useState } from 'react'
import { Sunflower } from './Decorations'

/**
 * A themed "enter the secret" screen. Not real authentication — just a
 * fun locked-door feeling. Compares the typed value (trimmed, case- and
 * punctuation-insensitive) against `correctValue`, and remembers success
 * in sessionStorage under `storageKey` so a refresh doesn't ask again.
 */
export default function PasswordGate({
  storageKey,
  correctValue,
  title,
  subtitle,
  placeholder,
  onUnlock,
  extra,
}) {
  const already = sessionStorage.getItem(storageKey) === 'true'
  const [unlocked, setUnlocked] = useState(already)
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  if (already && !unlocked) {
    onUnlock?.()
  }

  function normalize(v) {
    // Strip everything except letters and numbers, so "14-02-2000",
    // "14/02/2000", "14.02.2000", and "14022000" all match each other.
    return (v || '').toString().trim().toLowerCase().replace(/[^a-z0-9]/gi, '')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (normalize(value) === normalize(correctValue) && correctValue) {
      sessionStorage.setItem(storageKey, 'true')
      setUnlocked(true)
      onUnlock?.()
    } else {
      setError(true)
    }
  }

  if (unlocked) return null

  return (
    <div className="gate-screen">
      <div className="gate-card">
        <div className="sunflower-spin"><Sunflower size={90} /></div>
        <h1>{title}</h1>
        <p className="gate-sub">{subtitle}</p>
        {extra}
        <form onSubmit={handleSubmit}>
          <input
            className="gate-input"
            type="text"
            inputMode="text"
            autoFocus
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError(false)
            }}
          />
          {error && <div className="gate-error">that's not quite it — try again 🌻</div>}
          <div className="gate-actions">
            <button className="btn btn-primary" type="submit">Unlock</button>
          </div>
        </form>
      </div>
    </div>
  )
}
