/**
 * Proficiency modules: receives student work and writes it to this Google Sheet.
 *
 * Setup (about 15 minutes, once):
 *  1. In this spreadsheet: Extensions > Apps Script. Replace everything with this file. Save.
 *  2. Choose the function "setup" in the toolbar and press Run. Approve the permissions.
 *     (Already set up? Paste in the new version, Save, then run "formatSheets" once.
 *      Then reload the spreadsheet: a "Proficiency modules" menu opens the grading screen.
 *      Then Deploy > Manage deployments > pencil > Version: New version > Deploy.
 *      Your data stays put, and the web app address stays the same.)
 *  3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
 *     Deploy, then copy the Web app URL and paste it into the module's CONFIG.endpoint.
 *
 * Every student attempt gets one row on "Students". Each problem gets a row on
 * "Problems" and each explanation a row on "Explanations". You type 0, 1 or 2
 * in the "Your score" column; totals and the suggested status update on their own.
 */

const AUDIO_FOLDER = 'Proficiency module recordings';
const SEND_EMAIL = true; // email you when a student finishes a whole module
const EMAIL_UNLOCK_CODE = true; // email students their Unit 0 unlock code
const UNIT0_MAX_MOVED = 3; // students still learning more than this many Unit 0 skills talk with you before getting a code
const UNIT0_REQUIRED_FROM = '2099-01-01'; // far-off date = Unit 0 is optional; // from this date, unit work without a verified Unit 0 code gets a flag
const SCHOOL_DOMAIN = 'mewebacademy.org'; // only emails ending in this domain (or a subdomain of it) are accepted
const MAX_SENDS_PER_HOUR = 30; // per student email; a whole module sends about 5 times
const MAX_POST_BYTES = 8000000; // about 8 MB; a 3-minute recording is well under this
const MAX_TEXT = 5000; // longest typed answer kept, in characters

const STUDENT_HEADERS = ['Unit', 'Name', 'Email', 'Attempt', 'Started', 'Last update', 'Sections done', 'Minutes', 'Problems by standard', 'Problem points', 'Explanation points', 'Total', 'Out of', 'Percent', 'Flags', 'Suggested status', 'Your decision', 'Notes'];
const EXPL_HEADERS = ['Received', 'Unit', 'Name', 'Email', 'Attempt', 'Section', 'Standard', '#', 'Prompt', 'Typed answer', 'English (auto)', 'Audio', 'Audio seconds', 'Typed chars', 'Pasted chars', 'Seconds on slide', 'Flags', 'Your score (0-2)', 'Notes', 'Answer key (error-analysis prompts)', 'Student said'];
const FEEDBACK_HEADERS = ['Received', 'Unit', 'Name', 'Email', 'Attempt', 'Skipped', 'Difficulty', 'Animated lessons', 'Most helpful parts', 'Confusing or not working', 'Recorded or typed', 'Why (recorded or typed)', 'Module or quiz', 'Why (module or quiz)', 'Understands better', 'Wants for other units', 'Anything else', 'Device', 'Screen'];
const PROB_HEADERS = ['Received', 'Unit', 'Name', 'Email', 'Attempt', 'Section', 'Standard', '#', 'Problem', 'Figure', 'Correct answer', 'Try 1', 'Try 2', 'Points', 'Seconds', 'Lesson reviews', 'Calculator work', 'Typed work', 'Work check', 'Rounding'];

function setup() {
  const ss = SpreadsheetApp.getActive();
  makeSheet_(ss, 'Students', STUDENT_HEADERS);
  const ex = makeSheet_(ss, 'Explanations', EXPL_HEADERS);
  makeSheet_(ss, 'Problems', PROB_HEADERS);
  makeSheet_(ss, 'Feedback', FEEDBACK_HEADERS);
  ex.getRange('R2:R').setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(0, 2).setAllowInvalid(false).setHelpText('Score 0, 1 or 2 using the rubric.').build());
  ss.getSheetByName('Students').getRange('N2:N').setNumberFormat('0%');
  getFolder_();
  const def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  formatSheets_(ss);
  refreshOverview_(ss);
  secret_();
  try { SpreadsheetApp.getUi().alert('Setup is done. Next: Deploy > New deployment > Web app.'); } catch (e) { Logger.log('Setup is done. Next: Deploy > New deployment > Web app.'); }
}

function schoolEmail_(email) {
  const d = SCHOOL_DOMAIN.replace(/\./g, '\\.');
  return new RegExp('^[^@\\s]+@([a-z0-9-]+\\.)*' + d + '$', 'i').test(String(email || '').trim());
}

function codeOk_(email, code) {
  const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return schoolEmail_(email) && c.length === 6 && c === unlockCode_(String(email).trim().toLowerCase()).replace('-', '');
}

// Counts sends per student email per hour, so nobody can flood the sheet.
function underLimit_(email) {
  const cache = CacheService.getScriptCache(), key = 'rl:' + String(email).toLowerCase() + ':' + Math.floor(Date.now() / 3600000);
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 3700);
  return n <= MAX_SENDS_PER_HOUR;
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.action === 'verify') {
    const email = String(q.email || '').trim().toLowerCase();
    if (!schoolEmail_(email)) return out_({ ok: false, error: 'school-email' });
    if (!underLimit_('verify:' + email)) return out_({ ok: false, error: 'rate' });
    return out_({ ok: codeOk_(email, q.code) });
  }
  return out_({ ok: true, message: 'The proficiency module endpoint is running.' });
}

