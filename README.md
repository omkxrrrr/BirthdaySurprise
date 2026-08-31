# the day plan 🌻🎀

A private, password-"locked" website for revealing a birthday day plan —
built so you can edit the plan (times, locations, photos, videos) from an
admin page without touching any code. Runs entirely on **Google Sheets +
Drive** as the backend (via a small Apps Script), so there's no server
to host and no paid plan required.

## How it works

- **`/` (viewer)** — asks for her birthdate as the "password," then shows
  the day plan as a scrolling series of gift-tag cards, one per time
  block, pulled from your Google Sheet. It refetches every ~8 seconds so
  admin edits show up without a manual reload.
- **`/admin` (admin)** — asks for a separate admin password, then gives
  you a form to add/edit/reorder/delete blocks. Pick a template
  (Timeline/info, Photo(s), Video(s)) per block:
  - **Photo template**: 1 photo → shown full-page. 2+ photos → automatic
    Pinterest-style masonry grid.
  - **Video template**: 1 video → shown full-page. 2+ videos → a
    slideshow with a scrollable circular thumbnail strip underneath,
    like Instagram highlights. Videos play through Drive's own embedded
    viewer (a plain `<video>` tag doesn't stream Drive files reliably).
  - **Timeline/info template**: title, location, mood, description, and
    a bullet list — for blocks that are just plans/notes, no media.

Neither password is real authentication — it's a fun locked-door
moment, not a security system. The Sheet + Drive folder are open to
"anyone with the link" so the site can read/write them without you
managing logins — don't share the Apps Script URL or Sheet link
publicly, just the deployed site link.

## 1. Set up the Google Sheet + Apps Script backend

1. Go to https://sheets.new to create a blank Google Sheet.
2. In the Sheet, go to **Extensions > Apps Script**.
3. Delete the placeholder code, and paste in the entire contents of
   `google-apps-script/Code.gs` from this project.
4. Click **Deploy > New deployment**. Click the gear icon next to
   "Select type" and choose **Web app**.
   - Description: anything
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**. Google will ask you to authorize permissions (it
   needs access to this Sheet and to Drive, since that's where uploads
   go) — click through and allow it.
6. Copy the **Web app URL** it gives you (ends in `/exec`).

That's it — no manual sheet columns or Drive folder needed, the script
creates a "Pages" tab and a "BirthdayPlanMedia" Drive folder the first
time it runs.

## 2. Configure the project

```bash
cp .env.example .env
```

Fill in:
- `VITE_APPS_SCRIPT_URL` → the Web app URL from step 1.6 above
- `VITE_VIEWER_PASSWORD` → her birthdate (any format, e.g. `14022000`)
- `VITE_ADMIN_PASSWORD` → a password only you know

## 3. Run it locally

```bash
npm install
npm run dev
```

Open the printed localhost URL, go to `/admin` first, and add a few
blocks so there's something to see at `/`.

## 4. Deploy it so she can open it from a link

Easiest option: **Vercel**. `npm i -g vercel`, then `vercel` in this
folder — follow the prompts. Add the same three `.env` values as
Environment Variables in the Vercel project settings, then redeploy.

Netlify works the same way if you'd rather use that.

## 5. Editing the plan later

Just go to `/admin`, log in with the admin password, and add, edit,
reorder (↑/↓), or delete blocks. The viewer picks up changes within
~8 seconds automatically — no rebuild or redeploy needed for content
changes (only for changes to the code itself).

## Notes & things worth knowing

- **Video uploads**: files are base64-encoded in the browser before
  being sent to Apps Script, which has practical size/time limits.
  Keep individual video clips under roughly 20–30MB (trim/compress if
  needed) — large files may be slow or time out.
- **Not real-time**: unlike a database with live listeners, this polls
  every 8 seconds. Fine for a single-day reveal; if two people edit the
  same page at the exact same moment, the last save wins.
- **Design**: sunflower yellow / gadget-blue / bow-pink palette, Fredoka
  for headings, Nunito for body text. The Doraemon reference is kept to
  color and a generic bell shape — no copyrighted character artwork is
  reproduced anywhere.
- **Reordering** swaps a numeric `order` value between two blocks — fine
  for a day-plan-sized list.
