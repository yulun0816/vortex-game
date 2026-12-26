/** @OnlyCurrentDoc */

/**
 * 風燈島 WINDORA（原名畫圈颳颱風）：成績表後端（Google Apps Script）
 *
 * 1. 成績存在這份 Google Sheet 的「scores」工作表，一人一天一列，只留當天最高分。
 * 2. 好友對戰的房間狀態放在 CacheService（不寫進表單），10 分鐘沒動靜自動消失。
 * 3.「games」工作表記錄每一局的數據（波數、失控次數、技能等），用來調整平衡。
 * 4.「feedback」工作表收玩家的意見回饋。
 * 5.「saves」工作表是雲端存檔，一個存檔代碼一列；在「指令」欄選「重置」可以清掉玩家的進度。
 * 6.「runs」工作表：5.0.1 起每局一筆遊玩摘要，沒有暱稱和玩家編號，玩家可以在設定關掉。
 * 7.「flags」工作表：分數高得不尋常的成績，只做記號給你看，不會擋下來。
 * 8.「world_」開頭的四張：5.3.0 起的每週世界王。world_runs 是帳本，血量和貢獻都從它加總，不要改也不要刪；
 *    world_weeks、world_totals 是方便你看的，弄壞了會自己重算；world_claims 是領獎紀錄。
 *    想調這週的血量，改 world_weeks 的 max_hp 那一格就好。
 *
 * 9. 合力打王（6.0）的房間也放在 CacheService，不寫進表單，10 分鐘沒動靜自動消失。
 *
 * 安全設計：
 * - @OnlyCurrentDoc：這支程式只能碰「這一份」試算表，碰不到你雲端硬碟裡的其他檔案。
 * - 寫進表格的文字若以 = + - @ 開頭，會在前面加 ' 當純文字，避免被當成公式執行。
 * - 同一位玩家 5 秒內只能上傳一次；表格超過 50000 列就停止寫入。
 *
 * 部署方式見 README.md。
 */

const SHEET = 'scores';
const HEAD = ['date', 'player_id', 'name', 'score', 'wave', 'max_fling', 'best_streak', 'cards', 'updated_at'];

// 極速模式獨立工作表，沿用原有的欄位、鎖、個人最佳與重置流程。
const SPRINT = 'sprint60';
function sheet_(fast) {
  const name = fast ? SPRINT : SHEET;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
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
function safe_(s, n) {
  s = clean_(s, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function int_(x, max) {
  x = Math.floor(Number(x) || 0);
  return Math.max(0, Math.min(max, x));
}
const whole_ = (x, lo, hi) => typeof x === 'number' && Number.isInteger(x) && x >= lo && x <= hi;
// 八位數日期換成天數；不存在的日期（例如 20261340）回傳 NaN
function dayNo_(d) {
  const y = Math.floor(d / 10000), m = Math.floor(d / 100) % 100, t = Date.UTC(y, m - 1, d % 100), b = new Date(t);
  return y > 2000 && b.getUTCMonth() === m - 1 && b.getUTCDate() === d % 100 ? t / 864e5 : NaN;
}
const taipeiDay_ = () => Math.floor((Date.now() + 8 * 3600e3) / 864e5);

/* 成績合理性檢查：不對的直接退回，不要先截成合法的高分。
 * 5.0.0 以前的遊戲不會送 runId，那些只檢查日期和分數，照舊收下。
 * 分數仍是玩家手機自己回報的，這裡擋不住懂程式的人。 */
function badRun_(b, fast) {
  if (!whole_(b.d, 20000101, 99991231) || isNaN(dayNo_(b.d))) return 'date';
  if (!whole_(b.s, 0, 10000000)) return 'score';
  if (b.runId === undefined) return '';
  if (typeof b.runId !== 'string' || !/^[\w-]{6,40}$/.test(b.runId)) return 'runId';
  if (Math.abs(dayNo_(b.d) - taipeiDay_()) > 1) return 'day'; // 前後各容許一天：跨時區，或午夜前開跑
  if (!whole_(b.elapsedMs, fast ? 59000 : 0, 864e5)) return 'elapsed'; // 每日可以暫停後直接結束，所以不設下限
  if (!whole_(b.w, 0, 999) || !whole_(b.f, 0, 99) || !whole_(b.k, 0, 9999)) return 'stats';
  return '';
}
const ODD = 250000; // 極速分數超過這個就記到 flags，只做記號（模擬高手最高約 12 萬；真人可能更強，有真人資料後再調）

/* ---------- GET: 讀排行榜 ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.a === 'sprint') return out_(board_('day', int_(p.d, 99999999), clean_(p.me, 40), true));
    if (p.a === 'worldStatus') return out_(worldStatus_(clean_(p.me, 40)));
    if (p.a === 'worldBoard') return out_(worldBoard_(int_(p.weekId, 99999999), clean_(p.me, 40)));
    if (p.a === 'board') return out_(board_(p.kind, int_(p.d, 99999999), clean_(p.me, 40)));
    return out_({ ok: true, ver: 8, feat: ['sprint', 'myRank', 'stat', 'world', 'coop', 'watch', 'decor'], cloud: '雲端存檔已開通', hint: 'use ?a=board&kind=day&d=YYYYMMDD' });
  } catch (err) {
    return out_({ error: String(err) });
  }
}

/* ---------- POST: 寫成績 / 對戰房間 ---------- */
function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ error: 'bad json' }); }
  try {
    if (b.a === 'sprint') return out_(submit_(b, true));
    if (b.a === 'submit') return out_(submit_(b));
    if (b.a === 'room') return out_(room_(b));
    if (b.a === 'coop') return out_(coop_(b));
    if (b.a === 'log') return out_(log_(b));
    if (b.a === 'stat') return out_(stat_(b));
    if (b.a === 'worldStart' || b.a === 'worldFinish' || b.a === 'worldClaim') return out_(world_(b));
    if (b.a === 'feedback') return out_(feedback_(b));
    if (b.a === 'sync' || b.a === 'load' || b.a === 'save') return out_(cloud_(b));
    return out_({ error: 'unknown action' });
  } catch (err) {
    return out_({ error: String(err) });
  }
}