function doPost(e) {
  if (!e || !e.postData || e.postData.contents.length > MAX_POST_BYTES) return out_({ ok: false, error: 'too-large' });
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'Not a module submission' }); }
  if (!p || typeof p.key !== 'string' || p.key.indexOf('mod') < 0 || !p.attempt) return out_({ ok: false, error: 'Not a module submission' });
  p.email = String(p.email || '').trim().toLowerCase();
  if (!schoolEmail_(p.email)) return out_({ ok: false, error: 'school-email' });
  if (!underLimit_(p.email)) return out_({ ok: false, error: 'rate' });
  p.name = String(p.name || '').slice(0, 120);
  if (p.explanation) p.explanation.text = String(p.explanation.text || '').slice(0, MAX_TEXT);
  p.verified = p.unit === 'Unit 0' || codeOk_(p.email, p.code);
  if (p.feedback) return saveFeedback_(p);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActive();
    const probs = ss.getSheetByName('Problems'), expl = ss.getSheetByName('Explanations');
    if (!probs || !expl) return out_({ ok: false, error: 'Run setup first' });
    const now = new Date();

    // Skip duplicates if the same section is sent twice.
    if (!alreadyHave_(probs, p.attempt, p.section)) {
      const rows = (p.items || []).map(i => [now, p.unit, p.name, p.email, p.attempt, p.section, i.std, i.n, i.prompt, i.figure, i.correct, i.attempt1, i.attempt2, i.points, i.seconds, i.reviews || 0, i.calc || '', i.work || '', i.workCheck || '', i.rounding || ''].map(safe_));
      if (rows.length) probs.getRange(probs.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);

      const x = p.explanation;
      if (x) {
        let audioCell = x.audioLost ? 'Recorded but lost before sending' : '';
        if (x.audio && x.audio.data) {
          const ext = /mp4/.test(x.audio.mime) ? 'm4a' : /ogg/.test(x.audio.mime) ? 'ogg' : 'webm';
          const blob = Utilities.newBlob(Utilities.base64Decode(x.audio.data), x.audio.mime || 'audio/webm', `${p.name} - ${p.unit} ${p.section} explanation ${x.n}.${ext}`);
          const file = getFolder_().createFile(blob);
          audioCell = `=HYPERLINK("${file.getUrl()}","Listen")`;
        }
        const r = expl.getLastRow() + 1;
        const row = [now, p.unit, p.name, p.email, p.attempt, p.section, x.std, x.n, x.prompt, x.text, '', audioCell, x.audio ? x.audio.secs : '', x.typed, x.pasted, x.seconds, (x.flags || []).join('; '), '', '', x.key || '', x.verdict || ''].map((v, k) => (k === 11 ? v : safe_(v)));
        expl.getRange(r, 1, 1, row.length).setValues([row]);
        expl.getRange(r, 11).setFormula(`=IF(J${r}="","",IFERROR(GOOGLETRANSLATE(J${r},"auto","en"),""))`);
        if (audioCell.charAt(0) === '=') expl.getRange(r, 12).setFormula(audioCell);
      }
    }
    const st = ss.getSheetByName('Students');
    const r = updateStudent_(st, p, now);
    if (p.unit === 'Unit 0') {
      if (!p.final) return out_({ ok: true });
      const still = (p.stillLearning || []).map(String);
      let fl = String(st.getRange(r, 15).getValue() || '').split('; ').filter(f => f && !/^Still learning/.test(f));
      if (still.length) fl.push('Still learning: ' + still.join(', '));
      st.getRange(r, 15).setValue(fl.join('; '));
      const unlocked = /unlock/i.test(String(st.getRange(r, 17).getValue()));
      if (still.length > UNIT0_MAX_MOVED && !unlocked) {
        st.getRange(r, 16).setValue('Talk with teacher');
        st.getRange(r, 9).setValue(p.summary || '');
        if (SEND_EMAIL) try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `${p.name} needs to talk with you about Unit 0`, `${p.name} (${p.email}) finished Unit 0 but is still learning ${still.length} skills:\n\n- ${still.join('\n- ')}\n\nTo unlock the unit modules for them, use Proficiency modules > Unlock a student in your sheet:\n${ss.getUrl()}`); } catch (err) {}
        refreshOverview_(ss);
        return out_({ ok: true, needsTeacher: true });
      }
      st.getRange(r, 16).setValue('Complete');
      const code = unlockCode_(p.email);
      st.getRange(r, 9).setValue((p.summary || 'Finished') + ' · Unlock code ' + code);
      let emailed = false;
      if (EMAIL_UNLOCK_CODE) {
        try { MailApp.sendEmail(String(p.email).trim().toLowerCase(), 'Your geometry unlock code', `Hi ${p.name},\n\nYou finished Unit 0. Your unlock code is: ${code}\n\nType this code on the Unit 0 finish page to unlock the unit modules. On another device, enter your school email and this code on the modules page.\n`);
          st.getRange(r, 18).setValue('Code emailed'); emailed = true; } catch (err) { st.getRange(r, 18).setValue('Code email failed: use Look up an unlock code'); }
      }
      refreshOverview_(ss);
      // The code is only sent by email, so having it proves the student can open that school inbox.
      return out_({ ok: true, emailed });
    }
    if (p.final) { if (SEND_EMAIL) notify_(ss, p); refreshOverview_(ss); }
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Student feedback (not graded): one row per attempt. Sending again replaces that row.
function saveFeedback_(p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName('Feedback') || makeSheet_(ss, 'Feedback', FEEDBACK_HEADERS);
    const f = p.feedback || {};
    const t = v => String(v == null ? '' : v).slice(0, 1000);
    const row = [new Date(), p.unit, p.name, p.email, p.attempt, f.skipped ? 'Yes' : '', t(f.difficulty), t(f.animations), t(f.helpful), t(f.confusing), t(f.recordOrType), t(f.recordWhy), t(f.moduleOrQuiz), t(f.moduleWhy), t(f.understand), t(f.otherUnits), t(f.anythingElse), t(f.device), t(f.screen)].map(safe_);
    const last = sh.getLastRow();
    let r = last + 1;
    if (last > 1) {
      const ids = sh.getRange(2, 5, last - 1, 1).getValues();
      const i = ids.findIndex(x => String(x[0]) === String(p.attempt));
      if (i >= 0) r = i + 2;
    }
    sh.getRange(r, 1, 1, row.length).setValues([row]);
    sh.getRange(r, 1).setNumberFormat('mmm d, h:mm am/pm');
    sh.getRange(r, 10, 1, 8).setWrap(true);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function updateStudent_(sh, p, now) {
  const last = sh.getLastRow();
  let r = 0;
  if (last > 1) {
    const ids = sh.getRange(2, 4, last - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) if (ids[i][0] === p.attempt) { r = i + 2; break; }
  }
  if (!r) {
    r = last + 1;
    sh.getRange(r, 1, 1, 8).setValues([[p.unit, p.name, p.email, p.attempt, new Date(p.startedAt), now, '', p.minutes].map(safe_)]);
    sh.getRange(r, 10).setFormula(`=SUMIFS(Problems!N:N,Problems!E:E,$D${r})`);
    sh.getRange(r, 11).setFormula(`=SUMIFS(Explanations!R:R,Explanations!E:E,$D${r})`);
    sh.getRange(r, 12).setFormula(`=J${r}+K${r}`);
    sh.getRange(r, 13).setValue(p.unit === 'Unit 0' ? 0 : (p.outOf || 20));
    sh.getRange(r, 14).setFormula(`=IF(M${r}=0,"",L${r}/M${r})`).setNumberFormat('0%');
    if (p.unit === 'Unit 0') sh.getRange(r, 16).setValue('In progress');
    else sh.getRange(r, 16).setFormula(`=IF(ISNUMBER(SEARCH("All",G${r})),IF(COUNTIFS(Explanations!E:E,$D${r},Explanations!R:R,"")>0,"Score explanations",IF(N${r}<0.6,IF(L${r}+0.5*COUNTIFS(Problems!E:E,$D${r},Problems!T:T,"*lost ½ point*",Problems!N:N,0.5)>=0.6*M${r},"Below 60%: check rounding","Below 60%"),IF(N(K${r})<${EXPL_MIN_[p.unit] || 4},"Below: needs ${EXPL_MIN_[p.unit] || 4}+ explanation points",IF(O${r}="","Meets 60%","Meets 60%: check flags")))),"In progress")`);
  }
  sh.getRange(r, 6).setValue(now);
  sh.getRange(r, 8).setValue(p.minutes);
  const done = String(sh.getRange(r, 7).getValue() || '');
  const parts = done ? done.replace(/^All sections \(|\)$/g, '').split(', ') : [];
  if (parts.indexOf(p.section) < 0) parts.push(p.section);
  const allDone = p.final || /^All/.test(done);
  sh.getRange(r, 7).setValue(allDone ? `All sections (${parts.join(', ')})` : parts.join(', '));
  const flags = String(sh.getRange(r, 15).getValue() || '').split('; ').filter(String);
  if (p.unit !== 'Unit 0' && !p.verified && new Date() >= new Date(UNIT0_REQUIRED_FROM)) flags.indexOf('Not verified: no Unit 0 code') < 0 && flags.push('Not verified: no Unit 0 code');
  if (p.unit === 'Unit 0' && p.summary) sh.getRange(r, 9).setValue(p.summary);
  const add = [].concat(p.sectionFlags || [], (p.explanation && p.explanation.flags || []).map(f => `${p.section}: ${f}`), p.totals ? p.totals.flags || [] : []);
  add.forEach(f => { if (flags.indexOf(f) < 0) flags.push(f); });
  sh.getRange(r, 15).setValue(flags.join('; '));
  if (p.totals) {
    const t = p.totals, max = t.maxByStandard || {};
    sh.getRange(r, 9).setValue(Object.keys(t.byStandard).map(k => `${k}: ${t.byStandard[k]} of ${max[k] || '?'}`).join(' · '));
  }
  return r;
}

function notify_(ss, p) {
  const t = p.totals || {};
  const body = [
    `${p.name} (${p.email}) finished the ${p.unit} proficiency module.`,
    '',
    `Problem points: ${t.problemPoints} of ${t.problemMax}`,
    `By standard: ${Object.keys(t.byStandard || {}).map(k => `${k} ${t.byStandard[k]}`).join(', ')}`,
    `Time: ${p.minutes} minutes`,
    `Flags: ${(t.flags || []).join('; ') || 'none'}`,
    '',
    'Score the explanations here:',
    ss.getUrl()
  ].join('\n');
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `${p.name} finished the ${p.unit} module`, body);
}

function alreadyHave_(sh, attempt, section) {
  const last = sh.getLastRow();
  if (last < 2) return false;
  const v = sh.getRange(2, 5, last - 1, 2).getValues();
  return v.some(row => row[0] === attempt && String(row[1]) === String(section));
}

function makeSheet_(ss, name, headers) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(AUDIO_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(AUDIO_FOLDER);
}

// Stops student text that starts with = + - @ from being read as a formula.
function safe_(v) {
  if (typeof v !== 'string') return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}


