/**
 * ============================================================================
 * GOOGLE SHEETS RSVP BACKEND (Google Apps Script)
 * ============================================================================
 * How to set up (takes ~2 minutes):
 * 1. Create a new Google Sheet (e.g. "Camille & Rafael Wedding RSVPs").
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any sample code and paste ALL of this file's code.
 * 4. Click Save (Ctrl+S), then click Deploy -> New deployment.
 * 5. Select type: "Web app".
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Click Deploy, authorize access, and copy the Web App URL (ends in /exec).
 * 7. Paste that URL into CONFIG.googleSheetWebAppUrl inside script.js!
 *
 * Tabs created automatically:
 * - "RSVPs": Timestamp | Name | Response (Attending / Not Attending)
 * - "Summary": Live counts of Attending, Not Attending, and Total Responses
 * ============================================================================
 */

const SHEET_RSVPS = 'RSVPs';
const SHEET_SUMMARY = 'Summary';

function ensureSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let rsvpSheet = ss.getSheetByName(SHEET_RSVPS);
  if (!rsvpSheet) {
    rsvpSheet = ss.insertSheet(SHEET_RSVPS);
  }
  if (rsvpSheet.getLastRow() === 0) {
    rsvpSheet.appendRow(['Timestamp', 'Name', 'Response']);
    rsvpSheet.getRange('A1:C1').setFontWeight('bold');
    rsvpSheet.setFrozenRows(1);
  }

  let summarySheet = ss.getSheetByName(SHEET_SUMMARY);
  if (!summarySheet) {
    summarySheet = ss.insertSheet(SHEET_SUMMARY);
  }
  if (summarySheet.getLastRow() === 0) {
    summarySheet.getRange('A1:B1').setValues([['Attendance Summary', 'Count']]).setFontWeight('bold');
    summarySheet.getRange('A2:B4').setValues([
      ['Attending (Mag-aattend)', `=COUNTIF(${SHEET_RSVPS}!C2:C, "Attending")`],
      ['Not Attending (Hindi Mag-aattend)', `=COUNTIF(${SHEET_RSVPS}!C2:C, "Not Attending")`],
      ['Total Responses', `=COUNTA(${SHEET_RSVPS}!B2:B)`]
    ]);
    summarySheet.autoResizeColumns(1, 2);
  }

  return { rsvpSheet, summarySheet };
}

function getCountsAndList_(rsvpSheet) {
  const lastRow = rsvpSheet.getLastRow();
  let attendingCount = 0;
  let notAttendingCount = 0;
  const guests = [];

  if (lastRow >= 2) {
    const rows = rsvpSheet.getRange(2, 1, lastRow - 1, 3).getValues();
    for (let i = 0; i < rows.length; i++) {
      const name = String(rows[i][1] || '').trim();
      const response = String(rows[i][2] || '').trim();
      if (!name) continue;
      if (response === 'Attending') attendingCount++;
      else if (response === 'Not Attending') notAttendingCount++;
      guests.push({ name: name, response: response });
    }
  }

  return {
    attendingCount: attendingCount,
    notAttendingCount: notAttendingCount,
    totalCount: attendingCount + notAttendingCount,
    guests: guests
  };
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const { rsvpSheet } = ensureSheets_();
  const data = getCountsAndList_(rsvpSheet);
  return jsonResponse_({ ok: true, ...data });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(body.name || '').trim().slice(0, 120);
    const response = body.response === 'Not Attending' ? 'Not Attending' : 'Attending';

    if (!name) {
      return jsonResponse_({ ok: false, error: 'Name is required.' });
    }

    const { rsvpSheet } = ensureSheets_();
    rsvpSheet.appendRow([new Date(), name, response]);

    const data = getCountsAndList_(rsvpSheet);
    return jsonResponse_({ ok: true, ...data });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