function submit_(b, fast) {
  const id = clean_(b.id, 40), name = safe_(b.name, 16) || '匿名';
  if (!id || !b.d) return { error: 'missing id or date' };
  const why = badRun_(b, fast);
  if (why) return { error: 'invalid ' + why, code: 'INVALID_RESULT' };
  const d = b.d, s = b.s, mode = fast ? 'sprint_' : 'sub_', done = b.runId ? mode + 'ok_' + id + '_' + b.runId : '';
  const cache = CacheService.getScriptCache();
  // 同一局已經收過（玩家沒收到回應又送一次）：直接回名次，不用再寫
  if (done && cache.get(done) === String(s)) return rankOf_(d, id, fast);
  if (cache.get(mode + id)) return { error: 'too fast', retryAfterMs: 5000 };
  cache.put(mode + id, '1', 5);
  const cards = Array.isArray(b.c) ? b.c.slice(0, 12).map(c => clean_(c, 12).replace(/[^a-z]/g, '')).join(',') : '';
  const rec = [d, safe_(id, 40), name, s, int_(b.w, 999), int_(b.f, 99), int_(b.k, 999), cards, new Date()];

  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const sh = sheet_(fast);
    if (sh.getLastRow() > 50000) return { error: 'sheet full' };
    const vals = sh.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < vals.length; i++) {
      if (Number(vals[i][0]) === d && String(vals[i][1]).replace(/^'/, '') === id) { row = i + 1; break; }
    }
    if (row < 0) sh.appendRow(rec);
    else if (s > Number(vals[row - 1][3])) sh.getRange(row, 1, 1, HEAD.length).setValues([rec]);
    else sh.getRange(row, 3).setValue(name);
    if (fast && s > ODD) sheetOf_('flags', ['time', 'player_id', 'mode', 'date', 'score', 'run_id']).appendRow([new Date(), safe_(id, 40), 'sprint', d, s, safe_(b.runId, 40)]);
  } finally {
    lock.releaseLock();
  }
  if (done) cache.put(done, String(s), 600);
  return rankOf_(d, id, fast);
}
function rankOf_(d, id, fast) {
  const bd = board_('day', d, id, fast);
  return { ok: true, rank: bd.myRank, total: bd.total, best: bd.myBest };
}