/* ===== Colors and layout for grading =====
 * Green = good, red = below or wrong, yellow = needs you, orange = worth a look.
 * Blue column headers are the columns you fill in. Safe to run again at any time.
 */
const C_ = {
  green: ['#d9f2e3', '#0b5e33'], red: ['#fbe0e0', '#8f1d1d'], yellow: ['#fff1b8', '#5c4300'],
  orange: ['#ffe1c7', '#8a3d00'], gray: ['#eef1f5', '#566070']
};

function formatSheets() {
  formatSheets_(SpreadsheetApp.getActive());
  SpreadsheetApp.getUi().alert('Formatting is done. Yellow cells need you, orange cells are worth a look.');
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Proficiency modules').addItem('Open grading screen', 'openGrader').addItem('Refresh overview', 'refreshOverview').addItem('Unlock a student', 'unlockStudent').addItem('Look up an unlock code', 'lookUpCode').addSeparator().addItem('Run daily check now', 'runDailyCheckNow').addItem('Turn on daily alerts', 'turnOnDailyAlerts').addSeparator().addItem('Refresh colors and layout', 'formatSheets').addToUi();
  try { refreshOverview_(SpreadsheetApp.getActive()); } catch (e) {}
}

function formatSheets_(ss) {
  const st = ss.getSheetByName('Students'), ex = ss.getSheetByName('Explanations'), pr = ss.getSheetByName('Problems');
  if (st) {
    rules_(st, [
      txt_(st, 'P2:P', 'check flags', C_.yellow),
      txt_(st, 'P2:P', 'check rounding', C_.yellow),
      begins_(st, 'P2:P', 'Meets', C_.green),
      begins_(st, 'P2:P', 'Below', C_.red),
      eq_(st, 'P2:P', 'Score explanations', C_.yellow),
      eq_(st, 'P2:P', 'In progress', C_.gray),
      eq_(st, 'P2:P', 'Complete', C_.green),
      eq_(st, 'P2:P', 'Talk with teacher', C_.yellow),
      f_(st, 'O2:O', '=$O2<>""', C_.orange),
      f_(st, 'Q2:Q', '=AND($P2<>"",$P2<>"In progress",$Q2="")', C_.yellow)
    ]);
    look_(st, STUDENT_HEADERS.length, [17, 18], { 2: 170, 9: 220, 15: 300, 16: 240, 17: 150, 18: 220 }, [9, 15]);
    st.setFrozenColumns(2);
    note_(st, 16, 'Green: meets 60%. Red: below. Yellow: score the explanations, or check the flags before deciding. "Check rounding" means the student would reach 60% if rounding errors had not cost points. Gray: still working.');
    note_(st, 17, 'Yellow until you enter your decision for a finished student.');
  }
  if (ex) {
    rules_(ex, [
      f_(ex, 'R2:R', '=AND($A2<>"",$R2="")', C_.yellow),
      f_(ex, 'R2:R', '=AND($R2<>"",$R2=0)', C_.red),
      f_(ex, 'R2:R', '=$R2=2', C_.green),
      f_(ex, 'Q2:Q', '=$Q2<>""', C_.orange),
      f_(ex, 'O2:O', '=N($O2)>0', C_.orange),
      txt_(ex, 'U2:U', '✗', C_.red),
      txt_(ex, 'U2:U', '✓', C_.green)
    ]);
    look_(ex, EXPL_HEADERS.length, [18, 19], { 3: 160, 9: 320, 10: 360, 11: 300, 12: 80, 17: 200, 18: 90, 19: 220, 20: 320, 21: 140 }, [9, 10, 11, 17, 20]);
    ex.setFrozenColumns(3);
    note_(ex, 18, 'Type 0, 1 or 2 using the rubric. Yellow means not scored yet.');
    note_(ex, 15, 'Orange: the student pasted text into this answer.');
    note_(ex, 21, 'For check-a-classmate prompts: ✓ means the student’s yes/no matched the answer key, ✗ means it did not.');
  }
  if (pr) {
    if (pr.getMaxColumns() < PROB_HEADERS.length) pr.insertColumnsAfter(pr.getMaxColumns(), PROB_HEADERS.length - pr.getMaxColumns());
    pr.getRange(1, 1, 1, PROB_HEADERS.length).setValues([PROB_HEADERS]); // adds the Rounding column to sheets set up earlier
    rules_(pr, [
      f_(pr, 'N2:N', '=AND($A2<>"",N($N2)>=IF(AND($B2="Unit 3",OR(INT(N($H2))=5,INT(N($H2))=6)),2,1))', C_.green),
      f_(pr, 'N2:N', '=AND($A2<>"",N($N2)>0,N($N2)<IF(AND($B2="Unit 3",OR(INT(N($H2))=5,INT(N($H2))=6)),2,1))', C_.yellow),
      f_(pr, 'N2:N', '=AND($A2<>"",N($N2)=0)', C_.red),
      f_(pr, 'S2:S', '=AND(ISNUMBER(SEARCH("match",$S2)),$S2<>"matches")', C_.orange),
      eq_(pr, 'S2:S', 'none', C_.orange),
      eq_(pr, 'S2:S', 'matches', C_.green),
      f_(pr, 'T2:T', '=$T2<>""', C_.orange)
    ]);
    look_(pr, PROB_HEADERS.length, [], { 3: 160, 9: 320, 10: 220, 11: 160, 17: 220, 18: 200, 19: 120, 20: 220 }, [9, 10, 17, 18, 20]);
    pr.setFrozenColumns(3);
    note_(pr, 14, 'Green: full points (1, or 2 for a Unit 3 proof). Yellow: part of the points (second try, new version, rounding error, or no work shown). Red: 0.');
    note_(pr, 19, 'Orange: work was missing or does not lead to the answer. Green: the student’s work leads to their answer.');
    note_(pr, 20, 'Orange: the answer was right but not rounded correctly, even after a reminder. To give the point back, change the number in the Points column. The totals update on their own.');
  }
}

function rules_(sh, list) { sh.setConditionalFormatRules(list); }
function paint_(b, c) { return b.setBackground(c[0]).setFontColor(c[1]); }
function f_(sh, a1, formula, c) { return paint_(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula), c).setRanges([sh.getRange(a1)]).build(); }
function txt_(sh, a1, t, c) { return paint_(SpreadsheetApp.newConditionalFormatRule().whenTextContains(t), c).setRanges([sh.getRange(a1)]).build(); }
function begins_(sh, a1, t, c) { return paint_(SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(t), c).setRanges([sh.getRange(a1)]).build(); }
function eq_(sh, a1, t, c) { return paint_(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t), c).setRanges([sh.getRange(a1)]).build(); }
function note_(sh, col, text) { sh.getRange(1, col).setNote(text); }

// Header colors, column widths, and wrapped text in the long columns.
function look_(sh, n, mine, widths, wrap) {
  const h = sh.getRange(1, 1, 1, n);
  h.setBackground('#15181d').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle').setWrap(true);
  mine.forEach(c => sh.getRange(1, c).setBackground('#1e40d8'));
  sh.setRowHeight(1, 42);
  Object.keys(widths).forEach(c => sh.setColumnWidth(+c, widths[c]));
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, 1, rows, n).setVerticalAlignment('top');
  wrap.forEach(c => sh.getRange(2, c, rows, 1).setWrap(true));
}


/* ===== Grading screen: Proficiency modules > Open grading screen =====
 * Opens inside this spreadsheet, so only people who can edit the sheet can see student work.
 */
const EXPL_MAX_ = { 'Unit 0': 0, 'Unit 1': 8, 'Unit 2': 10, 'Unit 3': 12, 'Unit 4': 12 };
const EXPL_MIN_ = { 'Unit 3': 5, 'Unit 4': 5 }; // explanation points needed to pass; every other unit needs 4
const PROB_MAX_ = { 'Unit 3': { 5: 2, 6: 2 } }; // problems worth more than 1 point: the Unit 3 proofs
function probMax_(unit, n) { return (PROB_MAX_[unit] || {})[Math.floor(Number(n))] || 1; }
const SECTION_NAMES_ = { 'Unit 0': { A: 'Numbers', B: 'Formulas and equations', C: 'Graphs and shapes' }, 'Unit 1': { A: 'Area', B: 'Volume', C: 'Surface area', D: 'Density' }, 'Unit 2': { A: 'Translations', B: 'Reflections', C: 'Rotations', D: 'Dilations', E: 'Sequences' }, 'Unit 3': { A: 'Congruent figures', B: 'Five theorems', C: 'Flowchart proofs', D: 'Similar triangles', E: 'Real world and proof', F: 'Constructions' }, 'Unit 4': { A: 'Pythagorean theorem', B: 'Two steps and real life', C: 'Distance', D: 'Sides and ratios', E: 'Solve with trig', F: 'Trig in real life' } };
function secName_(unit, s) { return ((SECTION_NAMES_[unit] || {})[s]) || str_(s); }

