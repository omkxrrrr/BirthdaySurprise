// Talks to the Google Apps Script web app (see /google-apps-script/Code.gs)
// instead of Firebase. The Sheet is the database, Drive is the file store.

const BASE_URL = import.meta.env.VITE_APPS_SCRIPT_URL

function assertConfigured() {
  if (!BASE_URL) {
    throw new Error(
      'VITE_APPS_SCRIPT_URL is not set in .env — paste in your deployed Apps Script web app URL.'
    )
  }
}

export async function listPages() {
  assertConfigured()
  const res = await fetch(`${BASE_URL}?action=list`)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.pages || []
}

// Apps Script doesn't handle CORS preflight requests, so POSTs must avoid
// triggering one. Sending the body as text/plain (instead of
// application/json) keeps it a "simple request" and skips the preflight.
async function post(body) {
  assertConfigured()
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data
}

export async function savePage(page) {
  const data = await post({ action: 'save', page })
  return data.page
}

export async function deletePage(id) {
  return post({ action: 'delete', id })
}

// Converts a File to base64 and uploads it, returning
// { id, kind, url, viewUrl } — see Code.gs for the shape.
export async function uploadFile(file) {
  const base64 = await fileToBase64(file)
  return post({ action: 'upload', filename: file.name, mimeType: file.type, base64 })
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
