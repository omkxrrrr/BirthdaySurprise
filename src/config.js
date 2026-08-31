// The two "passwords" that gate this site. Set these in .env.
// VIEWER password is meant to be her birthdate (e.g. "14021999").
export const VIEWER_PASSWORD = import.meta.env.VITE_VIEWER_PASSWORD || ''
export const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || ''

// The date/time the countdown on the gate page counts down to.
// ISO format, e.g. "2026-08-29T10:00:00".
export const EVENT_DATE = import.meta.env.VITE_EVENT_DATE || ''

// Heads up: anything in a Vite .env starting with VITE_ gets bundled into
// the JS shipped to the browser — visible to anyone who opens dev tools.
// That's fine here since this is a fun surprise gate, not real security.