function openGrader() {
  const html = HtmlService.createHtmlOutput(GRADER_HTML_).setWidth(1180).setHeight(800);
  SpreadsheetApp.getUi().showModalDialog(html, 'Grade proficiency modules');
}

function rows_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
}
function str_(v) { return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'MMM d, h:mm a') : (v == null ? '' : String(v)); }

function graderList() {
  const pend = {};
  rows_('Explanations').forEach(r => { if (r[4] && r[17] === '') pend[r[4]] = (pend[r[4]] || 0) + 1; });
  const list = rows_('Students').filter(r => r[3]).map(r => {
    const status = str_(r[15]), decision = str_(r[16]), pending = pend[r[3]] || 0;
    return { attempt: str_(r[3]), name: str_(r[1]), unit: str_(r[0]), status, decision, pending,
      waiting: r[0] !== 'Unit 0' && status !== 'In progress' && status !== '' && (pending > 0 || !decision),
      last: r[5] instanceof Date ? r[5].getTime() : 0 };
  });
  list.sort((a, b) => (b.waiting - a.waiting) || (b.last - a.last));
  return list;
}

function studentSummary_(attempt) {
  const r = rows_('Students').find(x => String(x[3]) === String(attempt));
  if (!r) throw new Error('Student not found');
  const pct = typeof r[13] === 'number' ? Math.round(r[13] * 100) + '%' : str_(r[13]);
  return { attempt: str_(r[3]), unit: str_(r[0]), name: str_(r[1]), email: str_(r[2]), sections: str_(r[6]), minutes: str_(r[7]),
    byStd: str_(r[8]), probPts: str_(r[9]), explPts: str_(r[10]), explMax: EXPL_MAX_[r[0]] || '?', total: str_(r[11]), outOf: str_(r[12]),
    percent: pct, flags: str_(r[14]), status: str_(r[15]), decision: str_(r[16]), notes: str_(r[17]) };
}

function graderGet(attempt) {
  const ex = SpreadsheetApp.getActive().getSheetByName('Explanations');
  const formulas = ex && ex.getLastRow() > 1 ? ex.getRange(2, 12, ex.getLastRow() - 1, 1).getFormulas() : [];
  const expl = [];
  rows_('Explanations').forEach((r, i) => {
    if (String(r[4]) !== String(attempt)) return;
    const f = (formulas[i] || [''])[0], url = (f.match(/"(https:[^"]+)"/) || [])[1] || '', id = (url.match(/\/d\/([\w-]+)/) || url.match(/id=([\w-]+)/) || [])[1] || '';
    expl.push({ row: i + 2, n: str_(r[7]), section: secName_(r[1], r[5]), std: str_(r[6]), prompt: str_(r[8]), text: str_(r[9]), english: str_(r[10]),
      audioId: id, audioUrl: url, audioNote: id ? '' : str_(r[11]), audioSecs: str_(r[12]), typed: str_(r[13]), pasted: str_(r[14]), seconds: str_(r[15]),
      flags: str_(r[16]), score: r[17] === '' ? '' : Number(r[17]), note: str_(r[18]), key: str_(r[19]), verdict: str_(r[20]) });
  });
  const probs = rows_('Problems').filter(r => String(r[4]) === String(attempt)).map(r => ({
    section: secName_(r[1], r[5]), std: str_(r[6]), n: str_(r[7]), prompt: str_(r[8]), correct: str_(r[10]), try1: str_(r[11]), try2: str_(r[12]),
    points: Number(r[13]) || 0, max: probMax_(r[1], r[7]), work: str_(r[18]), calc: str_(r[16]), typed: str_(r[17]), figure: str_(r[9]), rounding: str_(r[19]) }));
  probs.sort((a, b) => Number(a.n) - Number(b.n));
  expl.sort((a, b) => Number(a.n) - Number(b.n));
  return { student: studentSummary_(attempt), expl, probs };
}

function graderScore(row, score, note, attempt) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ex = SpreadsheetApp.getActive().getSheetByName('Explanations');
    if (String(ex.getRange(row, 5).getValue()) !== String(attempt)) throw new Error('The sheet changed. Reopen this student and try again.');
    ex.getRange(row, 18, 1, 2).setValues([[Number(score), note || '']]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return studentSummary_(attempt);
}

function graderDecide(attempt, decision, notes) {
  const st = SpreadsheetApp.getActive().getSheetByName('Students');
  const ids = st.getRange(2, 4, Math.max(st.getLastRow() - 1, 1), 1).getValues();
  const i = ids.findIndex(x => String(x[0]) === String(attempt));
  if (i < 0) throw new Error('Student not found');
  st.getRange(i + 2, 17, 1, 2).setValues([[decision, notes || '']]);
  try { refreshOverview_(SpreadsheetApp.getActive()); } catch (e) {}
  return true;
}

function graderAudio(id) {
  const blob = DriveApp.getFileById(id).getBlob();
  return { mime: blob.getContentType() || 'audio/webm', b64: Utilities.base64Encode(blob.getBytes()) };
}

