/**
 * 畫圈颳颱風：成績表後端（Google Apps Script）
 *
 * 1. 成績存在這份 Google Sheet 的「scores」工作表，一人一天一列，只留當天最高分。
 * 2. 好友對戰的房間狀態放在 CacheService（不寫進表單），10 分鐘沒動靜自動消失。
 *
 * 部署方式見 README.md。
 */

const SHEET = 'scores';
const HEAD = ['date', 'player_id', 'name', 'score', 'wave', 'max_fling', 'best_streak', 'cards', 'updated_at'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(s, n) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
}
function int_(x, max) {
  x = Math.floor(Number(x) || 0);
  return Math.max(0, Math.min(max, x));
}

/* ---------- GET: 讀排行榜 ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.a === 'board') return out_(board_(p.kind, int_(p.d, 99999999), clean_(p.me, 40)));
    return out_({ ok: true, hint: 'use ?a=board&kind=day&d=YYYYMMDD' });
  } catch (err) {
    return out_({ error: String(err) });
  }
}

/* ---------- POST: 寫成績 / 對戰房間 ---------- */
function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ error: 'bad json' }); }
  try {
    if (b.a === 'submit') return out_(submit_(b));
    if (b.a === 'room') return out_(room_(b));
    return out_({ error: 'unknown action' });
  } catch (err) {
    return out_({ error: String(err) });
  }
}

function submit_(b) {
  const id = clean_(b.id, 40), name = clean_(b.name, 16) || '匿名';
  const d = int_(b.d, 99999999), s = int_(b.s, 10000000);
  if (!id || !d) return { error: 'missing id or date' };
  const cards = Array.isArray(b.c) ? b.c.slice(0, 12).map(c => clean_(c, 12)).join(',') : '';
  const rec = [d, id, name, s, int_(b.w, 999), int_(b.f, 99), int_(b.k, 999), cards, new Date()];

  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const sh = sheet_(), vals = sh.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < vals.length; i++) {
      if (Number(vals[i][0]) === d && String(vals[i][1]) === id) { row = i + 1; break; }
    }
    if (row < 0) sh.appendRow(rec);
    else if (s > Number(vals[row - 1][3])) sh.getRange(row, 1, 1, HEAD.length).setValues([rec]);
    else sh.getRange(row, 3).setValue(name);
  } finally {
    lock.releaseLock();
  }
  const bd = board_('day', d, id);
  const i = bd.rows.findIndex(r => r.me);
  return { ok: true, rank: i + 1, total: bd.total };
}

function board_(kind, d, me) {
  const vals = sheet_().getDataRange().getValues().slice(1);
  let rows;
  if (kind === 'all') {
    const m = {};
    for (const v of vals) {
      const id = String(v[1]), s = Number(v[3]) || 0;
      if (!m[id] || s > m[id].s) m[id] = { id, name: v[2], s, w: v[4], c: String(v[7] || '') };
    }
    rows = Object.keys(m).map(k => m[k]);
  } else {
    rows = vals.filter(v => Number(v[0]) === d)
      .map(v => ({ id: String(v[1]), name: v[2], s: Number(v[3]) || 0, w: v[4], c: String(v[7] || '') }));
  }
  rows.sort((a, b) => b.s - a.s);
  const total = rows.length;
  // 不把別人的 player_id 傳出去，只標出「是不是你」
  return {
    total,
    rows: rows.slice(0, 50).map(r => ({ name: clean_(r.name, 16), s: r.s, w: r.w, c: r.c, me: !!me && r.id === me }))
  };
}

/* ---------- 好友對戰房間（每位玩家每秒呼叫一次） ---------- */
function room_(b) {
  const code = clean_(b.code, 8);
  if (!/^\d{4}$/.test(code)) return { error: 'bad code' };
  const id = clean_(b.id, 40);
  const cache = CacheService.getScriptCache(), key = 'room_' + code;
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  let r;
  try {
    r = JSON.parse(cache.get(key) || '{}');
    const now = Date.now();
    if (id) {
      if (b.leave) delete r[id];
      else r[id] = {
        n: clean_(b.name, 16) || '匿名',
        st: ['lobby', 'play', 'done'].indexOf(b.st) >= 0 ? b.st : 'lobby',
        sc: int_(b.sc, 10000000), w: int_(b.w, 999), go: int_(b.go, 9e15), t: now
      };
    }
    for (const k in r) if (now - r[k].t > 15000) delete r[k];
    cache.put(key, JSON.stringify(r), 600);
  } finally {
    lock.releaseLock();
  }
  return {
    now: Date.now(),
    players: Object.keys(r).map(k => ({ me: k === id, n: r[k].n, st: r[k].st, sc: r[k].sc, w: r[k].w, go: r[k].go }))
  };
}
