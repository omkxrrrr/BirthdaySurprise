/**
 * Backend for the birthday day-plan site, running entirely on Google
 * Sheets + Drive via Apps Script. No Firebase, no server to host.
 *
 * SETUP:
 * 1. Create a new Google Sheet (sheets.new).
 * 2. Extensions > Apps Script. Delete any starter code, paste this whole
 *    file in.
 * 3. Click Deploy > New deployment > type "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Deploy, authorize the permissions it asks for (it needs access to
 *    this Sheet and to Drive, since that's where uploads are stored).
 * 5. Copy the Web app URL (ends in /exec) into your .env as
 *    VITE_APPS_SCRIPT_URL.
 *
 * The sheet tab "Pages" and the Drive folder "BirthdayPlanMedia" are
 * created automatically the first time this is called — you don't need
 * to set them up by hand.
 */

const SHEET_NAME = 'Pages';
const MEDIA_FOLDER_NAME = 'BirthdayPlanMedia';
const COLUMNS = ['id', 'order', 'time', 'timeEnd', 'title', 'location', 'mood', 'description', 'bulletsJson', 'type', 'mediaJson'];

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'list') {
    return jsonResponse({ pages: listPages() });
  }
  return jsonResponse({ error: 'unknown GET action: ' + action });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ error: 'bad request body' });
  }
  try {
    if (body.action === 'save') return jsonResponse({ page: savePage(body.page) });
    if (body.action === 'delete') return jsonResponse(deletePage(body.id));
    if (body.action === 'upload') return jsonResponse(uploadFile(body.filename, body.mimeType, body.base64));
    return jsonResponse({ error: 'unknown POST action: ' + body.action });
  } catch (err) {
    return jsonResponse({ error: err.message });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);
  }
  return sheet;
}

function listPages() {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  return data.slice(1)
    .filter((row) => row[headers.indexOf('id')])
    .map((row) => rowToPage(headers, row))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

function rowToPage(headers, row) {
  const obj = {};
  headers.forEach((h, i) => { obj[h] = row[i]; });
  obj.order = Number(obj.order) || 0;
  obj.bullets = safeParse(obj.bulletsJson, []);
  obj.media = safeParse(obj.mediaJson, []);
  delete obj.bulletsJson;
  delete obj.mediaJson;
  return obj;
}

function safeParse(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch (e) {
    return fallback;
  }
}

function savePage(page) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');

  let rowIndex = -1;
  if (page.id) {
    for (let i = 1; i < data.length; i++) {
      if (data[i][idCol] === page.id) { rowIndex = i + 1; break; }
    }
  }

  const id = page.id || Utilities.getUuid();
  const rowValues = headers.map((h) => {
    if (h === 'id') return id;
    if (h === 'bulletsJson') return JSON.stringify(page.bullets || []);
    if (h === 'mediaJson') return JSON.stringify(page.media || []);
    return page[h] !== undefined ? page[h] : '';
  });

  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, headers.length).setValues([rowValues]);
  } else {
    sheet.appendRow(rowValues);
  }
  return rowToPage(headers, rowValues);
}

function deletePage(id) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      sheet.deleteRow(i + 1);
      return { deleted: true };
    }
  }
  return { deleted: false };
}

function getMediaFolder() {
  const folders = DriveApp.getFoldersByName(MEDIA_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(MEDIA_FOLDER_NAME);
}

function uploadFile(filename, mimeType, base64) {
  const folder = getMediaFolder();
  const bytes = Utilities.base64Decode(base64);
  const blob = Utilities.newBlob(bytes, mimeType, filename);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const id = file.getId();
  return {
    id: id,
    kind: mimeType.indexOf('video') === 0 ? 'video' : 'photo',
    // Used as <img> src for photos, and as the highlight-strip thumbnail for videos.
    url: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600',
    // Used as the iframe src for actual video playback.
    viewUrl: 'https://drive.google.com/file/d/' + id + '/preview',
  };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