const GRADER_HTML_ = "<!DOCTYPE html>\n<html>\n<head>\n<base target=\"_blank\">\n<style>\n:root{--ink:#15181d;--muted:#566070;--edge:#d3d9e1;--panel:#f4f6f9;--brand:#1e40d8;--ok:#0b5e33;--okb:#d9f2e3;--bad:#8f1d1d;--badb:#fbe0e0;--warn:#5c4300;--warnb:#fff1b8;--or:#8a3d00;--orb:#ffe1c7}\n*{box-sizing:border-box;min-width:0}\nbody{margin:0;font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:var(--ink);background:#fff}\n#app{display:grid;grid-template-columns:250px minmax(0,1fr);height:100vh}\naside{border-right:1px solid var(--edge);display:flex;flex-direction:column;background:var(--panel)}\n.filt{display:flex;gap:6px;padding:10px}\n.filt button,.seg button,.btn{font:inherit;font-weight:700;border:1.5px solid var(--edge);background:#fff;color:var(--ink);border-radius:8px;min-height:36px;padding:0 12px;cursor:pointer}\n.filt button[aria-pressed=true],.seg button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:#fff}\n.btn.pri{background:var(--brand);border-color:var(--brand);color:#fff}\nbutton:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #c4380e;outline-offset:2px}\n#list{list-style:none;margin:0;padding:0 6px 10px;overflow-y:auto;flex:1}\n#list li button{display:block;width:100%;text-align:left;font:inherit;border:0;background:none;padding:8px 10px;border-radius:8px;cursor:pointer;color:var(--ink)}\n#list li button:hover{background:#e6eaf0}\n#list li button[aria-current=true]{background:#fff;box-shadow:inset 3px 0 0 var(--brand)}\n#list .nm{font-weight:700;display:block}\n#list .sub{font-size:13px;color:var(--muted)}\nmain{overflow-y:auto;padding:18px 24px 40px}\nh1{font-size:24px;margin:0;line-height:1.15}\nh2{font-size:17px;margin:26px 0 8px}\n.meta{color:var(--muted);font-size:14px;margin-top:2px}\n.top{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-start;justify-content:space-between}\n.chip{display:inline-block;padding:4px 12px;border-radius:999px;font-weight:700;font-size:14px}\n.g{background:var(--okb);color:var(--ok)}.r{background:var(--badb);color:var(--bad)}.y{background:var(--warnb);color:var(--warn)}.o{background:var(--orb);color:var(--or)}.n{background:var(--panel);color:var(--muted)}\n.nums{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:12px}\n.nums div{font-size:13px;color:var(--muted)}\n.nums b{display:block;font-size:20px;color:var(--ink)}\n.flags{margin-top:12px;padding:8px 12px;border-radius:8px}\n.scroll{overflow-x:auto}\ntable{border-collapse:collapse;width:100%;font-size:14px}\nth{text-align:left;font-size:12px;color:var(--muted);padding:6px 8px;border-bottom:2px solid var(--edge);white-space:nowrap}\ntd{padding:6px 8px;border-bottom:1px solid var(--edge);vertical-align:top}\ntd.pts{font-weight:700;text-align:center}\n.card{border:1.5px solid var(--edge);border-radius:12px;padding:14px 16px;margin-top:12px}\n.card.need{border-color:#e2b100;box-shadow:inset 4px 0 0 #e2b100}\n.card h3{font-size:15px;margin:0}\n.prompt{margin:6px 0 0;color:var(--muted);font-size:14px}\n.ans{margin-top:10px;padding:10px 12px;background:var(--panel);border-radius:8px;white-space:pre-wrap}\n.ans.en{background:#fff;border:1px dashed var(--edge)}\n.lbl{font-size:12px;font-weight:700;color:var(--muted);text-transform:none;margin-top:10px}\n.refp{margin-top:12px;border:1.5px solid var(--edge);border-left:5px solid var(--brand);border-radius:8px;padding:10px 12px}\n.refp .rq{margin:4px 0 0}\n.refp dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 12px;margin:8px 0 0;font-size:14px}\n.refp dt{color:var(--muted);font-weight:700}\n.refp dd{margin:0;overflow-wrap:anywhere}\n.row{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:12px}\n.seg{display:flex;gap:6px}\n.seg button{min-width:44px}\n.seg button.s0[aria-pressed=true]{background:var(--bad);border-color:var(--bad)}\n.seg button.s2[aria-pressed=true]{background:var(--ok);border-color:var(--ok)}\ninput[type=text],textarea{font:inherit;border:1.5px solid var(--edge);border-radius:8px;padding:6px 10px;min-height:36px;flex:1 1 220px}\ntextarea{width:100%;min-height:70px}\naudio{height:36px;max-width:100%}\ndetails{margin-top:10px;border:1px solid var(--edge);border-radius:10px;padding:8px 12px;background:var(--panel);font-size:14px}\nsummary{cursor:pointer;font-weight:700}\n.rub td{border:0;padding:4px 8px}\n.saved{font-size:13px;color:var(--ok)}\n.empty{color:var(--muted);margin-top:40px;text-align:center}\n.dec{margin-top:26px;padding:16px;border:2px solid var(--ink);border-radius:12px}\n</style>\n</head>\n<body>\n<div id=\"app\">\n <aside aria-label=\"Students\">\n  <div class=\"filt\" role=\"group\" aria-label=\"Show\"><button data-f=\"wait\" aria-pressed=\"true\">Waiting on me</button><button data-f=\"all\" aria-pressed=\"false\">All</button></div>\n  <ul id=\"list\"></ul>\n </aside>\n <main id=\"main\"><p class=\"empty\">Loading students…</p></main>\n</div>\n<script>\nvar LIST=[],F='wait',CUR=null,DATA=null;\nfunction $(s){return document.querySelector(s)}\nfunction el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}\nfunction cls(status){status=String(status||'');if(/check flags/.test(status))return 'y';if(/^Meets/.test(status))return 'g';if(/^Below/.test(status))return 'r';if(/^Score/.test(status))return 'y';return 'n'}\nfunction fail(e){var m=$('#main');m.innerHTML='';m.appendChild(el('p','empty','Something went wrong: '+(e&&e.message||e)))}\nfunction run(fn,args,ok){var r=google.script.run.withSuccessHandler(ok).withFailureHandler(fail);r[fn].apply(r,args||[])}\nfunction loadList(sel){run('graderList',[],function(l){LIST=l;drawList();var t=sel||(LIST.filter(function(s){return s.waiting})[0]||{}).attempt;if(t)openStudent(t);else if(!CUR){var m=$('#main');m.innerHTML='';m.appendChild(el('p','empty',LIST.length?'Nobody is waiting on you. Choose \"All\" to see everyone.':'No submissions yet.'))}})}\nfunction drawList(){var ul=$('#list');ul.innerHTML='';LIST.filter(function(s){return F==='all'||s.waiting}).forEach(function(s){var li=el('li'),b=el('button');b.appendChild(el('span','nm',s.name||'(no name)'));b.appendChild(el('span','sub',s.unit+' · '+(s.pending?s.pending+' to score':(s.decision||s.status))));if(s.attempt===CUR)b.setAttribute('aria-current','true');b.onclick=function(){openStudent(s.attempt)};li.appendChild(b);ul.appendChild(li)});if(!ul.children.length)ul.appendChild(el('li','sub','Nobody here.'))}\ndocument.querySelectorAll('.filt button').forEach(function(b){b.onclick=function(){F=b.dataset.f;document.querySelectorAll('.filt button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});drawList()}});\nfunction openStudent(a){CUR=a;drawList();var m=$('#main');m.innerHTML='';m.appendChild(el('p','empty','Loading…'));run('graderGet',[a],function(d){DATA=d;draw()})}\nfunction nums(s){var n=el('div','nums');[['Problems',s.probPts],['Explanations',s.explPts+' of '+s.explMax],['Total',s.total+' of '+s.outOf],['Percent',s.percent],['Minutes',s.minutes]].forEach(function(p){var d=el('div',null,p[0]);d.appendChild(el('b',null,String(p[1])));n.appendChild(d)});return n}\nfunction draw(){var d=DATA,s=d.student,m=$('#main');m.innerHTML='';\n var top=el('div','top'),l=el('div');l.appendChild(el('h1',null,s.name));l.appendChild(el('div','meta',s.unit+' · '+s.email+' · attempt '+s.attempt+' · '+s.sections));top.appendChild(l);top.appendChild(el('span','chip '+cls(s.status),s.status));m.appendChild(top);\n m.appendChild(nums(s));if(s.byStd)m.appendChild(el('div','meta','By standard: '+s.byStd));\n if(s.flags){var f=el('div','flags o');f.appendChild(el('b',null,'Flags: '));f.appendChild(document.createTextNode(s.flags));m.appendChild(f)}\n // explanations first: they need scores\n m.appendChild(el('h2',null,'Explanations ('+d.expl.filter(function(x){return x.score===''}).length+' to score)'));\n var rub=el('details');rub.appendChild(el('summary',null,'Rubric reminder'));var t=el('table','rub');[['2','Says what they did, uses the numbers from their own problem, and says why it works. For a classmate check: right yes/no and a correct reason.'],['1','Partly there: the right idea with no numbers or reasons, or a small error in the math.'],['0','Blank, off topic, or the reasoning is wrong.']].forEach(function(r){var tr=el('tr');tr.appendChild(el('td',null,r[0]));tr.appendChild(el('td',null,r[1]));t.appendChild(tr)});rub.appendChild(t);rub.appendChild(el('div','meta','The teacher guide has sample 0, 1 and 2 answers for each prompt.'));m.appendChild(rub);\n d.expl.forEach(function(x){m.appendChild(explCard(x))});\n if(!d.expl.length)m.appendChild(el('p','meta','No explanations sent yet.'));\n m.appendChild(el('h2',null,'Problems'));var wrap=el('div','scroll'),tb=el('table'),h=el('tr');['#','Section','Std','Correct answer','Try 1','Try 2','Points','Work','Calculator / typed work'].forEach(function(c){h.appendChild(el('th',null,c))});tb.appendChild(h);\n d.probs.forEach(function(p){var tr=el('tr');tr.title=p.prompt;[p.n,p.section,p.std,p.correct,p.try1,p.try2].forEach(function(v){tr.appendChild(el('td',null,String(v)))});var pt=el('td','pts '+(p.points>=p.max?'g':p.points>0?'y':'r'),p.points===0.5?'½':String(p.points));tr.appendChild(pt);var wc=el('td',(p.work==='matches'?'g':(p.work==='none'||/match/.test(p.work))?'o':''),p.work);if(p.rounding){wc.className='o';wc.textContent=(p.work?p.work+'. ':'')+p.rounding}tr.appendChild(wc);tr.appendChild(el('td',null,[p.calc,p.typed].filter(String).join(' | ')));tb.appendChild(tr)});\n wrap.appendChild(tb);m.appendChild(wrap);if(!d.probs.length)m.appendChild(el('p','meta','No problems sent yet.'));\n m.appendChild(decision(s));m.scrollTop=0}\nfunction explCard(x){var c=el('div','card'+(x.score===''?' need':''));c.appendChild(el('h3',null,'Explanation '+x.n+' · '+x.section+' · '+x.std));c.appendChild(el('p','prompt',x.prompt));\n if(x.key){c.appendChild(el('div','lbl','Answer key'));c.appendChild(el('div',null,x.key));c.appendChild(el('div','lbl','Student said'));c.appendChild(el('span','chip '+(/✓/.test(x.verdict)?'g':/✗/.test(x.verdict)?'r':'n'),x.verdict||'—'))}\n if(!x.key){var mm=/problem (\\d+)/i.exec(x.prompt||'');if(mm)c.appendChild(refProb(mm[1]))}\n c.appendChild(el('div','lbl','Typed answer'));c.appendChild(el('div','ans',x.text||'(nothing typed)'));\n if(x.english&&x.text&&x.english.trim()!==x.text.trim()){c.appendChild(el('div','lbl','English (automatic)'));c.appendChild(el('div','ans en',x.english))}\n if(x.audioId){var ar=el('div','row'),b=el('button','btn','Load recording'+(x.audioSecs?' ('+x.audioSecs+' s)':''));b.onclick=function(){b.disabled=true;b.textContent='Loading…';run('graderAudio',[x.audioId],function(a){var au=document.createElement('audio');au.controls=true;au.src='data:'+a.mime+';base64,'+a.b64;ar.replaceChild(au,b);au.play().catch(function(){})})};ar.appendChild(b);var lk=el('a',null,'Open in Drive');lk.href=x.audioUrl;ar.appendChild(lk);c.appendChild(ar)}else if(x.audioNote)c.appendChild(el('div','meta',x.audioNote));\n var info=[x.typed+' typed',x.pasted+' pasted',x.seconds+' s on page'].join(' · ');c.appendChild(el('div','meta',info));\n if(x.flags||Number(x.pasted)>0){c.appendChild(el('div','flags o',(x.flags||'')+(Number(x.pasted)>0?(x.flags?'; ':'')+'pasted text':'')))}\n var r=el('div','row'),seg=el('div','seg');seg.setAttribute('role','group');seg.setAttribute('aria-label','Score for explanation '+x.n);var st=el('span','saved');\n [0,1,2].forEach(function(v){var b=el('button','s'+v,String(v));b.setAttribute('aria-pressed',String(x.score===v));b.onclick=function(){save(x,v,note.value,st,seg,c)};seg.appendChild(b)});\n var note=el('input');note.type='text';note.placeholder='Note (optional)';note.value=x.note||'';note.setAttribute('aria-label','Note for explanation '+x.n);note.onchange=function(){if(x.score!=='')save(x,x.score,note.value,st,seg,c)};\n r.appendChild(el('b',null,'Score'));r.appendChild(seg);r.appendChild(note);r.appendChild(st);c.appendChild(r);return c}\nfunction refProb(n){var b=el('div','refp');b.appendChild(el('div','lbl','Their problem '+n+' (what this explanation is about)'));b.firstChild.style.marginTop='0';\n var p=(DATA.probs||[]).filter(function(q){return String(q.n)===String(n)})[0];\n if(!p){b.appendChild(el('div','meta','Problem '+n+' has not been sent yet.'));return b}\n b.appendChild(el('p','rq',p.prompt));var dl=el('dl');\n function row(k,v,cl){if(v===''||v==null)return;dl.appendChild(el('dt',null,k));dl.appendChild(el('dd',cl||null,String(v)))}\n row('Figure',p.figure);row('Correct answer',p.correct);row('Try 1',p.try1||'(blank)');if(p.try2)row('Try 2',p.try2);row('Rounding',p.rounding);\n var pt=el('dd');pt.appendChild(el('span','chip '+(p.points>=p.max?'g':p.points>0?'y':'r'),(p.points===0.5?'½':String(p.points))+' of '+p.max));dl.appendChild(el('dt',null,'Points'));dl.appendChild(pt);\n b.appendChild(dl);return b}\nfunction save(x,v,note,st,seg,c){st.textContent='Saving…';run('graderScore',[x.row,v,note,DATA.student.attempt],function(s){x.score=v;x.note=note;seg.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(+b.textContent===v))});c.classList.remove('need');st.textContent='Saved';DATA.student=s;refreshTop()})}\nfunction refreshTop(){var s=DATA.student,m=$('#main'),chip=m.querySelector('.top .chip');chip.className='chip '+cls(s.status);chip.textContent=s.status;m.replaceChild(nums(s),m.querySelector('.nums'));var h=m.querySelector('h2');h.textContent='Explanations ('+DATA.expl.filter(function(x){return x.score===''}).length+' to score)';var it=LIST.filter(function(l){return l.attempt===s.attempt})[0];if(it){it.status=s.status;it.pending=DATA.expl.filter(function(x){return x.score===''}).length;drawList()}}\nfunction decision(s){var d=el('div','dec');d.appendChild(el('h2',null,'Your decision'));d.firstChild.style.marginTop='0';\n var seg=el('div','seg');seg.setAttribute('role','group');seg.setAttribute('aria-label','Decision');var cur=s.decision;['Meets','Does not meet','Follow up'].forEach(function(v){var b=el('button',null,v);b.setAttribute('aria-pressed',String(cur===v));b.onclick=function(){cur=v;seg.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})};seg.appendChild(b)});d.appendChild(seg);\n var n=el('textarea');n.placeholder='Notes for this student (optional)';n.value=s.notes||'';n.setAttribute('aria-label','Notes');n.style.marginTop='10px';d.appendChild(n);\n var r=el('div','row'),st=el('span','saved');var b1=el('button','btn pri','Save and go to next');var b2=el('button','btn','Save');\n function go(next){if(!cur){st.style.color='#8f1d1d';st.textContent='Choose a decision first.';return}st.style.color='';st.textContent='Saving…';run('graderDecide',[s.attempt,cur,n.value],function(){st.textContent='Saved';s.decision=cur;var it=LIST.filter(function(l){return l.attempt===s.attempt})[0];if(it){it.decision=cur;it.waiting=DATA.expl.some(function(x){return x.score===''})}drawList();if(next){var w=LIST.filter(function(l){return l.waiting&&l.attempt!==s.attempt})[0];if(w)openStudent(w.attempt);else{var m=$('#main');m.innerHTML='';m.appendChild(el('p','empty','All caught up. Nobody else is waiting on you.'))}}})}\n b1.onclick=function(){go(true)};b2.onclick=function(){go(false)};r.appendChild(b1);r.appendChild(b2);r.appendChild(st);d.appendChild(r);\n d.appendChild(el('div','meta','Saved to the \"Your decision\" and \"Notes\" columns on the Students tab. Enter the grade in Canvas yourself.'));return d}\nloadList();\n</script>\n</body>\n</html>\n";


