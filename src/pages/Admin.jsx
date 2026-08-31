import { useEffect, useState } from 'react'
import { listPages, savePage, deletePage, uploadFile } from '../api'
import { Bell } from '../components/Decorations'

const BLANK = {
  time: '',
  timeEnd: '',
  title: '',
  location: '',
  mood: '',
  description: '',
  bullets: [''],
  type: 'polaroid',
  media: [],
}

// New pages can only be created with these two templates. Pages already
// saved with an older template (text / photo / video) keep working and
// stay fully editable below — this list only controls what shows up as a
// choice when picking a template, not what's allowed to exist.
const TEMPLATE_CHOICES = [
  { value: 'polaroid', label: 'Polaroid swipe' },
  { value: 'constellation', label: 'Constellation ✨' },
]

function uid() {
  return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export default function Admin() {
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null) // null = no editor open

  async function refresh() {
    setError(null)
    try {
      const data = await listPages()
      setPages(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function startNew() {
    const maxOrder = pages.reduce((m, p) => Math.max(m, p.order ?? 0), 0)
    setEditing({ ...BLANK, order: maxOrder + 1 })
  }

  function startEdit(page) {
    setEditing({ ...BLANK, ...page, bullets: page.bullets?.length ? page.bullets : [''] })
  }

  async function handleDelete(page) {
    if (!confirm(`Delete "${page.title || 'this page'}"? This can't be undone.`)) return
    await deletePage(page.id)
    await refresh()
  }

  async function moveOrder(index, delta) {
    const swapIndex = index + delta
    if (swapIndex < 0 || swapIndex >= pages.length) return
    const reordered = [...pages]
    ;[reordered[index], reordered[swapIndex]] = [reordered[swapIndex], reordered[index]]
    // Renumber everyone sequentially based on the new position, rather than
    // just swapping the two `order` values — this is what actually moves
    // things even if two rows previously ended up sharing an order number
    // (which made a plain swap a no-op).
    await Promise.all(reordered.map((p, i) => savePage({ ...p, order: i + 1 })))
    await refresh()
  }

  async function handleSave(data) {
    const cleaned = { ...data, bullets: (data.bullets || []).filter((b) => b.trim() !== '') }
    await savePage(cleaned)
    setEditing(null)
    await refresh()
  }

  return (
    <div className="admin-wrap">
      <div className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bell size={34} />
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>plan admin</h1>
        </div>
        {!editing && (
          <button className="btn btn-primary" onClick={startNew}>+ Add a page</button>
        )}
      </div>

      {error && (
        <div className="empty-note">
          couldn't reach the backend ({error}). check VITE_APPS_SCRIPT_URL in .env, and that the
          Apps Script is deployed with "Anyone" access.
        </div>
      )}

      {editing && (
        <PageEditor
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}

      {!editing && loading && <div className="empty-note">loading…</div>}
      {!editing && !loading && !error && pages.length === 0 && (
        <div className="empty-note">No pages yet — add the first block of the day.</div>
      )}

      {!editing && pages.map((page, i) => (
        <div className="admin-list-item" key={page.id}>
          <div className="grow">
            <h3>{page.title || '(untitled)'}</h3>
            <div className="meta">
              {page.time}{page.timeEnd ? ` – ${page.timeEnd}` : ''} · {page.type}
              {page.media?.length ? ` · ${page.media.length} file(s)` : ''}
            </div>
          </div>
          <div className="admin-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => moveOrder(i, -1)} disabled={i === 0}>↑</button>
            <button className="btn btn-ghost btn-sm" onClick={() => moveOrder(i, 1)} disabled={i === pages.length - 1}>↓</button>
            <button className="btn btn-blue btn-sm" onClick={() => startEdit(page)}>Edit</button>
            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(page)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function PageEditor({ initial, onCancel, onSave }) {
  const [data, setData] = useState(initial)
  const [uploading, setUploading] = useState(false)
  const [uploadingStar, setUploadingStar] = useState(null) // index of star currently uploading, or null
  const [saving, setSaving] = useState(false)

  // The template chip for this page's current type, even if it's a legacy
  // one no longer offered for new pages — so editing an old page doesn't
  // look like nothing is selected.
  const isLegacyType = !TEMPLATE_CHOICES.some((t) => t.value === data.type)

  function set(field, value) {
    setData((d) => ({ ...d, [field]: value }))
  }

  function setBullet(i, value) {
    const bullets = [...data.bullets]
    bullets[i] = value
    setData((d) => ({ ...d, bullets }))
  }

  function addBullet() {
    setData((d) => ({ ...d, bullets: [...d.bullets, ''] }))
  }

  function removeBullet(i) {
    setData((d) => ({ ...d, bullets: d.bullets.filter((_, idx) => idx !== i) }))
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploading(true)
    try {
      const uploaded = []
      for (const file of files) {
        const result = await uploadFile(file)
        uploaded.push({ ...result, caption: '' })
      }
      setData((d) => ({ ...d, media: [...(d.media || []), ...uploaded] }))
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function removeMedia(i) {
    setData((d) => ({ ...d, media: d.media.filter((_, idx) => idx !== i) }))
  }

  function setMediaCaption(i, value) {
    setData((d) => {
      const media = [...d.media]
      media[i] = { ...media[i], caption: value }
      return { ...d, media }
    })
  }

  // ---- constellation "stars" helpers (each star = one media entry with
  // an optional photo and a caption that's the memory revealed on tap) ----
  function addStar() {
    setData((d) => ({
      ...d,
      media: [...(d.media || []), { clientId: uid(), id: '', url: '', viewUrl: '', caption: '' }],
    }))
  }

  async function handleStarPhoto(i, e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingStar(i)
    try {
      const result = await uploadFile(file)
      setData((d) => {
        const media = [...d.media]
        media[i] = { ...media[i], ...result }
        return { ...d, media }
      })
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploadingStar(null)
      e.target.value = ''
    }
  }

  function removeStarPhoto(i) {
    setData((d) => {
      const media = [...d.media]
      media[i] = { ...media[i], id: '', url: '', viewUrl: '' }
      return { ...d, media }
    })
  }

  async function handleSaveClick() {
    setSaving(true)
    try {
      await onSave(data)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="editor-card">
      <div className="field">
        <label>Template</label>
        <div className="template-picker">
          {TEMPLATE_CHOICES.map((t) => (
            <button
              key={t.value}
              type="button"
              className={`template-chip ${data.type === t.value ? 'active' : ''}`}
              onClick={() => set('type', t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {isLegacyType && (
          <p className="field-hint">
            This page uses the older "{data.type}" template. It'll keep working as-is — pick one of
            the templates above only if you want to convert it.
          </p>
        )}
      </div>

      <div className="field">
        <label>Start time</label>
        <input type="text" placeholder="10:00 AM" value={data.time} onChange={(e) => set('time', e.target.value)} />
      </div>
      <div className="field">
        <label>End time (optional)</label>
        <input type="text" placeholder="1:30 PM" value={data.timeEnd} onChange={(e) => set('timeEnd', e.target.value)} />
      </div>
      <div className="field">
        <label>Title</label>
        <input type="text" placeholder="The Day Begins" value={data.title} onChange={(e) => set('title', e.target.value)} />
      </div>
      <div className="field">
        <label>Location</label>
        <input type="text" placeholder="Dadar" value={data.location} onChange={(e) => set('location', e.target.value)} />
      </div>
      <div className="field">
        <label>Mood</label>
        <input type="text" placeholder="Excited, casual" value={data.mood} onChange={(e) => set('mood', e.target.value)} />
      </div>
      <div className="field">
        <label>Description</label>
        <textarea value={data.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="field">
        <label>Plan / bullet points</label>
        {data.bullets.map((b, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input type="text" value={b} onChange={(e) => setBullet(i, e.target.value)} placeholder="e.g. Get snacks" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeBullet(i)}>✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={addBullet}>+ Add line</button>
      </div>

      {(data.type === 'photo' || data.type === 'video') && (
        <div className="field">
          <label>{data.type === 'photo' ? 'Photos' : 'Videos'}</label>
          <input
            type="file"
            accept={data.type === 'photo' ? 'image/*' : 'video/*'}
            multiple
            onChange={handleFiles}
          />
          {uploading && <div className="uploading-note">Uploading to Drive…</div>}
          <div className="media-thumb-row">
            {(data.media || []).map((item, i) => (
              <div className="media-thumb" key={item.id || i}>
                <img src={item.url} alt="" />
                <button className="remove-x" onClick={() => removeMedia(i)}>✕</button>
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--cocoa-soft)', marginTop: 8 }}>
            1 file = shown full-page. 2+ files = {data.type === 'photo' ? 'Pinterest-style grid' : 'slideshow with a highlight strip'} automatically.
            {data.type === 'video' && ' Videos play through Drive\u2019s embedded viewer.'}
          </p>
        </div>
      )}

      {data.type === 'polaroid' && (
        <div className="field">
          <label>Photos</label>
          <input type="file" accept="image/*" multiple onChange={handleFiles} />
          {uploading && <div className="uploading-note">Uploading to Drive…</div>}
          <div className="polaroid-edit-list">
            {(data.media || []).map((item, i) => (
              <div className="polaroid-edit-item" key={item.id || i}>
                <div className="media-thumb">
                  <img src={item.url} alt="" />
                  <button className="remove-x" onClick={() => removeMedia(i)}>✕</button>
                </div>
                <input
                  type="text"
                  placeholder="Caption, e.g. Your prettiest smile"
                  value={item.caption || ''}
                  onChange={(e) => setMediaCaption(i, e.target.value)}
                />
              </div>
            ))}
          </div>
          <p className="field-hint">
            A swipeable stack of polaroids with a soft parallax tilt and a glass caption over each photo.
          </p>
        </div>
      )}

      {data.type === 'constellation' && (
        <div className="field">
          <label>Stars (each one reveals a memory when tapped)</label>
          <div className="star-edit-list">
            {(data.media || []).map((star, i) => (
              <div className="star-edit-item" key={star.clientId || star.id || i}>
                <div className="star-edit-row">
                  <span className="star-edit-icon">★</span>
                  <textarea
                    placeholder="Memory revealed on tap, e.g. First selfie together"
                    value={star.caption || ''}
                    onChange={(e) => setMediaCaption(i, e.target.value)}
                  />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeMedia(i)}>✕</button>
                </div>
                <div className="star-edit-photo">
                  {star.url ? (
                    <div className="media-thumb">
                      <img src={star.url} alt="" />
                      <button className="remove-x" onClick={() => removeStarPhoto(i)}>✕</button>
                    </div>
                  ) : (
                    <label className="star-photo-add">
                      {uploadingStar === i ? 'Uploading…' : '+ Add photo (optional)'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleStarPhoto(i, e)}
                      />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={addStar}>+ Add star</button>
          </div>
          <p className="field-hint">
            Dark night sky with slowly drifting stars — tap one to reveal its memory. A photo per star is optional.
          </p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button className="btn btn-primary" onClick={handleSaveClick} disabled={uploading || saving}>
          {saving ? 'Saving…' : 'Save page'}
        </button>
        <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}
