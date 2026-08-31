import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import PasswordGate from './components/PasswordGate'
import Countdown from './components/Countdown'
import Viewer from './pages/Viewer'
import Admin from './pages/Admin'
import ParticleField from './components/ParticleField'
import ClickBurstLayer from './components/ClickBurstLayer'
import { VIEWER_PASSWORD, ADMIN_PASSWORD, EVENT_DATE } from './config'

// "/" — just the birthdate gate. On success, moves to "/viewer".
function DateGateRoute() {
  const navigate = useNavigate()
  if (sessionStorage.getItem('viewer_unlocked') === 'true') {
    return <Navigate to="/viewer" replace />
  }
  return (
    <PasswordGate
      storageKey="viewer_unlocked"
      correctValue={VIEWER_PASSWORD}
      title="a little something for you"
      subtitle="enter the date that matters most 🎂"
      placeholder="DDMMYYYY"
      onUnlock={() => navigate('/viewer', { replace: true })}
      extra={<Countdown targetDate={EVENT_DATE} />}
    />
  )
}

// "/viewer" — the actual day-plan carousel. Bounces back to "/" if someone
// links directly to /viewer without having entered the date first.
function ViewerRoute() {
  if (sessionStorage.getItem('viewer_unlocked') !== 'true') {
    return <Navigate to="/" replace />
  }
  return <Viewer />
}

// "/admin" — its own gate + panel, both living at this one URL.
function AdminRoute() {
  const [unlocked, setUnlocked] = useState(sessionStorage.getItem('admin_unlocked') === 'true')
  if (!unlocked) {
    return (
      <PasswordGate
        storageKey="admin_unlocked"
        correctValue={ADMIN_PASSWORD}
        title="admin access"
        subtitle="enter the admin password"
        placeholder="password"
        onUnlock={() => setUnlocked(true)}
      />
    )
  }
  return <Admin />
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="ambient-particles">
        <ParticleField density={50} />
      </div>
      <ClickBurstLayer />
      <div className="app-content">
        <Routes>
          <Route path="/" element={<DateGateRoute />} />
          <Route path="/viewer" element={<ViewerRoute />} />
          <Route path="/admin" element={<AdminRoute />} />
        </Routes>
      </div>
      <Analytics />
    </BrowserRouter>
  )
}