/* ===== Unit 0: unlock codes ===== */
function secret_() {
  const pr = PropertiesService.getScriptProperties();
  let k = pr.getProperty('UNLOCK_SECRET');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('UNLOCK_SECRET', k); }
  return k;
}
function unlockCode_(email) {
  const sig = Utilities.computeHmacSha256Signature(String(email).trim().toLowerCase(), secret_());
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += A[((sig[i] % 256) + 256) % A.length];
  return c.slice(0, 3) + '-' + c.slice(3);
}
function unit0Done_(sh, email) {
  const last = sh.getLastRow();
  if (last < 2) return false;
  const e = String(email).trim().toLowerCase();
  return sh.getRange(2, 1, last - 1, 17).getValues().some(r => r[0] === 'Unit 0' && String(r[2]).trim().toLowerCase() === e && (r[15] === 'Complete' || /unlock/i.test(String(r[16]))));
}
function unlockStudent() {
  const ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActive(), st = ss.getSheetByName('Students');
  const a = ui.prompt('Unlock a student', 'Student\'s school email:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK || !a.getResponseText().trim()) return;
  const email = a.getResponseText().trim().toLowerCase(), code = unlockCode_(email);
  const last = st.getLastRow(), rows = last > 1 ? st.getRange(2, 1, last - 1, 3).getValues() : [];
  let r = 0;
  rows.forEach((x, i) => { if (x[0] === 'Unit 0' && String(x[2]).trim().toLowerCase() === email) r = i + 2; });
  if (r) st.getRange(r, 17).setValue('Unlocked');
  const send = ui.alert('Unlock a student', `Unlock code for ${email}: ${code}\n\nEmail this code to the student now?`, ui.ButtonSet.YES_NO);
  if (send === ui.Button.YES) MailApp.sendEmail(email, 'Your geometry unlock code', `Your teacher unlocked the geometry unit modules for you.\n\nYour unlock code is: ${code}\n\nOn the modules page, enter your school email and this code to unlock the units on any device.\n`);
  refreshOverview_(ss);
}
function lookUpCode() {
  const ui = SpreadsheetApp.getUi();
  const a = ui.prompt('Look up an unlock code', 'Student\'s school email:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK || !a.getResponseText().trim()) return;
  const email = a.getResponseText().trim().toLowerCase();
  const done = unit0Done_(SpreadsheetApp.getActive().getSheetByName('Students'), email);
  ui.alert(`Unlock code for ${email}: ${unlockCode_(email)}` + (done ? '' : '\n\nNote: this student hasn\'t finished Unit 0 yet.'));
}

/* ===== Overview: one row per student, one column per unit ===== */
const OV_UNITS_ = ['Unit 0', 'Unit 1', 'Unit 2', 'Unit 3', 'Unit 4'];
function refreshOverview() { refreshOverview_(SpreadsheetApp.getActive()); }
function refreshOverview_(ss) {
  const st = ss.getSheetByName('Students');
  if (!st) return;
  const sh = ss.getSheetByName('Overview') || ss.insertSheet('Overview', 0);
  const rank = { 'Meets': 5, 'Follow up': 4, 'Waiting on you': 3, 'Does not meet': 2, 'In progress': 1, 'Complete': 5, 'Unlocked': 5, 'Talk with teacher': 3 };
  const by = {};
  const last = st.getLastRow();
  const rows = last > 1 ? st.getRange(2, 1, last - 1, 18).getValues() : [];
  rows.forEach(r => {
    const email = String(r[2]).trim().toLowerCase();
    if (!email) return;
    const o = by[email] || (by[email] = { name: String(r[1]), email, u: {}, last: 0 });
    if (r[5] instanceof Date && r[5].getTime() > o.last) { o.last = r[5].getTime(); o.name = String(r[1]); }
    const status = String(r[15]), dec = String(r[16]).trim();
    let v;
    if (r[0] === 'Unit 0') v = /unlock/i.test(dec) ? 'Unlocked' : status === 'Complete' ? 'Complete' : status === 'Talk with teacher' ? 'Talk with teacher' : 'In progress';
    else if (/^meets/i.test(dec)) v = 'Meets';
    else if (/^does not|^doesn|^not/i.test(dec)) v = 'Does not meet';
    else if (/follow/i.test(dec)) v = 'Follow up';
    else v = status === 'In progress' || !status ? 'In progress' : 'Waiting on you';
    if (!o.u[r[0]] || rank[v] > rank[o.u[r[0]]]) o.u[r[0]] = v;
  });
  const head = ['Student', 'Email'].concat(OV_UNITS_, ['Units met', 'Last activity']);
  const out = Object.values(by).sort((a, b) => a.name.localeCompare(b.name)).map(o => [o.name, o.email].concat(
    OV_UNITS_.map(u => o.u[u] || ''), [OV_UNITS_.slice(1).filter(u => o.u[u] === 'Meets').length + ' of 4', o.last ? new Date(o.last) : '']));
  sh.clear();
  sh.getRange(1, 1, 1, head.length).setValues([head]);
  if (out.length) sh.getRange(2, 1, out.length, head.length).setValues(out);
  sh.setFrozenRows(1); sh.setFrozenColumns(1);
  const h = sh.getRange(1, 1, 1, head.length);
  h.setBackground('#15181d').setFontColor('#ffffff').setFontWeight('bold');
  sh.setColumnWidth(1, 180); sh.setColumnWidth(2, 220);
  for (let c = 3; c <= 7; c++) sh.setColumnWidth(c, 120);
  sh.setColumnWidth(8, 90); sh.setColumnWidth(9, 140);
  if (out.length) sh.getRange(2, 9, out.length, 1).setNumberFormat('mmm d, h:mm am/pm');
  sh.setConditionalFormatRules([
    eq_(sh, 'C2:G', 'Meets', C_.green), eq_(sh, 'C2:G', 'Complete', C_.green), eq_(sh, 'C2:G', 'Unlocked', C_.green), eq_(sh, 'C2:G', 'Talk with teacher', C_.yellow),
    eq_(sh, 'C2:G', 'Does not meet', C_.red), eq_(sh, 'C2:G', 'Waiting on you', C_.yellow),
    eq_(sh, 'C2:G', 'Follow up', C_.yellow), eq_(sh, 'C2:G', 'In progress', C_.gray)
  ]);
  sh.getRange(1, 3).setNote('Unit 0 is Complete, Unlocked (by you), Talk with teacher, or In progress. Units 1 to 4 show your decision, "Waiting on you" when a finished module needs scoring or a decision, or "In progress". With more than one attempt, the best result shows.');
}


/* ===== Daily alerts: 8 a.m. email to you, and Gmail drafts for students who stalled =====
 * Turn on once: Proficiency modules menu > Turn on daily alerts (or run turnOnDailyAlerts).
 * Edit the student email and no-school dates on the "Messages" tab. Nothing is ever sent to
 * students automatically: each stalled student gets a draft in your Gmail for you to review and send.
 */
const ALERT_HOUR = 8;            // the daily email arrives between 8 and 9 a.m. (script time zone)
const STALL_SCHOOL_DAYS = 3;     // school days with no progress (weekends and no-school dates skipped)
const MAX_DRAFTS_PER_ATTEMPT = 2; // most drafts made for one student's attempt at one module
const DUE_SOON_HOURS = 36;       // waiting-on-you items older than this are marked "due soon"
const MODULE_BASE = 'https://pwagstaff.github.io/geometry-modules/';
const ALERT_LOG = 'Alerts log';
const MSG_DEFAULTS_ = [
  ['Stalled email subject', 'Checking in on your {unit} module'],
  ['Stalled email body', 'Hi {first name},\n\nI noticed you started the {unit} module and got through {done sections}, then stopped. Nice work on what you have done so far! Your progress is saved on the device you used, so you can pick up right where you left off: {link}\n\nIf something got confusing or you are stuck, reply to this email or come to a live session and we will work through it together.\n\nMr. Wagstaff'],
  ['No-school dates', '']
];

function turnOnDailyAlerts() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'dailyCheck').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyCheck').timeBased().atHour(ALERT_HOUR).everyDays(1).create();
  messagesSheet_(SpreadsheetApp.getActive());
  logSheet_(SpreadsheetApp.getActive());
  try { SpreadsheetApp.getUi().alert('Daily alerts are on. On school days between 8 and 9 a.m. you get one email listing work waiting on you and students who stalled, with a Gmail draft ready for each stalled student.'); } catch (e) {}
}