function ymd_(dt) { return dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate(); }
function weekStart_(n) {
  const dt = new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100);
  dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
  return dt;
}
function bestIn_(vals, lo, hi) {
  const m = {};
  for (const v of vals) {
    const dd = Number(v[0]);
    if (dd < lo || dd > hi) continue;
    const id = String(v[1]).replace(/^'/, ''), s = Number(v[3]) || 0;
    if (!m[id] || s > m[id].s) m[id] = { id, name: v[2], s, w: v[4], c: String(v[7] || '') };
  }
  return Object.keys(m).map(k => m[k]);
}

function board_(kind, d, me, fast) {
  const vals = sheet_(fast).getDataRange().getValues().slice(1);
  let rows, champ = '';
  if (kind === 'week') {
    const ws = weekStart_(d), we = new Date(ws); we.setDate(we.getDate() + 6);
    rows = bestIn_(vals, ymd_(ws), ymd_(we));
    const ls = new Date(ws); ls.setDate(ls.getDate() - 7);
    const le = new Date(ws); le.setDate(le.getDate() - 1);
    const last = bestIn_(vals, ymd_(ls), ymd_(le)).sort((a, b) => b.s - a.s)[0];
    if (last && last.s > 0) champ = clean_(String(last.name).replace(/^'/, ''), 16);
  } else if (kind === 'all') {
    const m = {};
    for (const v of vals) {
      const id = String(v[1]).replace(/^'/, ''), s = Number(v[3]) || 0;
      if (!m[id] || s > m[id].s) m[id] = { id, name: v[2], s, w: v[4], c: String(v[7] || '') };
    }
    rows = Object.keys(m).map(k => m[k]);
  } else {
    rows = vals.filter(v => Number(v[0]) === d)
      .map(v => ({ id: String(v[1]).replace(/^'/, ''), name: v[2], s: Number(v[3]) || 0, w: v[4], c: String(v[7] || '') }));
  }
  rows.sort((a, b) => b.s - a.s);
  const total = rows.length;
  // 名次要在截取前 50 名之前算，第 51 名以後才不會變成 0
  const mi = me ? rows.findIndex(r => r.id === me) : -1;
  // 不把別人的 player_id 傳出去，只標出「是不是你」
  return {
    total,
    champ,
    myRank: mi + 1,
    myBest: mi < 0 ? 0 : rows[mi].s,
    rows: rows.slice(0, 50).map(r => ({ name: clean_(String(r.name).replace(/^'/, ''), 16), s: r.s, w: r.w, c: r.c, me: !!me && r.id === me }))
  };
}

/* 收藏編號像 b:king|t:煙火大師|w:20261221:win:king。格式不對的丟掉，最多 3 樣 */
function decor_(d) {
  if (typeof d !== 'string' || d.length > 160) return '';
  return d.split('|').filter(x => /^[abstw]:[\w:\u4e00-\u9fff]{1,40}$/.test(x)).slice(0, 3).join('|');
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
        sc: int_(b.sc, 10000000), w: int_(b.w, 999), go: int_(b.go, 9e15), t: now,
        d: decor_(b.d), // 村莊舞台上擺的收藏編號，最多 3 樣，給同房的人看
        v: b.st === 'play' && typeof b.v === 'string' && b.v.length <= 8000 ? b.v : '' // 觀戰用的畫面資料，只放暫存區
      };
    }
    for (const k in r) if (now - r[k].t > 15000) delete r[k];
    cache.put(key, JSON.stringify(r), 600);
  } finally {
    lock.releaseLock();
  }
  const see = !!(r[id] && r[id].st === 'done'); // 自己打完了才看得到別人的畫面
  return {
    now: Date.now(), wv: 1,
    players: Object.keys(r).map(k => ({ me: k === id, n: r[k].n, st: r[k].st, sc: r[k].sc, w: r[k].w, go: r[k].go, d: r[k].d || '', v: see && k !== id ? r[k].v : undefined }))
  };
}

/* ---------- 合力打王：兩個人共用一條血（每人每秒呼叫一次） ----------
   手機每次都送「這場到目前為止每一下打中的時間」整份，所以重送、漏送、慢到都沒關係。
   血量一律由兩份紀錄重算，不收手機算的血量。時間都是開打後的毫秒。 */
const CO_HP = 120, CO_MS = 90000, CO_AWAY = 15000;
/* 兩人在 5 秒內各打中一下就算合力，多扣 2；配對過的不再用，隔 5 秒才能再來。回傳 [剩餘血量, 合力次數, 血量歸零的時間] */
function coSum_(a, b) {
  const all = a.map(t => [t, 0]).concat(b.map(t => [t, 1])).sort((x, y) => x[0] - y[0] || x[1] - y[1]), last = [-1e9, -1e9];
  let hp = CO_HP, n = 0, cd = -1e9, at = -1;
  for (const [t, w] of all) {
    if (hp <= 0) break;
    hp--; last[w] = t;
    if (t - last[1 - w] <= 5000 && t - cd >= 5000) { hp -= 2; n++; cd = t; last[0] = last[1] = -1e9; }
    if (hp <= 0) at = t;
  }
  return [Math.max(0, hp), n, at];
}
function coLog_(x, max) { // 不合理的紀錄整份不收，沿用上一次的
  if (!Array.isArray(x) || x.length > 300) return null;
  for (let i = 0; i < x.length; i++) if (!whole_(x[i], 0, max) || (i && x[i] < x[i - 1]) || (i > 5 && x[i] - x[i - 6] < 1000)) return null;
  return x;
}
function coop_(b) {
  const code = clean_(b.code, 8), id = clean_(b.id, 40);
  if (!/^\d{6}$/.test(code) || !id) return { error: 'bad code' };
  const cache = CacheService.getScriptCache(), key = 'coop_' + code, lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const now = Date.now(), r = JSON.parse(cache.get(key) || '{"m":0,"go":0,"res":null,"p":{}}');
    const on = q => !q.gone && now - q.t < CO_AWAY, busy = () => r.m > 0 && !r.res;
    if (!busy()) for (const k in r.p) if (!on(r.p[k])) delete r.p[k];
    let q = r.p[id];
    if (b.leave) { if (q) { if (busy()) { q.gone = 1; q.t = now; } else delete r.p[id]; } }
    else {
      if (!q) {
        const n = Object.keys(r.p).length;
        if (b.make && n) return { ok: false, code: 'TAKEN' };
        if (n >= 2 || busy()) return { ok: false, code: 'FULL' };
        q = r.p[id] = { rd: 0, log: [], done: 0 };
      }
      q.t = now; q.gone = 0; q.n = clean_(b.name, 16) || '匿名';
      if (Number(b.m) === r.m) { // 上一場晚到的資料不會影響這一場
        if (busy()) {
          const g = coLog_(b.log, Math.min(CO_MS, Math.max(0, now - r.go + 2000)));
          if (g && g.length >= q.log.length) q.log = g;
          if (b.done) q.done = 1;
        } else q.rd = b.rd ? 1 : 0;
      }
    }
    const ids = Object.keys(r.p);
    if (busy()) {
      const s = coSum_(r.p[ids[0]].log, r.p[ids[1]] ? r.p[ids[1]].log : []);
      if (!s[0]) r.res = { win: 1, n: s[1], ms: s[2] };
      // 斷線的人多等 8 秒，讓他補送最後幾下
      else if (now > r.go + CO_MS + 8000 || (now > r.go && ids.every(k => r.p[k].done || r.p[k].gone))) r.res = { win: 0, n: s[1], hp: s[0] };
      if (r.res) for (const k of ids) r.p[k].rd = 0;
    } else if (ids.length === 2 && ids.every(k => r.p[k].rd)) {
      r.m = now; r.go = now + 4000; r.res = null;
      for (const k of ids) { r.p[k].rd = 0; r.p[k].log = []; r.p[k].done = 0; }
    }
    cache.put(key, JSON.stringify(r), 600);
    return { ok: true, now: Date.now(), m: r.m, go: r.go, hp: CO_HP, res: r.res, ps: ids.map(k => ({ me: k === id, n: r.p[k].n, rd: r.p[k].rd, on: on(r.p[k]), log: r.p[k].log, done: r.p[k].done })) };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- 每局數據 ---------- */
function sheetOf_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}
function log_(b) {
  const id = clean_(b.id, 40);
  if (!id) return { error: 'missing id' };
  const cache = CacheService.getScriptCache();
  if (cache.get('log_' + id)) return { error: 'too fast' };
  cache.put('log_' + id, '1', 3);
  const sh = sheetOf_('games', ['time', 'player_id', 'kind', 'score', 'wave', 'max_fling', 'best_streak', 'overloads', 'misses', 'seconds', 'skill', 'cards', 'combos', 'lite']);
  if (sh.getLastRow() > 200000) return { error: 'sheet full' };
  const list = a => Array.isArray(a) ? a.slice(0, 20).map(x => clean_(x, 12).replace(/[^a-z]/g, '')).join(',') : '';
  sh.appendRow([new Date(), safe_(id, 40), safe_(b.kind, 12), int_(b.s, 10000000), int_(b.w, 999), int_(b.f, 99), int_(b.k, 999),
    int_(b.ov, 999), int_(b.miss, 999), int_(b.dur, 100000), safe_(String(b.act || '').replace(/[^a-z]/g, ''), 12), list(b.c), list(b.y), int_(b.lite, 1)]);
  return { ok: true };
}

/* ---------- 遊玩摘要（runs 工作表，每局最多一筆） ----------
 * who 是裝置自己隨機產生的代號，和 player_id 沒有關聯，只用來看隔天有沒有回來玩。
 * first_hit_ms：第一次觸控到第一次打中（-1 = 整局沒打中）；again：上一局結算 30 秒內再開的；
 * rev_try／rev_ok：反轉嘗試與成功；due／ack：這段期間應該上傳和已經確認的成績數。 */
const RUNH = ['time', 'day', 'who', 'first_day', 'version', 'kind', 'end', 'score', 'seconds', 'wave', 'first_hit_ms', 'tut_step', 'again', 'rev_try', 'rev_ok', 'path_offer', 'path_pick', 'wind', 'touch', 'lite', 'due', 'ack', 'error'];
function stat_(b) {
  if (!/^u[a-z0-9]{8,30}$/.test(String(b.u || ''))) return { error: 'missing id' };
  const cache = CacheService.getScriptCache();
  if (cache.get('stat_' + b.u)) return { error: 'too fast' };
  cache.put('stat_' + b.u, '1', 3);
  const sh = sheetOf_('runs', RUNH);
  if (sh.getLastRow() > 200000) return { error: 'sheet full' };
  const w = (x, n) => String(x == null ? '' : x).replace(/[^\w.]/g, '').slice(0, n), list = a => Array.isArray(a) ? a.slice(0, 8).map(x => w(x, 10)).join(',') : '';
  const now = new Date(), day = new Date(taipeiDay_() * 864e5);
  sh.appendRow([now, day.getUTCFullYear() * 10000 + (day.getUTCMonth() + 1) * 100 + day.getUTCDate(), b.u, int_(b.first, 99999999), w(b.v, 10), w(b.kind, 8), w(b.why, 8),
    int_(b.s, 10000000), int_(b.sec, 86400), int_(b.w, 999), Number(b.fh) < 0 ? -1 : int_(b.fh, 1e7), int_(b.step, 9), int_(b.re, 1), int_(b.ra, 999), int_(b.rf, 999),
    list(b.off), list(b.pick), int_(b.nat, 4), w(b.by, 8), int_(b.lite, 1), int_(b.due, 999), int_(b.ack, 999), w(b.err, 40)]);
  return { ok: true };
}

/* ---------- 每週世界王 ----------
 * 每週一台北時間 00:00 換週，每人每天三場，一律看伺服器時間。
 * 開局先登記一列（started），打完再把同一列改成 done。王的血量 = max_hp 減去所有 done 的認列傷害。
 * 傷害是玩家手機回報的，只檢查合不合理，所以獎勵只放收藏品，不放福氣。 */
const WR = ['run_id', 'request_id', 'week', 'day', 'player_id', 'name', 'start_at', 'expires_at', 'phase', 'status', 'damage', 'credited', 'hits', 'perfect', 'counter', 'elapsed_ms', 'receipt', 'finished_at'];
const W_ = {}; WR.forEach((k, i) => { W_[k] = i; });
const WWH = ['week', 'boss', 'max_hp', 'hp_cache', 'start_at', 'end_at', 'rules', 'updated_at'];
const WTH = ['week', 'player_id', 'name', 'credited', 'runs', 'updated_at'];
const WCH = ['week', 'player_id', 'reward', 'receipt', 'claimed_at'];
const WORLD_HP = 100000;           // 第一週的血量（一場大約打 1200～2100），之後依前兩週自動調整（每週最多上下 25%）
const WORLD_BOSS = ['king'];       // 第一隻穩定後再往後加，每週輪一隻
const WORLD_DAILY = 3, WORLD_MS = 60000, WORLD_LATE = 120000, WORLD_RULES = 1;
const WORLD_CAP = 20000;           // 一場最多認列的傷害
const topAt_ = max => Math.min(8000, Math.ceil(max * 0.25)); // 主力徽章：一週貢獻 8000（認真打三四場），血量少時最多要四分之一

const dayYmd_ = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const monday_ = n => n - (n + 3) % 7;                      // 1970-01-01 是星期四
const dayMs_ = n => n * 864e5 - 8 * 3600e3;                // 台北那天 00:00
const wErr_ = (code, more) => Object.assign({ ok: false, code, serverNow: Date.now() }, more || {});
function rowsFrom_(sh, week) { // 同一週的紀錄都連在一起，只讀那一段
  const n = sh ? sh.getLastRow() : 0;
  if (n < 2) return { at: 2, v: [] };
  const w = sh.getRange(2, W_.week + 1, n - 1, 1).getValues();
  let i = 0; while (i < w.length && Number(w[i][0]) < week) i++;
  return { at: i + 2, v: i < w.length ? sh.getRange(i + 2, 1, w.length - i, WR.length).getValues() : [] };
}
const ssSheet_ = n => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);
/* 從帳本加總一週：剩多少血、每個人貢獻多少 */
function worldSum_(week) {
  const pl = {}; let used = 0, runs = 0, lastHit = 0; const dmg = [];
  for (const v of rowsFrom_(ssSheet_('world_runs'), week).v) {
    if (Number(v[W_.week]) !== week || v[W_.status] !== 'done') continue;
    const id = pidOf_(v[W_.player_id]), c = Number(v[W_.credited]) || 0, t = Number(v[W_.finished_at]) || 0;
    const q = pl[id] || (pl[id] = { id, n: '', c: 0, d: 0, r: 0, t: 0 });
    q.n = v[W_.name]; q.c += c; q.d += Number(v[W_.damage]) || 0; q.r++; if (c) { q.t = Math.max(q.t, t); lastHit = Math.max(lastHit, t); }
    used += c; runs++; dmg.push(Number(v[W_.damage]) || 0);
  }
  dmg.sort((a, b) => a - b);
  const rank = Object.keys(pl).map(k => pl[k]).sort((a, b) => b.c - a.c || a.t - b.t); // 同分先達成的排前面
  rank.forEach((q, i) => { q.k = i && rank[i - 1].c === q.c ? rank[i - 1].k : i + 1; });
  return { used, runs, lastHit, med: dmg.length ? dmg[dmg.length >> 1] : 0, pl, rank };
}
function weekRow_(week) {
  const sh = ssSheet_('world_weeks'), n = sh ? sh.getLastRow() : 0;
  if (n < 2) return null;
  const v = sh.getRange(2, 1, n - 1, WWH.length).getValues();
  for (let i = v.length - 1; i >= 0; i--) if (Number(v[i][0]) === week) return { row: i + 2, boss: String(v[i][1]), max: Math.max(1, Number(v[i][2]) || WORLD_HP) };
  return null;
}
/* 新的一週要多少血：前兩週平均場次 × 單場中位傷害 × 0.8；提早打倒的話，照打完的速度推算整週 */
function nextHp_(mon) {
  const prev = [1, 2].map(k => { const w = dayYmd_(mon - 7 * k), r = weekRow_(w); return r ? { r, s: worldSum_(w), at: mon - 7 * k } : null; }).filter(x => x);
  if (!prev.length) return WORLD_HP;
  const last = prev[0].r.max, est = prev.map(x => {
    const span = x.s.used >= x.r.max ? Math.max(0.15, Math.min(1, (x.s.lastHit - dayMs_(x.at)) / (7 * 864e5))) : 1;
    return x.s.runs * x.s.med * 0.8 / span;
  }), avg = est.reduce((a, b) => a + b, 0) / est.length;
  return Math.max(5000, Math.round(Math.max(last * 0.75, Math.min(last * 1.25, avg)) / 1000) * 1000);
}
function week_(mon) { // 只讀；還沒有人開局的週先算給玩家看
  const id = dayYmd_(mon), r = weekRow_(id);
  return { id, mon, row: r ? r.row : 0, boss: r ? r.boss : WORLD_BOSS[Math.floor(mon / 7) % WORLD_BOSS.length], max: r ? r.max : nextHp_(mon), end: dayMs_(mon + 7) };
}
// 血量階段：75% 以上 0、50% 以上 1、25% 以上 2、其餘 3
const phase_ = (hp, max) => hp >= max * 0.75 ? 0 : hp >= max * 0.5 ? 1 : hp >= max * 0.25 ? 2 : 3;
const usedToday_ = (rows, id, day) => rows.filter(v => Number(v[W_.day]) === day && pidOf_(v[W_.player_id]) === id).length;
function rewards_(w, sum, id) { // 這位玩家在這一週達成哪些
  const q = sum.pl[id]; if (!q) return [];
  return ['join'].concat(sum.used >= w.max ? ['win'] : [], q.c >= topAt_(w.max) ? ['top'] : []);
}
function worldStatus_(me) {
  const day = taipeiDay_(), mon = monday_(day), w = week_(mon), sum = worldSum_(w.id), hp = Math.max(0, w.max - sum.used), q = sum.pl[me];
  // 已領的直接看領獎紀錄：之後改門檻或血量，領過的都不會不見
  const claimed = {}, claimable = [], got = [], cs = ssSheet_('world_claims');
  if (me && cs && cs.getLastRow() > 1) cs.getDataRange().getValues().slice(1).forEach(v => { if (pidOf_(v[1]) === me) { claimed[v[0] + '|' + v[2]] = 1; got.push({ weekId: Number(v[0]), rewardId: v[2], bossId: (weekRow_(Number(v[0])) || {}).boss || 'king' }); } });
  let prev = null;
  if (me) for (const m of [mon, mon - 7]) {
    const x = m === mon ? w : week_(m), s = m === mon ? sum : worldSum_(x.id);
    if (m !== mon && x.row) prev = { weekId: x.id, bossId: x.boss, defeated: s.used >= x.max };
    rewards_(x, s, me).forEach(r => { if (!claimed[x.id + '|' + r]) claimable.push({ weekId: x.id, rewardId: r, bossId: x.boss }); });
  }
  return {
    ok: true, feature: 'world', rulesVersion: WORLD_RULES, serverNow: Date.now(), weekId: w.id, bossId: w.boss, hp, maxHp: w.max, endAt: w.end, defeated: hp <= 0, topAt: topAt_(w.max), players: sum.rank.length,
    left: me ? Math.max(0, WORLD_DAILY - usedToday_(rowsFrom_(ssSheet_('world_runs'), w.id).v, me, dayYmd_(day))) : WORLD_DAILY,
    mine: q ? { credited: q.c, damage: q.d, runs: q.r, rank: q.k } : { credited: 0, damage: 0, runs: 0, rank: 0 }, claimable, got, prev
  };
}
function worldBoard_(week, me) {
  const sum = worldSum_(week || dayYmd_(monday_(taipeiDay_()))), q = sum.pl[me];
  return { ok: true, total: sum.rank.length, myRank: q ? q.k : 0, updatedAt: Date.now(),
    rows: sum.rank.slice(0, 30).map(r => ({ rank: r.k, name: clean_(pidOf_(r.n), 16), s: r.c, me: !!me && r.id === me })) };
}
const RID = /^[\w-]{6,40}$/;
function world_(b) {
  const id = clean_(b.id, 40);
  if (!id) return wErr_('INVALID_RUN');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(6000)) return wErr_('BUSY', { retryAfterMs: 3000 });
  try {
    return b.a === 'worldStart' ? worldStart_(b, id) : b.a === 'worldFinish' ? worldFinish_(b, id) : worldClaim_(b, id);
  } finally {
    SpreadsheetApp.flush(); // 放開鎖之前先寫完，下一個人才讀得到
    lock.releaseLock();
  }
}
const runOut_ = (v, left) => ({ ok: true, runId: v[W_.run_id], weekId: Number(v[W_.week]), startAt: Number(v[W_.start_at]), expiresAt: Number(v[W_.expires_at]), phase: Number(v[W_.phase]), left, rulesVersion: WORLD_RULES, serverNow: Date.now() });
function worldStart_(b, id) {
  if (!RID.test(String(b.requestId || ''))) return wErr_('INVALID_RUN');
  const now = Date.now(), day = taipeiDay_(), today = dayYmd_(day), w = week_(monday_(day)), sh = sheetOf_('world_runs', WR), cur = rowsFrom_(sh, dayYmd_(monday_(day) - 7)).v;
  const mine = cur.filter(v => pidOf_(v[W_.player_id]) === id), used = usedToday_(mine, id, today), left = WORLD_DAILY - used;
  const sum = worldSum_(w.id), hp = Math.max(0, w.max - sum.used);
  const same = mine.find(v => v[W_.request_id] === b.requestId);
  if (same) return Object.assign(runOut_(same, Math.max(0, left)), { hp, maxHp: w.max, bossId: w.boss, seed: Number(same[W_.week]) });
  if (Number(b.weekId) !== w.id) return wErr_('WEEK_CHANGED', { weekId: w.id });
  if (hp <= 0) return wErr_('DEFEATED');
  const open = mine.find(v => v[W_.status] === 'started' && now < Number(v[W_.start_at]) + WORLD_MS);
  if (open) return wErr_('IN_RUN', { retryAfterMs: Number(open[W_.start_at]) + WORLD_MS - now });
  if (left <= 0) return wErr_('NO_TICKETS');
  if (sh.getLastRow() > 100000) return wErr_('BUSY', { retryAfterMs: 60000 });
  if (!w.row) sheetOf_('world_weeks', WWH).appendRow([w.id, w.boss, w.max, w.max, new Date(dayMs_(w.mon)), new Date(w.end), WORLD_RULES, new Date()]);
  const v = WR.map(() => '');
  v[W_.run_id] = 'w' + now.toString(36) + Math.random().toString(36).slice(2, 10); v[W_.request_id] = b.requestId; v[W_.week] = w.id; v[W_.day] = today;
  v[W_.player_id] = safe_(id, 40); v[W_.name] = safe_(b.name, 16) || '匿名'; v[W_.start_at] = now; v[W_.expires_at] = now + WORLD_MS + WORLD_LATE; v[W_.phase] = phase_(hp, w.max); v[W_.status] = 'started';
  sh.appendRow(v); // 登記成功才算用掉一次
  return Object.assign(runOut_(v, left - 1), { hp, maxHp: w.max, bossId: w.boss, seed: w.id });
}
function badWorld_(b, run) {
  const el = b.elapsedMs, h = b.hitCount, d = b.damage;
  if (!whole_(el, 0, WORLD_MS) || !whole_(h, 0, 700) || !whole_(d, 0, WORLD_CAP) || d % 5) return true;
  if (!whole_(b.perfectCount, 0, h) || !whole_(b.counterCount, 0, 20)) return true;
  if (h > el / 1000 * 12 + 8) return true;                                     // 打得比手快太多
  if (d < h * 10 || d > h * 25 + b.counterCount * 30) return true;             // 傷害和命中數對不起來
  return Date.now() - Number(run[W_.start_at]) < el - 3000;                    // 時間還沒到就說打完了
}
function worldFinish_(b, id) {
  const sh = ssSheet_('world_runs'), from = rowsFrom_(sh, dayYmd_(monday_(taipeiDay_()) - 7)), i = from.v.findIndex(v => v[W_.run_id] === b.runId), v = from.v[i];
  if (!v || pidOf_(v[W_.player_id]) !== id) return wErr_('INVALID_RUN');
  const week = Number(v[W_.week]), r = weekRow_(week), max = r ? r.max : WORLD_HP;
  const done = (sum, again) => ({ ok: true, accepted: true, damage: Number(v[W_.damage]), credited: Number(v[W_.credited]), hp: Math.max(0, max - sum.used), maxHp: max, defeated: sum.used >= max, weekId: week,
    mine: { credited: sum.pl[id].c, damage: sum.pl[id].d, runs: sum.pl[id].r, rank: sum.pl[id].k }, receiptId: v[W_.receipt], again: !!again, serverNow: Date.now() });
  if (v[W_.status] === 'done') return done(worldSum_(week), true); // 已經收過：回原本那張回執，跨週也一樣
  if (Date.now() > Number(v[W_.expires_at])) return wErr_('EXPIRED');
  if (badWorld_(b, v)) return wErr_('INVALID_RESULT');
  const left = Math.max(0, max - worldSum_(week).used), now = Date.now(); // 血量每次都從帳本重算，不信快取
  v[W_.status] = 'done'; v[W_.damage] = b.damage; v[W_.credited] = Math.min(b.damage, left); v[W_.hits] = b.hitCount; v[W_.perfect] = b.perfectCount; v[W_.counter] = b.counterCount;
  v[W_.elapsed_ms] = b.elapsedMs; v[W_.receipt] = 'f' + String(b.runId).slice(1); v[W_.finished_at] = now; if (b.name) v[W_.name] = safe_(b.name, 16) || v[W_.name];
  v[W_.player_id] = safe_(id, 40);
  sh.getRange(from.at + i, 1, 1, WR.length).setValues([v]); // 一次寫完整列，要嘛成功要嘛沒有
  const sum = worldSum_(week);
  try { worldCache_(week, r, sum, id); } catch (e) {}       // 給人看的快取，失敗不影響結果
  return done(sum);
}
function worldCache_(week, r, sum, id) {
  if (r) { const s = ssSheet_('world_weeks'); s.getRange(r.row, 4).setValue(Math.max(0, r.max - sum.used)); s.getRange(r.row, 8).setValue(new Date()); }
  const sh = sheetOf_('world_totals', WTH), q = sum.pl[id], n = sh.getLastRow(), rec = [week, safe_(id, 40), safe_(pidOf_(q.n), 16), q.c, q.r, new Date()];
  const k = n > 1 ? sh.getRange(2, 1, n - 1, 2).getValues().findIndex(v => Number(v[0]) === week && pidOf_(v[1]) === id) : -1;
  if (k < 0) sh.appendRow(rec); else sh.getRange(k + 2, 1, 1, WTH.length).setValues([rec]);
}
function worldClaim_(b, id) {
  const mon = monday_(taipeiDay_()), m = [mon, mon - 7].find(x => dayYmd_(x) === Number(b.weekId)); // 上週的留七天
  if (m === undefined || ['join', 'win', 'top'].indexOf(b.rewardId) < 0) return wErr_('NOT_ELIGIBLE');
  const w = week_(m), sh = sheetOf_('world_claims', WCH), out = (rec, at, old) => ({ ok: true, receiptId: rec, weekId: w.id, reward: b.rewardId, bossId: w.boss, claimedAt: Number(at), alreadyClaimed: old });
  const old = sh.getDataRange().getValues().slice(1).find(v => Number(v[0]) === w.id && pidOf_(v[1]) === id && v[2] === b.rewardId);
  if (old) return out(old[3], old[4], true);
  if (rewards_(w, worldSum_(w.id), id).indexOf(b.rewardId) < 0) return wErr_('NOT_ELIGIBLE');
  const now = Date.now(), rec = 'c' + now.toString(36) + Math.random().toString(36).slice(2, 7);
  sh.appendRow([w.id, safe_(id, 40), b.rewardId, rec, now]);
  return out(rec, now, false);
}

/* ---------- 意見回饋 ---------- */
function feedback_(b) {
  const id = clean_(b.id, 40), text = safe_(String(b.text || '').replace(/\s+/g, ' '), 500);
  if (!id || text.length < 2) return { error: 'empty' };
  const cache = CacheService.getScriptCache();
  if (cache.get('fb_' + id)) return { error: 'too fast' };
  cache.put('fb_' + id, '1', 30);
  const sh = sheetOf_('feedback', ['time', 'player_id', 'name', 'text']);
  if (sh.getLastRow() > 20000) return { error: 'sheet full' };
  sh.appendRow([new Date(), safe_(id, 40), safe_(b.name, 16) || '匿名', text]);
  return { ok: true };
}

/* ---------- 雲端存檔（saves 工作表，一個存檔代碼一列） ----------
 * 管理玩家：在「指令」欄選
 *   重置 → 雲端進度、排行榜成績馬上清掉，玩家下次連網打開遊戲時手機也會歸零。清掉前自動留底。
 *   還原 → 把重置前的留底放回來，玩家下次打開就會恢復。
 * 只刪掉整列沒有用：玩家手機裡還有一份，下次會再傳上來。
 */
const SV = 'saves';
const SVH = ['存檔代碼', '名字', '玩家編號', '進度摘要', '更新時間', '指令', '狀態', '版本', '重置次數', '裝置', '進度資料', '重置前留底', '成績留底', '重置時間'];
const C_ = { code: 0, name: 1, pid: 2, sum: 3, at: 4, cmd: 5, st: 6, rev: 7, ep: 8, dev: 9, data: 10, bak: 11, bsc: 12, ra: 13 };

function saves_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SV);
  if (!sh) {
    sh = ss.insertSheet(SV);
    sh.appendRow(SVH);
    sh.setFrozenRows(1);
    // 進度資料很長：不換行，並把玩家用不到的欄位先藏起來
    sh.getRange(1, 1, sh.getMaxRows(), SVH.length).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    sh.getRange(2, C_.cmd + 1, sh.getMaxRows() - 1, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['重置', '還原'], true).setAllowInvalid(true).build());
    sh.hideColumns(C_.rev + 1, SVH.length - C_.rev);
    sh.setColumnWidth(1, 170); sh.setColumnWidth(4, 330); sh.setColumnWidth(7, 280);
  }
  return sh;
}
function code_(s) {
  s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-HJ-NP-Z2-9]{12}$/.test(s) ? '風-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8) : '';
}
function findSave_(sh, code) {
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const v = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]) === code) return i + 2;
  return 0;
}
const readSave_ = (sh, row) => sh.getRange(row, 1, 1, SVH.length).getValues()[0];
const writeSave_ = (sh, row, v) => sh.getRange(row, 1, 1, SVH.length).setValues([v]);
const when_ = () => Utilities.formatDate(new Date(), SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'M/d HH:mm');
const pidOf_ = v => String(v == null ? '' : v).replace(/^'/, '');

function takeScores_(pid, name = SHEET) { // 拿掉這位玩家的排行榜成績，回傳留底
  const out = [];
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!pid || !sh) return out;
  const vals = sh.getDataRange().getValues();
  for (let i = vals.length - 1; i >= 1; i--) if (pidOf_(vals[i][1]) === pid) { out.unshift(vals[i].slice(0, HEAD.length)); sh.deleteRow(i + 1); }
  return out;
}
function putScores_(rows, fast) {
  if (!rows.length) return;
  const sh = sheet_(fast), have = {};
  sh.getDataRange().getValues().slice(1).forEach(v => { have[v[0] + '|' + pidOf_(v[1])] = 1; });
  rows.forEach(r => { if (!have[r[0] + '|' + pidOf_(r[1])]) { r[8] = new Date(r[8]); sh.appendRow(r); } });
}
function doCmd_(sh, row) { // 執行「指令」欄
  const v = readSave_(sh, row), cmd = String(v[C_.cmd]).trim();
  if (!v[C_.code] || (cmd !== '重置' && cmd !== '還原')) return v;
  if (cmd === '重置') {
    const pid = pidOf_(v[C_.pid]);
    const sc = {daily:takeScores_(pid), sprint:takeScores_(pid, SPRINT)};
    if (v[C_.data]) { v[C_.bak] = v[C_.data]; v[C_.bsc] = JSON.stringify(sc).slice(0, 45000); }
    v[C_.data] = ''; v[C_.sum] = '（已重置）'; v[C_.ra] = Date.now();
    v[C_.st] = '已重置 ' + when_() + '，玩家下次打開會歸零';
  } else if (!v[C_.bak]) {
    v[C_.cmd] = ''; v[C_.st] = '沒有留底可以還原';
    writeSave_(sh, row, v); return v;
  } else {
    const now = v[C_.data];
    v[C_.data] = v[C_.bak]; v[C_.bak] = now; v[C_.ra] = 0; v[C_.sum] = '（已還原）';
    try { const p = JSON.parse(JSON.parse(v[C_.data]).vortex_pid || '""'); if (p) v[C_.pid] = safe_(p, 40); } catch (x) {}
    try {
      const saved = JSON.parse(v[C_.bsc] || '[]');
      putScores_(Array.isArray(saved) ? saved : saved.daily || []);
      putScores_(saved.sprint || [], true);
    } catch (x) {}
    v[C_.bsc] = ''; v[C_.st] = '已還原 ' + when_() + '，玩家下次打開會恢復';
  }
  v[C_.cmd] = ''; v[C_.dev] = 'admin';
  v[C_.rev] = (Number(v[C_.rev]) || 0) + 1; v[C_.ep] = (Number(v[C_.ep]) || 0) + 1;
  writeSave_(sh, row, v);
  return v;
}
// 在試算表選「重置／還原」時自動執行（不用按按鈕）
function onEdit(e) {
  if (!e || !e.range) return;
  const sh = e.range.getSheet();
  if (sh.getName() !== SV) return;
  const c0 = e.range.getColumn(), c1 = c0 + e.range.getNumColumns() - 1;
  if (C_.cmd + 1 < c0 || C_.cmd + 1 > c1) return;
  for (let r = Math.max(2, e.range.getRow()); r < e.range.getRow() + e.range.getNumRows(); r++) doCmd_(sh, r);
}
const meta_ = v => ({ rev: Number(v[C_.rev]) || 0, ep: Number(v[C_.ep]) || 0, ra: Number(v[C_.ra]) || 0, dev: String(v[C_.dev]), sum: pidOf_(v[C_.sum]), at: v[C_.at] ? new Date(v[C_.at]).getTime() : 0, empty: !v[C_.data] });

function cloud_(b) {
  const code = code_(b.code);
  if (!code) return { error: 'bad code' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = saves_(), row = findSave_(sh, code);
    let v = row ? doCmd_(sh, row) : null; // onEdit 沒觸發到的指令，這裡補做
    if (b.a === 'sync') return v ? Object.assign({ ok: true }, meta_(v)) : { ok: true, none: true };
    if (b.a === 'load') return v ? Object.assign({ ok: true, data: String(v[C_.data] || '') }, meta_(v)) : { ok: true, none: true };
    // save
    const data = String(b.data || '');
    if (data.length > 45000) return { error: 'too big' };
    try { const o = JSON.parse(data); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; } catch (x) { return { error: 'bad data' }; }
    const dev = clean_(b.dev, 20).replace(/[^A-Za-z0-9]/g, '');
    if (v) {
      const m = meta_(v);
      if (m.ep > int_(b.ep, 1e6)) return Object.assign({ ok: true, forced: true }, m);
      if (m.rev > int_(b.rev, 1e9) && m.dev !== dev && !b.force) return Object.assign({ ok: true, conflict: true }, m);
    } else {
      if (sh.getLastRow() > 5000) return { error: 'sheet full' };
      v = SVH.map(() => ''); v[C_.code] = code; v[C_.ep] = int_(b.ep, 1e6); v[C_.ra] = 0;
    }
    v[C_.name] = safe_(b.name, 16) || '匿名'; v[C_.pid] = safe_(b.id, 40); v[C_.sum] = safe_(b.sum, 120);
    v[C_.at] = new Date(); v[C_.dev] = dev; v[C_.data] = data; v[C_.rev] = Math.max(Number(v[C_.rev]) || 0, int_(b.rev, 1e9)) + 1;
    if (row) writeSave_(sh, row, v); else sh.appendRow(v);
    return { ok: true, rev: v[C_.rev], ep: Number(v[C_.ep]) || 0 };
  } finally {
    lock.releaseLock();
  }
}