function runDailyCheckNow() {
  const r = dailyCheck_(true);
  try { SpreadsheetApp.getUi().alert(r.sent ? `Done. Emailed you: ${r.waiting} waiting on you, ${r.stalled} stalled (${r.drafts} new Gmail drafts).` : 'Done. Nothing is waiting on you and nobody has stalled, so no email was sent.'); } catch (e) {}
}

function dailyCheck() { dailyCheck_(false); }

function dailyCheck_(force) {
  const ss = SpreadsheetApp.getActive(), tz = Session.getScriptTimeZone(), now = new Date();
  const msg = readMessages_(ss), off = noSchool_(msg['No-school dates'], tz);
  if (!force && !isSchoolDay_(now, off, tz)) return { sent: false, waiting: 0, stalled: 0, drafts: 0 };
  const rows = rows_('Students');
  const pend = {};
  rows_('Explanations').forEach(r => { if (r[4] && r[17] === '') pend[r[4]] = (pend[r[4]] || 0) + 1; });

  // Keep each student's latest attempt per unit; note units they already finished or passed.
  const latest = {}, done = {};
  rows.forEach(r => {
    const email = String(r[2]).trim().toLowerCase(), unit = String(r[0]);
    if (!email || !r[3]) return;
    const k = email + '|' + unit, t = r[5] instanceof Date ? r[5].getTime() : 0;
    if (/^All/.test(String(r[6])) || /^(Meets|Complete|Unlocked)/i.test(String(r[16])) || String(r[15]) === 'Complete') done[k] = true;
    if (!latest[k] || t > latest[k].t) latest[k] = { r, t };
  });

  // 1) Work waiting on you
  const waiting = [];
  rows.forEach(r => {
    if (!r[3]) return;
    const unit = String(r[0]), status = String(r[15]), dec = String(r[16]).trim(), p = pend[r[3]] || 0;
    const finished = unit === 'Unit 0' ? status === 'Talk with teacher' && !/unlock/i.test(dec) : /^All/.test(String(r[6])) && (p > 0 || !dec);
    if (!finished) return;
    const hrs = r[5] instanceof Date ? Math.floor((now - r[5]) / 3600000) : 0;
    waiting.push({ name: String(r[1]), unit, hrs, what: unit === 'Unit 0' ? 'needs to talk with you before getting a code' : p > 0 ? `${p} explanation${p === 1 ? '' : 's'} to score` : 'needs your decision' });
  });
  waiting.sort((a, b) => b.hrs - a.hrs);

  // 2) Stalled students, each with a Gmail draft (at most one per stall, MAX_DRAFTS_PER_ATTEMPT per attempt)
  const log = logSheet_(ss), logRows = log.getLastRow() > 1 ? log.getRange(2, 1, log.getLastRow() - 1, 6).getValues() : [];
  const stalled = [];
  let drafts = 0;
  Object.keys(latest).forEach(k => {
    if (done[k]) return;
    const r = latest[k].r, last = r[5];
    if (!(last instanceof Date) || String(r[16]).trim()) return;
    const days = schoolDaysBetween_(last, now, off, tz);
    if (days < STALL_SCHOOL_DAYS) return;
    const attempt = String(r[3]), lastKey = Utilities.formatDate(last, tz, "yyyy-MM-dd'T'HH:mm");
    const mine = logRows.filter(x => String(x[0]) === attempt);
    const already = mine.some(x => String(x[3]) === lastKey);
    const s = { name: String(r[1]), email: String(r[2]).trim(), unit: String(r[0]), done: sectionsDone_(r[6]), days, lastTxt: Utilities.formatDate(last, tz, 'EEE MMM d'), note: '' };
    if (already) s.note = 'draft made earlier';
    else if (mine.length >= MAX_DRAFTS_PER_ATTEMPT) s.note = `already reached out ${mine.length} times`;
    else {
      try {
        const fill = t => String(t || '').replace(/\{first name\}/gi, s.name.split(/\s+/)[0] || 'there').replace(/\{name\}/gi, s.name).replace(/\{unit\}/gi, s.unit)
          .replace(/\{done sections\}/gi, s.done).replace(/\{link\}/gi, moduleLink_(s.unit));
        GmailApp.createDraft(s.email, fill(msg['Stalled email subject']), fill(msg['Stalled email body']));
        log.appendRow([attempt, s.email, s.unit, lastKey, now, mine.length + 1]);
        s.note = 'draft ready in Gmail'; drafts++;
      } catch (err) { s.note = 'could not make a draft: ' + err; }
    }
    stalled.push(s);
  });
  stalled.sort((a, b) => b.days - a.days);

  if (!waiting.length && !stalled.length) return { sent: false, waiting: 0, stalled: 0, drafts: 0 };
  const lines = [];
  if (waiting.length) {
    lines.push(`WAITING ON YOU (${waiting.length})`);
    waiting.forEach(w => lines.push(`- ${w.hrs >= 48 ? 'OVERDUE ' : w.hrs >= DUE_SOON_HOURS ? 'DUE SOON ' : ''}${w.name}, ${w.unit}: ${w.what} (waiting ${w.hrs < 24 ? w.hrs + ' hours' : Math.floor(w.hrs / 24) + (Math.floor(w.hrs / 24) === 1 ? ' day ' : ' days ') + (w.hrs % 24) + ' hours'})`));
    lines.push('', 'Open the grading screen: ' + ss.getUrl(), '');
  }
  if (stalled.length) {
    lines.push(`STALLED: NO PROGRESS IN ${STALL_SCHOOL_DAYS}+ SCHOOL DAYS (${stalled.length})`);
    stalled.forEach(s => lines.push(`- ${s.name}, ${s.unit}: got through ${s.done}; last active ${s.lastTxt} (${s.days} school days). ${s.note}.`));
    if (drafts) lines.push('', `${drafts} new draft${drafts === 1 ? ' is' : 's are'} in your Gmail Drafts folder. Review and send them when you are ready.`);
    lines.push('', 'Students who stall before finishing their first section do not appear here yet.');
  }
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `Modules: ${waiting.length} waiting on you, ${stalled.length} stalled`, lines.join('\n'));
  return { sent: true, waiting: waiting.length, stalled: stalled.length, drafts };
}

function sectionsDone_(v) {
  const parts = String(v || '').replace(/^All sections \(|\)$/g, '').split(', ').filter(x => x && x !== 'undefined');
  if (!parts.length) return 'the first part';
  return parts.length === 1 ? parts[0] : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
}

function moduleLink_(unit) {
  const n = (String(unit).match(/\d+/) || [''])[0];
  return n !== '' ? `${MODULE_BASE}unit${n}-module.html` : MODULE_BASE;
}

function isSchoolDay_(d, off, tz) {
  const dow = Number(Utilities.formatDate(d, tz, 'u')); // 1 = Monday ... 7 = Sunday
  return dow <= 5 && !off[Utilities.formatDate(d, tz, 'yyyy-MM-dd')];
}

// Whole school days strictly between the last activity and today.
function schoolDaysBetween_(last, now, off, tz) {
  const day = d => Utilities.formatDate(d, tz, 'yyyy-MM-dd');
  const end = day(now);
  let d = new Date(last.getTime()), n = 0;
  for (let i = 0; i < 120; i++) {
    d = new Date(d.getTime() + 86400000);
    if (day(d) >= end) break;
    if (isSchoolDay_(d, off, tz)) n++;
  }
  return n;
}

// "2026-12-21 to 2027-01-01, 2027-01-18" -> set of dates
function noSchool_(txt, tz) {
  const out = {};
  String(txt || '').split(/[,\n;]+/).map(s => s.trim()).filter(String).forEach(part => {
    const m = part.match(/(\d{4}-\d{2}-\d{2})(?:\s*(?:to|-|–)\s*(\d{4}-\d{2}-\d{2}))?/);
    if (!m) return;
    let d = new Date(m[1] + 'T12:00:00'), end = new Date((m[2] || m[1]) + 'T12:00:00');
    for (let i = 0; i < 60 && d <= end; i++) { out[Utilities.formatDate(d, tz, 'yyyy-MM-dd')] = true; d = new Date(d.getTime() + 86400000); }
  });
  return out;
}

function messagesSheet_(ss) {
  let sh = ss.getSheetByName('Messages');
  if (!sh) {
    sh = ss.insertSheet('Messages');
    sh.getRange(1, 1, 1, 2).setValues([['Setting', 'Value']]).setFontWeight('bold');
    sh.getRange(2, 1, MSG_DEFAULTS_.length, 2).setValues(MSG_DEFAULTS_);
    sh.setColumnWidth(1, 200); sh.setColumnWidth(2, 640);
    sh.getRange(2, 2, MSG_DEFAULTS_.length, 1).setWrap(true).setVerticalAlignment('top');
    sh.getRange(1, 3).setValue('Placeholders: {first name} {name} {unit} {done sections} {link}. No-school dates: like 2026-12-21 to 2027-01-01, 2027-01-18');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readMessages_(ss) {
  const sh = messagesSheet_(ss), out = {};
  MSG_DEFAULTS_.forEach(r => out[r[0]] = r[1]);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => { if (r[0]) out[String(r[0]).trim()] = r[1] instanceof Date ? Utilities.formatDate(r[1], Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(r[1]); });
  return out;
}

function logSheet_(ss) {
  let sh = ss.getSheetByName(ALERT_LOG);
  if (!sh) {
    sh = ss.insertSheet(ALERT_LOG);
    sh.getRange(1, 1, 1, 6).setValues([['Attempt', 'Email', 'Unit', 'Last activity when drafted', 'Draft made', 'Draft #']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
