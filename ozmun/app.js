/* Озмун — машқи ҳаррӯза.
   Дар саҳифаи Claude маълумот дар базаи хусусии ҳар корбар (db) нигоҳ дошта мешавад ва дар ҳамаи дастгоҳҳо дастрас аст.
   Дар ҷойҳои дигар (масалан GitHub Pages) — дар localStorage-и браузер. */
(function () {
  'use strict';

  // ================= ёрирасонҳо =================
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const DAY = 86400000;
  const dayNum = t => { const d = t ? new Date(t) : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAY); };
  const dayKey = n => { const d = new Date(n * DAY); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  const today = () => dayNum();
  const fmtDate = t => { const d = new Date(t); return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
  const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r('__timeout'), ms))]);
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2800);
  }
  function modal(html, bind) {
    const d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = '<div class="card" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(d);
    const close = () => d.remove();
    if (bind) bind(d, close);
    return close;
  }
  function ask(msg) {
    return new Promise(res => {
      modal('<p style="margin-top:0">' + esc(msg) + '</p><div class="row" style="justify-content:flex-end"><button class="btn" data-no>Не</button><button class="btn primary" data-yes>Ҳа</button></div>', (d, close) => {
        d.querySelector('[data-yes]').onclick = () => { close(); res(true); };
        d.querySelector('[data-no]').onclick = () => { close(); res(false); };
        d.querySelector('[data-yes]').focus();
      });
    });
  }
  async function sha(txt) {
    try { if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { }
    let h = 5381; for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0; return 'x' + (h >>> 0).toString(16);
  }
  const hashPw = (pw, salt) => sha('ozmun:' + salt + ':' + pw);
  function recoveryCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const r = new Uint32Array(8); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => { r[i] = Math.random() * 1e9; }); r.forEach((v, i) => { s += a[v % a.length]; if (i === 3) s += '-'; }); return s; }

  // ================= иконкаҳо =================
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>',
    test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l1 2h3v15H5V6h3z"/><path d="M9 13l2 2 4-4"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.1 6.1C3.5 7.9 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    head: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>'
  };

  // ================= саволҳо =================
  function parse(raw, set, setName) {
    const out = []; let cat = '';
    raw.split('\n').forEach(line => {
      line = line.trim(); if (!line) return;
      if (line[0] === '#') { cat = line.slice(1).trim(); return; }
      const i1 = line.indexOf('|'), i2 = line.indexOf('|', i1 + 1);
      if (i1 < 0 || i2 < 0) return;
      const n = line.slice(0, i1).trim();
      out.push({ id: set + '-' + n, set, setName, n, cat, q: line.slice(i1 + 1, i2).trim(), a: line.slice(i2 + 1).trim() });
    });
    return out;
  }
  const QS = [].concat(parse(window.RAW_A || '', 'A', 'Рӯйхати расмӣ'), parse(window.RAW_B || '', 'B', 'Моҳир'));
  const BYID = {}; QS.forEach(q => { BYID[q.id] = q; });
  const CATS = []; QS.forEach(q => { if (CATS.indexOf(q.cat) < 0) CATS.push(q.cat); });
  const SETS = [{ id: 'A', name: 'Рӯйхати расмӣ (саволҳои эҳтимолӣ)' }, { id: 'B', name: 'Моҳир (саволу ҷавоб)' }];

  // ================= имкониятҳои Claude =================
  const CAP = { db: null, user: null, sample: null, dict: null, tts: null, dl: null };
  const ON_GH = /github\.io$/.test(location.hostname);
  const APP_URL = ON_GH ? location.origin + '/ozmun/' : 'https://claude.ai/artifact/E6XDDSJ9uuv3T73wc7CFJP';
  const GH_URL = 'https://mehrubon120222.github.io/ozmun/';
  let installEvt = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  function useCap(name, ms) {
    try { if (!window.claude || typeof window.claude.use !== 'function') return Promise.resolve(null); return withTimeout(window.claude.use(name), ms || 15000).then(v => v === '__timeout' ? null : v, () => null); }
    catch (e) { return Promise.resolve(null); }
  }

  // ================= нигоҳдорӣ =================
  const LKEY = 'ozmun.v2';
  function lget(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  const Store = {
    mode: 'local', uid: null, claudeEmail: '',
    local() { const d = lget(LKEY, null); return d && d.accounts ? d : { accounts: {}, progress: {}, settings: {} }; },
    base() { return 'data/users/' + this.uid; },
    async init() {
      if (!window.claude || typeof window.claude.use !== 'function') { this.why = 'no-claude'; return; }
      const [db, user] = await Promise.all([useCap('db', 60000), useCap('user', 60000)]);
      if (!db || !user) { this.why = !db ? 'no-db' : 'no-user'; }
      if (db && user && typeof user.id === 'function') {
        let canWrite = null; try { canWrite = await withTimeout(user.can('data.write'), 6000); } catch (e) { }
        try { const uid = await withTimeout(user.id(), 8000); if (uid && uid !== '__timeout' && canWrite !== false) { CAP.db = db; CAP.user = user; this.uid = uid; this.mode = 'cloud'; } } catch (e) { }
        if (this.mode !== 'cloud') { CAP.user = user; this.why = canWrite === false ? 'read-only' : 'no-id'; } // меҳмони берун аз ташкилот: маълумот дар браузер
        if (this.mode === 'cloud') { try { const m = await withTimeout(user.me(), 5000); if (m && m !== '__timeout' && m.email) this.claudeEmail = String(m.email); } catch (e) { } }
      }
    },
    async getDoc(path) { // такрор, агар кэш бошад ва чизе наёбад
      for (let i = 0; i < 3; i++) {
        const s = await CAP.db.doc(path).get();
        if (s.exists) return s.data();
        if (!(s.metadata && s.metadata.fromCache)) return null;
        await sleep(1200);
      }
      return null;
    },
    async accounts() {
      if (this.mode === 'local') return Object.values(this.local().accounts);
      for (let i = 0; i < 3; i++) {
        const snap = await CAP.db.collection(this.base()).get();
        const list = snap.docs.map(d => d.data()).filter(d => d && d.kind === 'acct');
        if (list.length || !(snap.metadata && snap.metadata.fromCache)) return list;
        await sleep(1200);
      }
      return [];
    },
    async saveAccount(a) {
      if (this.mode === 'local') { const d = this.local(); d.accounts[a.id] = a; lset(LKEY, d); return; }
      await CAP.db.doc(this.base() + '/a_' + a.id).set(a);
    },
    async deleteAccount(id) {
      if (this.mode === 'local') { const d = this.local(); delete d.accounts[id]; delete d.progress[id]; lset(LKEY, d); return; }
      await CAP.db.doc(this.base() + '/a_' + id).delete(); await CAP.db.doc(this.base() + '/p_' + id).delete();
    },
    async loadProgress(id) {
      if (this.mode === 'local') return this.local().progress[id] || null;
      return await this.getDoc(this.base() + '/p_' + id);
    },
    _q: null, _busy: false,
    saveProgress(id, data) { // навиштан пас аз 1,2 сония, як навиштан дар як вақт
      lset('ozmun.backup.' + id, data);
      if (this.mode === 'local') { const d = this.local(); d.progress[id] = data; lset(LKEY, d); return; }
      this._q = { id, data }; clearTimeout(this._t); this._t = setTimeout(() => this.flush(), 1200);
    },
    async flush() {
      if (this._busy || !this._q) return; const { id, data } = this._q; this._q = null; this._busy = true;
      try { await CAP.db.doc(this.base() + '/p_' + id).set(JSON.parse(JSON.stringify(data))); } catch (e) { toast('Сабт нашуд — интернетро санҷед'); this._q = this._q || { id, data }; }
      this._busy = false; if (this._q) this.flush();
    },
    async settings() { return this.mode === 'local' ? (this.local().settings || {}) : ((await this.getDoc(this.base() + '/settings')) || {}); },
    async saveSettings(s) {
      lset('ozmun.settings', s);
      if (this.mode === 'local') { const d = this.local(); d.settings = s; lset(LKEY, d); return; }
      try { await CAP.db.doc(this.base() + '/settings').set(s); } catch (e) { }
    }
  };

  // ================= фаъолият (барои панели маъмур) =================
  // Ҳар корбар танҳо ҳуҷҷати худро менависад: activity/<id>. Маъмур (соҳиби саҳифа) ҳамаро мебинад.
  const ACTV = { doc: null, pend: 0, ans: 0, lastInput: Date.now(), busy: false, ready: false, admin: false };
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(ev => window.addEventListener(ev, () => { ACTV.lastInput = Date.now(); }, { passive: true }));
  async function actStart() {
    if (Store.mode !== 'cloud') return;
    try { ACTV.admin = !!(CAP.user && await CAP.user.isOwner()); } catch (e) { ACTV.admin = false; }
    try {
      const d = await Store.getDoc('activity/' + Store.uid);
      const now = Date.now();
      ACTV.doc = Object.assign({ uid: Store.uid, first: now, last: now, total: 0, sessions: 0, answers: 0, days: {}, accts: {} }, d || {});
      ACTV.doc.sessions++; ACTV.doc.last = now;
      ACTV.doc.accts = Object.assign({}, ACTV.doc.accts, { [acct.id]: { name: acct.name, email: acct.email, last: now } });
      ACTV.ready = true; actFlush(true);
    } catch (e) { ACTV.ready = false; }
    if (acct && S.tab === 'stats') render();
  }
  setInterval(() => { // ҳар 30 сония: вақти фаъол (саҳифа намоён ва дар 5 дақиқаи охир амал буд)
    if (!acct || !ACTV.ready || document.visibilityState !== 'visible' || Date.now() - ACTV.lastInput > 300000) return;
    ACTV.pend += 30; if (ACTV.pend >= 120) actFlush();
  }, 30000);
  async function actFlush(force) {
    if (!ACTV.ready || ACTV.busy || (!force && !ACTV.pend && !ACTV.ans)) return;
    ACTV.busy = true;
    const d = ACTV.doc, k = dayKey(today()), add = ACTV.pend, ans = ACTV.ans; ACTV.pend = 0; ACTV.ans = 0;
    d.total += add; d.answers += ans; d.last = Date.now();
    const days = Object.assign({}, d.days); days[k] = (days[k] || 0) + add;
    const keys = Object.keys(days).sort(); while (keys.length > 60) delete days[keys.shift()];
    d.days = days;
    try { await CAP.db.doc('activity/' + Store.uid).set(JSON.parse(JSON.stringify(d))); } catch (e) { ACTV.pend += add; ACTV.ans += ans; }
    ACTV.busy = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { actFlush(); if (Store.mode === 'cloud') Store.flush(); } });
  const fmtDur = sec => { sec = Math.round(sec || 0); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + ' соат ' + m + ' дақ' : m ? m + ' дақ' : (sec ? '<1 дақ' : '0'); };
  const ADM = { list: null, unsub: null, err: '' };
  function admSubscribe() {
    if (ADM.unsub || !CAP.db) return;
    const timer = setTimeout(() => { if (!ADM.list) { ADM.err = 'Маълумот бор нашуд — саҳифаро нав кунед.'; if (S.tab === 'admin') render(); } }, 10000);
    try {
      ADM.unsub = CAP.db.collection('activity').onSnapshot(snap => {
        clearTimeout(timer); ADM.err = '';
        ADM.list = snap.docs.map(d => d.data()).filter(Boolean);
        if (S.tab === 'admin') render();
      }, err => { clearTimeout(timer); ADM.err = 'Дастрасӣ нест: ' + (err && err.message || ''); if (S.tab === 'admin') render(); });
    } catch (e) { ADM.err = 'Хато ҳангоми боргирӣ'; }
  }
  function vAdmin() {
    if (!ACTV.admin) return '<h1>Панели маъмур</h1><div class="card"><p>Ин бахш танҳо барои соҳиби барнома аст.</p></div>';
    admSubscribe();
    if (!ADM.list) return '<h1>Панели маъмур</h1><div class="card"><p class="muted">' + esc(ADM.err || 'Боргирӣ…') + '</p></div>';
    const t = dayKey(today()), wk = []; for (let d = today() - 6; d <= today(); d++) wk.push(dayKey(d));
    const rows = ADM.list.slice().sort((a, b) => (b.last || 0) - (a.last || 0));
    const sumToday = rows.reduce((s, r) => s + ((r.days || {})[t] || 0), 0);
    const activeToday = rows.filter(r => ((r.days || {})[t] || 0) > 0 || (r.last && dayNum(r.last) === today())).length;
    const total = rows.reduce((s, r) => s + (r.total || 0), 0);
    let x = '<div class="row between"><h1 style="margin:0">🛡 Панели маъмур</h1><button class="btn sm" data-act="tab" data-arg="stats">← Бозгашт</button></div><p class="small muted">Танҳо шумо (соҳиби саҳифа) инро мебинед. Маълумот ҳангоми истифода худкор нав мешавад.</p>' +
      '<div class="grid3"><div class="stat"><span>Корбарон</span><b>' + rows.length + '</b></div><div class="stat"><span>Имрӯз фаъол</span><b>' + activeToday + '</b></div><div class="stat"><span>Вақт имрӯз</span><b style="font-size:1.15rem">' + fmtDur(sumToday) + '</b></div></div>' +
      '<p class="small muted" style="margin:10px 0 14px">Вақти умумии ҳамаи корбарон: <b>' + fmtDur(total) + '</b></p>';
    x += '<div class="card"><h2>Корбарон</h2>' + (rows.length ? '' : '<p class="muted">Ҳоло касе ворид нашудааст.</p>');
    rows.forEach(r => {
      const accts = Object.values(r.accts || {});
      const nm = accts.map(a => a.name).filter(Boolean).join(', ') || 'Корбар';
      const em = accts.map(a => a.email).filter(Boolean).join(', ');
      const w = wk.map(k => (r.days || {})[k] || 0), mx = Math.max(60, ...w);
      x += '<div class="list-item"><div class="row between" style="align-items:flex-start"><div><b>' + esc(nm) + '</b>' + (r.uid === Store.uid ? ' <span class="pill">шумо</span>' : '') + '<br><span class="small muted">' + esc(em) + ' · <span data-uid="' + esc(r.uid) + '"></span></span></div>' +
        '<span class="pill ' + (r.last && Date.now() - r.last < 600000 ? 'ok' : '') + '">' + (r.last && Date.now() - r.last < 600000 ? '● ҳозир онлайн' : 'охирин: ' + (r.last ? fmtDate(r.last) : '—')) + '</span></div>' +
        '<div class="grid3" style="margin-top:10px"><div><span class="small muted">Имрӯз</span><br><b>' + fmtDur((r.days || {})[t]) + '</b></div><div><span class="small muted">Ҳамагӣ</span><br><b>' + fmtDur(r.total) + '</b></div><div><span class="small muted">Воридшавӣ / ҷавоб</span><br><b>' + (r.sessions || 0) + ' / ' + (r.answers || 0) + '</b></div></div>' +
        '<div class="chart" style="height:44px;margin-top:10px" title="7 рӯзи охир">' + w.map((v, i) => '<div style="height:' + Math.round(v / mx * 100) + '%" title="' + wk[i] + ': ' + fmtDur(v) + '"></div>').join('') + '</div>' +
        '<p class="small muted" style="margin:6px 0 0">Аввалин ворид: ' + (r.first ? fmtDate(r.first) : '—') + '</p></div>';
    });
    x += '</div><div class="card small muted">Вақт танҳо вақте ҳисоб мешавад, ки саҳифа кушода аст ва корбар дар 5 дақиқаи охир амале кардааст. Ҷавобҳо, пешрафт ва паролҳои корбарон хусусӣ мемонанд — маъмур онҳоро намебинад.</div>';
    afterFns.push(async () => {
      if (!CAP.user || !CAP.user.profiles) return;
      try { const ids = rows.map(r => r.uid).filter(Boolean); const ps = await CAP.user.profiles(ids); document.querySelectorAll('[data-uid]').forEach(el => { const p = ps && ps[el.dataset.uid]; el.textContent = p && p.name ? 'Claude: ' + p.name : ''; }); } catch (e) { }
    });
    return x;
  }

  // ================= ҳолат =================
  let acct = null; // ҳисоби ҷорӣ
  let me = null;   // пешрафти ҷорӣ
  let SET = {};    // танзимот (дар хотир доштан)
  const S = { tab: 'home', auth: 'login', authEmail: '', practice: null, test: null, quiz: null, list: { q: '', scope: 'all', open: {} }, timer: null, listen: null };
  const app = $('#app');
  function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }
  function blankProgress() { return { goal: 20, cards: {}, daily: {}, history: [], fav: [], best: {}, xp: 0, examDate: '', last: Date.now(), rem: { mode: 'interval', every: 3, from: '09:00', to: '21:00', times: '09:00, 13:00, 18:00, 21:00', notify: false } }; }
  function saveMe() { if (me.history.length > 300) me.history = me.history.slice(-300); Store.saveProgress(acct.id, me); }

  // ================= такрори фосилавӣ =================
  const INT = [0, 1, 2, 4, 8, 16, 32];
  function card(id) { return me.cards[id] || { b: 0, due: 0, r: 0, w: 0, lw: false }; }
  function bump(ok) { me.last = Date.now(); ACTV.ans++; const k = today(); me.daily[k] = (me.daily[k] || 0) + 1; if (ok) me.xp = (me.xp || 0) + 10; else me.xp = (me.xp || 0) + 2; }
  function grade(id, g) {
    const c = Object.assign({}, card(id)), t = today();
    if (g === 0) { c.b = 1; c.due = t; c.w++; c.lw = true; }
    else if (g === 1) { c.b = Math.max(1, c.b); c.due = t + 1; c.r++; c.lw = false; }
    else { c.b = Math.min((c.b || 0) + 1, 6); c.due = t + INT[c.b]; c.r++; c.lw = false; }
    me.cards[id] = c; bump(g > 0); saveMe();
  }
  function markResult(id, ok) {
    const c = Object.assign({}, card(id)), t = today();
    if (ok) { c.r++; c.lw = false; if (!c.b) { c.b = 1; c.due = t + 1; } } else { c.w++; c.lw = true; c.b = 1; c.due = t; }
    me.cards[id] = c; bump(ok); saveMe();
  }
  const level = id => { const b = card(id).b || 0; return b >= 4 ? 'learned' : b >= 1 ? 'learning' : 'new'; };
  function streak() { let s = 0, d = today(); const g = me.goal || 20; if ((me.daily[d] || 0) < g) d--; while ((me.daily[d] || 0) >= g) { s++; d--; } return s; }
  const dueList = pool => { const t = today(); return pool.filter(q => { const c = card(q.id); return c.b > 0 && c.due <= t; }); };
  const lvl = () => Math.floor((me.xp || 0) / 500) + 1;

  function scopeOptions(sel) {
    const o = [['all', 'Ҳамаи саволҳо (' + QS.length + ')']];
    SETS.forEach(s => o.push(['set:' + s.id, s.name + ' (' + QS.filter(q => q.set === s.id).length + ')']));
    CATS.forEach(c => o.push(['cat:' + c, '— ' + c + ' (' + QS.filter(q => q.cat === c).length + ')']));
    o.push(['wrong', 'Танҳо хатоҳоям'], ['fav', 'Танҳо ситорадорҳо ★'], ['new', 'Танҳо саволҳои нав']);
    return o.map(([v, t]) => '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
  }
  function scopePool(s) {
    if (!s || s === 'all') return QS.slice();
    if (s.indexOf('set:') === 0) return QS.filter(q => q.set === s.slice(4));
    if (s.indexOf('cat:') === 0) return QS.filter(q => q.cat === s.slice(4));
    if (s === 'wrong') return QS.filter(q => card(q.id).lw || card(q.id).w > card(q.id).r);
    if (s === 'fav') return QS.filter(q => me.fav.indexOf(q.id) >= 0);
    if (s === 'new') return QS.filter(q => !card(q.id).b);
    return QS.slice();
  }

  // ================= воридшавӣ =================
  const pwField = (id, ph, ac) => '<div class="pw"><input id="' + id + '" type="password" autocomplete="' + ac + '" placeholder="' + esc(ph || '') + '" required><button type="button" data-act="pw-toggle" data-arg="' + id + '" aria-label="Паролро нишон додан">' + I.eye + '</button></div>';
  function authArt() {
    return '<div class="auth-art"><div class="brandmark"><img src="icon.svg" width="44" height="44" alt=""><span style="font-size:1.3rem">Озмун</span></div>' +
      '<h1>Ба озмун ҳар рӯз 20 дақиқа омода шавед</h1><p style="margin:0;opacity:.9">' + QS.length + ' савол аз рӯйхати расмӣ ва «Моҳир» — бо машқ, тест ва викторина.</p>' +
      '<ul><li><b>1</b><span>Флешкортҳо бо такрори фосилавӣ: саволҳои душвор зудтар бармегарданд</span></li><li><b>2</b><span>Ҷавобро бо овоз гӯед — сунъӣ интеллект дурустиашро месанҷад</span></li><li><b>3</b><span>Тестҳо, имтиҳони озмоишӣ ва ҳисоби рӯзҳо то озмун</span></li></ul></div>';
  }
  function renderAuth() {
    const m = S.auth; let f = '';
    const rememberOn = SET.rememberDefault !== false;
    if (m === 'login' || m === 'register') {
      f = '<div class="seg"><button data-act="auth-mode" data-arg="login" class="' + (m === 'login' ? 'on' : '') + '">Ворид шудан</button><button data-act="auth-mode" data-arg="register" class="' + (m === 'register' ? 'on' : '') + '">Ҳисоби нав</button></div>';
    }
    if (m === 'login') {
      f += '<form id="f-login" novalidate><label for="le">Почтаи электронӣ</label><input id="le" type="email" autocomplete="username" inputmode="email" placeholder="name@mail.com" value="' + esc(S.authEmail || SET.lastEmail || '') + '" required>' +
        '<label for="lp">Парол</label>' + pwField('lp', '', 'current-password') +
        '<div class="row between"><label class="check"><input id="lr" type="checkbox"' + (rememberOn ? ' checked' : '') + '> Маро дар хотир дор</label><button type="button" class="linkbtn" data-act="auth-mode" data-arg="forgot">Паролро фаромӯш кардед?</button></div>' +
        '<button class="btn primary block" style="margin-top:14px" type="submit">Ворид шудан</button></form>' +
        (Store.claudeEmail && !S.authEmail && !SET.lastEmail ? '<p class="small muted center" style="margin:12px 0 0">Почтаи шумо дар Claude: <button class="linkbtn" data-act="use-claude-email">' + esc(Store.claudeEmail) + '</button></p>' : '');
    } else if (m === 'register') {
      f += '<form id="f-reg" novalidate><label for="rn">Ном</label><input id="rn" type="text" autocomplete="name" maxlength="40" required>' +
        '<label for="re">Почтаи электронӣ</label><input id="re" type="email" autocomplete="username" inputmode="email" placeholder="name@mail.com" value="' + esc(S.authEmail || Store.claudeEmail || '') + '" required>' +
        '<label for="rp">Парол (на камтар аз 6 аломат)</label>' + pwField('rp', '', 'new-password') +
        '<label for="rp2">Паролро такрор кунед</label>' + pwField('rp2', '', 'new-password') +
        '<label for="rg">Ҳадафи рӯз</label><select id="rg"><option>10</option><option selected>20</option><option>30</option><option>50</option></select>' +
        '<label class="check"><input id="rr" type="checkbox" checked> Маро дар хотир дор</label>' +
        '<button class="btn primary block" style="margin-top:14px" type="submit">Сохтани ҳисоб</button></form>';
    } else if (m === 'forgot') {
      f = '<h2>Барқарор кардани парол</h2><p class="muted small">Почтаи худро нависед. Агар ин ҳамон почтаест, ки бо он ба Claude ворид шудаед, пароли навро фавран гузошта метавонед. Вагарна рамзи барқароркуниро, ки ҳангоми сохтани ҳисоб гирифтед, истифода баред.</p>' +
        '<form id="f-forgot" novalidate><label for="fe">Почтаи электронӣ</label><input id="fe" type="email" inputmode="email" value="' + esc(S.authEmail || SET.lastEmail || '') + '" required>' +
        '<div id="fstep"></div><button class="btn primary block" style="margin-top:14px" type="submit" id="fsub">Давом</button></form>' +
        '<button class="btn ghost block" data-act="auth-mode" data-arg="login" style="margin-top:6px">← Бозгашт ба воридшавӣ</button>';
    }
    const note = Store.mode === 'cloud' ? '🔒 Ҳисоб ва пешрафт дар фазои хусусии шумо дар Claude нигоҳ дошта мешаванд ва дар ҳамаи дастгоҳҳо дастрасанд. Маъмури барнома танҳо номи ҳисоб, почта ва вақти истифодаро мебинад.' : 'Ҳисоб ва пешрафт дар ҳамин браузер нигоҳ дошта мешаванд.';
    app.innerHTML = '<div class="auth">' + authArt() + '<div class="auth-form"><div class="card">' + f + '<p class="small muted" style="margin:16px 0 0">' + note + '</p></div></div></div>';
    bindAuth();
  }
  async function findAccount(email) { const list = await Store.accounts(); email = email.toLowerCase(); return list.find(a => (a.email || '').toLowerCase() === email) || null; }
  function bindAuth() {
    const fl = $('#f-login');
    if (fl) fl.onsubmit = async e => {
      e.preventDefault();
      const email = $('#le').value.trim(), pw = $('#lp').value;
      if (!validEmail(email)) return toast('Почтаи электрониро дуруст нависед');
      if (!pw) return toast('Паролро нависед');
      const a = await findAccount(email);
      if (!a) { S.authEmail = email; return toast('Бо ин почта ҳисоб нест — «Ҳисоби нав» созед'); }
      if ((await hashPw(pw, a.salt)) !== a.pwHash) { $('#lp').value = ''; return toast('Парол нодуруст аст'); }
      await startSession(a, $('#lr').checked);
    };
    const fr = $('#f-reg');
    if (fr) fr.onsubmit = async e => {
      e.preventDefault();
      const name = $('#rn').value.trim(), email = $('#re').value.trim(), p1 = $('#rp').value, p2 = $('#rp2').value;
      if (!name) return toast('Номро нависед');
      if (!validEmail(email)) return toast('Почтаи электрониро дуруст нависед');
      if (p1.length < 6) return toast('Парол бояд на камтар аз 6 аломат бошад');
      if (p1 !== p2) return toast('Паролҳо мувофиқ нестанд');
      if (await findAccount(email)) return toast('Ин почта аллакай ҳисоб дорад — ворид шавед');
      const salt = rid(), code = recoveryCode(), rsalt = rid();
      const a = { kind: 'acct', id: 'u' + rid(), name, email, salt, pwHash: await hashPw(p1, salt), rsalt, recHash: await hashPw(code.replace('-', ''), rsalt), created: Date.now() };
      await Store.saveAccount(a);
      const p = blankProgress(); p.goal = parseInt($('#rg').value, 10);
      migrateOld(p);
      Store.saveProgress(a.id, p);
      const remember = $('#rr').checked;
      showRecovery(code, async () => { await startSession(a, remember, p); toast('Хуш омадед, ' + name + '!'); });
    };
    const ff = $('#f-forgot');
    if (ff) {
      let found = null, stage = 'email';
      ff.onsubmit = async e => {
        e.preventDefault();
        if (stage === 'email') {
          const email = $('#fe').value.trim();
          if (!validEmail(email)) return toast('Почтаи электрониро дуруст нависед');
          found = await findAccount(email);
          if (!found) return toast('Бо ин почта ҳисоб ёфт нашуд');
          const viaClaude = Store.claudeEmail && Store.claudeEmail.toLowerCase() === email.toLowerCase();
          $('#fe').readOnly = true; stage = 'reset';
          $('#fstep').innerHTML = (viaClaude ? '<p class="small" style="margin:12px 0 0">✅ Шумо бо ҳамин почта ба Claude ворид шудаед — тасдиқ шуд.</p>'
            : '<label for="fc">Рамзи барқароркунӣ (масалан ABCD-1234)</label><input id="fc" type="text" autocomplete="one-time-code" style="text-transform:uppercase" required>') +
            '<label for="fp">Пароли нав</label>' + pwField('fp', '', 'new-password') + '<label for="fp2">Такрори пароли нав</label>' + pwField('fp2', '', 'new-password');
          $('#fsub').textContent = 'Гузоштани пароли нав';
          found._viaClaude = viaClaude;
          return;
        }
        const p1 = $('#fp').value, p2 = $('#fp2').value;
        if (!found._viaClaude) {
          const c = ($('#fc').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          if ((await hashPw(c, found.rsalt)) !== found.recHash) return toast('Рамзи барқароркунӣ нодуруст аст');
        }
        if (p1.length < 6) return toast('Парол бояд на камтар аз 6 аломат бошад');
        if (p1 !== p2) return toast('Паролҳо мувофиқ нестанд');
        const a = Object.assign({}, found); delete a._viaClaude;
        a.salt = rid(); a.pwHash = await hashPw(p1, a.salt);
        await Store.saveAccount(a);
        S.authEmail = a.email; S.auth = 'login'; renderAuth(); toast('Пароли нав гузошта шуд — ворид шавед');
      };
    }
  }
  function showRecovery(code, next) {
    modal('<h2>Рамзи барқароркунӣ</h2><p class="small">Агар паролро фаромӯш кунед, бо ин рамз пароли нав гузошта метавонед. Онро нависед ё нусха гиред — дубора нишон дода намешавад.</p><div class="code">' + esc(code) + '</div><div class="row" style="justify-content:flex-end"><button class="btn" data-copy>Нусха гирифтан</button><button class="btn primary" data-ok>Навиштам, давом</button></div>', (d, close) => {
      d.querySelector('[data-copy]').onclick = () => { try { navigator.clipboard.writeText(code).then(() => toast('Нусха гирифта шуд'), () => toast('Рамзро дастӣ нависед')); } catch (e) { toast('Рамзро дастӣ нависед'); } };
      d.querySelector('[data-ok]').onclick = () => { close(); next(); };
    });
  }
  function migrateOld(p) { // пешрафти профили PIN-и қаблӣ (версияи 1)
    const old = lget('ozmun.v1', null); if (!old || !old.profiles) return;
    const pr = Object.values(old.profiles).sort((a, b) => Object.keys(b.cards || {}).length - Object.keys(a.cards || {}).length)[0];
    if (!pr || !Object.keys(pr.cards || {}).length) return;
    Object.assign(p, { cards: pr.cards || {}, daily: pr.daily || {}, history: pr.history || [], fav: pr.fav || [], best: pr.best || {} });
    toast('Пешрафти қаблии шумо ба ҳисоби нав илова шуд');
  }
  async function startSession(a, remember, preloaded) {
    acct = a;
    let p = preloaded || null;
    if (!p) { try { p = await Store.loadProgress(a.id); } catch (e) { p = null; } }
    if (!p) p = lget('ozmun.backup.' + a.id, null) || blankProgress();
    me = Object.assign(blankProgress(), p); if (!me.rem || typeof me.rem !== 'object') me.rem = blankProgress().rem;
    SET.lastEmail = a.email; SET.remember = remember ? a.id : null; SET.rememberDefault = remember;
    await Store.saveSettings(SET);
    lset('ozmun.remember', remember ? a.id : null);
    S.tab = 'home'; render(); preloadCaps(); actStart();
  }
  async function logout() {
    stopTimer(); stopListen(); await actFlush(); ACTV.ready = false; await Store.flush();
    SET.remember = null; await Store.saveSettings(SET); lset('ozmun.remember', null);
    acct = null; me = null; S.practice = S.test = S.quiz = null; S.auth = 'login'; S.authEmail = '';
    renderAuth();
  }

  // ================= қолаб =================
  const TABS = [['home', 'home', 'Асосӣ'], ['practice', 'cards', 'Машқ'], ['test', 'test', 'Тест'], ['quiz', 'bolt', 'Викторина'], ['list', 'book', 'Рӯйхат'], ['stats', 'chart', 'Пешрафт']];
  function shell(inner) {
    const s = streak();
    return '<div class="topbar"><div class="in"><div class="brandmark"><img src="icon.svg" width="32" height="32" alt=""><span>Озмун</span></div><div class="who">' +
      (s ? '<span class="chip fire" title="Рӯзҳои пай дар пай">🔥 ' + s + '</span>' : '') + '<span class="chip" title="Сатҳ">⭐ ' + lvl() + '</span>' + (ACTV.admin ? '<button class="chip" style="border:0" data-act="tab" data-arg="admin" title="Панели маъмур">🛡</button>' : '') +
      '<button class="avatar" data-act="tab" data-arg="stats" title="' + esc(acct.name) + '">' + esc((acct.name || '?')[0]).toUpperCase() + '</button></div></div></div>' +
      '<div class="wrap">' + inner + '</div>' +
      '<nav class="tabs"><div class="in">' + TABS.map(t => '<button data-act="tab" data-arg="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + I[t[1]] + '<span>' + t[2] + '</span></button>').join('') + '</div></nav>';
  }
  let afterFns = [];
  function render() {
    if (!acct) return renderAuth();
    const f = { home: vHome, practice: vPractice, test: vTest, quiz: vQuiz, list: vList, stats: vStats, admin: vAdmin }[S.tab] || vHome;
    app.innerHTML = shell(f());
    const fs = afterFns; afterFns = []; fs.forEach(fn => fn());
  }

  // ================= ёдраскунӣ =================
  const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t).trim()); return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : null; };
  const fromMin = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  function remTimes() {
    const r = me.rem || {}; let out = [];
    if (r.mode === 'times') out = String(r.times || '').split(/[,\s;]+/).map(toMin).filter(v => v != null);
    else { const a = toMin(r.from), b = toMin(r.to), e = Math.max(1, +r.every || 3) * 60; if (a != null && b != null) for (let m = a; m <= b; m += e) out.push(m); }
    return Array.from(new Set(out)).sort((x, y) => x - y).slice(0, 24);
  }
  function dueReminder() { // охирин вақти гузаштаи имрӯза, ки баъд аз он машқ нашудааст
    const ts = remTimes(); if (!ts.length) return null;
    const now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
    const past = ts.filter(m => m <= nm).pop(); if (past == null) return null;
    const at = new Date(now); at.setHours(Math.floor(past / 60), past % 60, 0, 0);
    return (me.last || 0) < at.getTime() ? fromMin(past) : null;
  }
  function buildIcs() {
    const ts = remTimes(), d = new Date(), pad = n => String(n).padStart(2, '0');
    const ymd = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const until = me.examDate ? ';UNTIL=' + me.examDate.replace(/-/g, '') + 'T235959' : '';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ozmun//Practice reminders//TG', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Озмун — машқ'];
    ts.forEach(m => {
      const hm = fromMin(m).replace(':', '');
      L.push('BEGIN:VEVENT', 'UID:ozmun-' + hm + '-' + acct.id + '@ozmun', 'DTSTAMP:' + stamp, 'DTSTART:' + ymd + 'T' + hm + '00', 'DURATION:PT15M', 'RRULE:FREQ=DAILY' + until,
        'SUMMARY:📚 Озмун: вақти машқ', 'DESCRIPTION:' + (me.goal || 20) + ' саволро такрор кунед: ' + APP_URL, 'URL:' + APP_URL,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Озмун: вақти машқ!', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
  }
  async function saveFile(filename, text, mime) {
    if (!ON_GH) {
      const dl = CAP.dl || (CAP.dl = await useCap('downloads', 8000));
      if (dl) { try { await dl.save({ filename, data: new Blob([text], { type: mime }) }); return true; } catch (e) { if (e && (e.code === 'declined' || e.code === 'cancelled')) return false; } }
    }
    try { const url = URL.createObjectURL(new Blob([text], { type: mime })); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); return true; } catch (e) { return false; }
  }
  // огоҳиномаи браузер — танҳо вақте ки барнома кушода аст
  let lastNotified = '';
  setInterval(() => {
    if (!me || !me.rem || !me.rem.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date(), key = dayKey(today()) + ' ' + fromMin(now.getHours() * 60 + now.getMinutes());
    if (lastNotified === key || remTimes().indexOf(now.getHours() * 60 + now.getMinutes()) < 0) return;
    lastNotified = key;
    const body = 'Вақти машқ! Имрӯз ' + (me.daily[today()] || 0) + '/' + (me.goal || 20) + ' савол.';
    (navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration() : Promise.resolve(null))
      .then(reg => reg ? reg.showNotification('📚 Озмун', { body, icon: 'icon-192.png', tag: 'ozmun' }) : new Notification('📚 Озмун', { body })).catch(() => { try { new Notification('📚 Озмун', { body }); } catch (e) { } });
  }, 20000);
  let lastDue = null;
  setInterval(() => { if (!me || S.tab !== 'home') return; const d = dueReminder(); if (d !== lastDue) { lastDue = d; const ae = document.activeElement; if (!ae || !/INPUT|TEXTAREA|SELECT/.test(ae.tagName)) render(); } }, 60000);
  function vReminders() {
    const r = me.rem, ts = remTimes();
    const canNotify = 'Notification' in window;
    return '<div class="card" id="rem"><h2>⏰ Ёдраскунӣ</h2><p class="small muted" style="margin-top:0">Вақтҳои машқро худатон интихоб кунед. Дар асосӣ ҳангоми расидани вақт хабар пайдо мешавад, ва онҳоро ба тақвими телефон ҳамчун занг (alarm) илова кардан мумкин аст.</p>' +
      '<div class="seg" style="max-width:420px"><button data-act="rem-mode" data-arg="interval" class="' + (r.mode !== 'times' ? 'on' : '') + '">Ҳар чанд соат</button><button data-act="rem-mode" data-arg="times" class="' + (r.mode === 'times' ? 'on' : '') + '">Вақтҳои дақиқ</button></div>' +
      (r.mode === 'times' ? '<label for="rt">Вақтҳо (бо вергул)</label><input id="rt" type="text" inputmode="numeric" value="' + esc(r.times) + '" placeholder="09:00, 13:00, 18:00">'
        : '<div class="grid3"><div><label for="re2">Ҳар</label><select id="re2">' + [1, 2, 3, 4].map(v => '<option value="' + v + '"' + (+r.every === v ? ' selected' : '') + '>' + v + ' соат</option>').join('') + '</select></div><div><label for="rf">Аз</label><input id="rf" type="time" value="' + esc(r.from) + '"></div><div><label for="rto">То</label><input id="rto" type="time" value="' + esc(r.to) + '"></div></div>') +
      '<p class="small" style="margin:12px 0 0"><b>Ҳар рӯз:</b> ' + (ts.length ? ts.map(fromMin).join(' · ') : '<span class="muted">вақт интихоб нашудааст</span>') + '</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn primary" data-act="rem-ics"' + (ts.length ? '' : ' disabled') + '>📅 Ба тақвими телефон илова кунед</button>' +
      (canNotify ? '<label class="check" style="margin:0"><input id="rn2" type="checkbox"' + (r.notify ? ' checked' : '') + '> Огоҳинома дар браузер</label>' : '') + '</div>' +
      '<p class="small muted" style="margin:10px 0 0">Тақвим: файлро кушоед ва «Илова» / «Add all»-ро пахш кунед — телефон дар ҳамин вақтҳо ҳар рӯз занг мезанад' + (me.examDate ? ' то санаи озмун' : '') + '. Огоҳиномаи браузер танҳо вақте кор мекунад, ки барнома кушода аст.</p></div>';
  }
  function vInstall() {
    const ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/i.test(ua), android = /Android/i.test(ua);
    const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    if (standalone) return '';
    const and = '<li><b>Android (Chrome):</b> <a href="' + GH_URL + '">' + GH_URL.replace('https://', '') + '</a>-ро кушоед → ⋮ (се нуқта) → «Насб кардани барнома» / «Add to Home screen».</li>';
    const iph = '<li><b>iPhone (Safari):</b> ҳамин суроғаро дар Safari кушоед → тугмаи «Мубодила» ⬆ → «Ба экрани асосӣ» / «Add to Home Screen».</li>';
    return '<div class="card"><h2>📱 Насб дар телефон</h2>' + (installEvt ? '<button class="btn primary" data-act="install">Насб кардан дар ин дастгоҳ</button>' : '') +
      '<ol style="padding-left:20px;margin:10px 0 0">' + (ios ? iph + and : and + iph) + '<li><b>Бо ҳамаи имкониятҳо (AI ва овоз):</b> барномаи Claude-ро дар телефон кушоед — ин саҳифа дар бахши Artifacts ҳаст.</li></ol>' +
      (!ON_GH ? '<p class="small muted" style="margin:10px 0 0">Версияи GitHub пешрафтро дар худи телефон нигоҳ медорад; версияи Claude дар ҳамаи дастгоҳҳо ҳамоҳанг аст.</p>' : '') + '</div>';
  }

  // ================= Асосӣ =================
  function ring(pct, label, sub) {
    const r = 50, c = 2 * Math.PI * r;
    return '<div class="ring"><svg viewBox="0 0 118 118"><circle cx="59" cy="59" r="' + r + '" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="12"/><circle cx="59" cy="59" r="' + r + '" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.min(1, pct))).toFixed(1) + '"/></svg><b>' + label + '<small>' + sub + '</small></b></div>';
  }
  function plan() {
    if (!me.examDate) return null;
    const ex = Math.floor(new Date(me.examDate + 'T00:00:00Z').getTime() / DAY);
    const left = ex - today();
    const notLearned = QS.filter(q => level(q.id) !== 'learned').length;
    return { left, notLearned, perDay: left > 0 ? Math.ceil(notLearned / left) : notLearned };
  }
  function vHome() {
    const t = today(), done = me.daily[t] || 0, goal = me.goal || 20;
    const due = dueList(QS).length;
    const learned = QS.filter(q => level(q.id) === 'learned').length, learning = QS.filter(q => level(q.id) === 'learning').length;
    const h = new Date().getHours(); const hi = h < 12 ? 'Субҳ ба хайр' : h < 18 ? 'Рӯз ба хайр' : 'Шом ба хайр';
    const P = plan();
    const dr = dueReminder();
    let x = (dr ? '<div class="card" style="border-color:var(--accent);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><b>⏰ Вақти машқ (' + dr + ') расид!</b><button class="btn primary sm" data-act="start-daily">Ҳозир оғоз</button></div>' : '') + '<section class="hero"><div><p>' + hi + ',</p><h1>' + esc(acct.name) + '</h1><p>' +
      (done >= goal ? 'Ҳадафи имрӯза иҷро шуд — офарин! Метавонед боз машқ кунед.' : 'Имрӯз боз ' + (goal - done) + ' савол то ҳадаф. Такрор лозим: ' + due + '.') + '</p>' +
      '<button class="btn primary" data-act="start-daily">▶ Машқи имрӯза</button></div>' + ring(done / goal, done + '/' + goal, 'имрӯз') + '</section>';
    x += '<div class="grid3"><div class="stat"><span>Ёд гирифта</span><b style="color:var(--ok)">' + learned + '</b></div><div class="stat"><span>Дар омӯзиш</span><b style="color:var(--warn)">' + learning + '</b></div><div class="stat"><span>Нав</span><b>' + (QS.length - learned - learning) + '</b></div></div>';
    x += '<div class="bar ok" style="margin:12px 0 18px" title="Ёд гирифта"><i style="width:' + Math.round(learned / QS.length * 100) + '%"></i></div>';
    x += '<div class="card"><div class="row between"><h2 style="margin:0">Тақвими озмун</h2>' + (P ? '<span class="pill ' + (P.left <= 7 ? 'bad' : 'warn') + '">' + (P.left > 0 ? P.left + ' рӯз монд' : P.left === 0 ? 'Имрӯз!' : 'гузашт') + '</span>' : '') + '</div>' +
      (P ? (P.left > 0 ? '<p style="margin:10px 0 0">Барои ёд гирифтани ' + P.notLearned + ' саволи боқимонда ҳар рӯз тақрибан <b>' + P.perDay + '</b> савол лозим аст.' + (P.perDay > goal ? ' <button class="linkbtn" data-act="set-goal" data-arg="' + Math.min(80, P.perDay) + '">Ҳадафро ' + Math.min(80, P.perDay) + ' гузоред</button>' : '') + '</p>' : '<p style="margin:10px 0 0">Барори кор дар озмун! 🍀</p>')
        : '<p class="muted" style="margin:10px 0">Санаи озмунро гузоред — барнома ҳисоб мекунад, ки ҳар рӯз чанд савол ёд гиред.</p><div class="row" style="flex-wrap:nowrap"><input id="exd" type="date"><button class="btn" data-act="save-exam">Сабт</button></div>') + '</div>';
    x += '<div class="card"><h2>Зуд оғоз</h2><div class="grid2"><button class="btn" data-act="quick-test">📝 Тести 20 савол</button><button class="btn" data-act="quick-mock">🎓 Имтиҳони озмоишӣ</button><button class="btn" data-act="quick-quiz">⚡ Рост ё нодуруст</button><button class="btn" data-act="quick-wrong">🔁 Такрори хатоҳо</button><button class="btn" data-act="quick-gap">🧩 Ҷойи холӣ</button><button class="btn" data-act="quick-listen">🎧 Гӯш кардан</button></div></div>';
    const qd = QS[(t * 7) % QS.length];
    x += '<div class="card qcard"><div class="row between"><h2 style="margin:0">Саволи рӯз</h2><span class="pill">' + esc(qd.setName) + ' №' + esc(qd.n) + '</span></div><p class="qtext">' + esc(qd.q) + '</p>' +
      '<details><summary class="btn sm" style="display:inline-block">Ҷавобро нишон диҳед</summary><div class="answer">' + esc(qd.a) + '</div></details></div>';
    x += '<div class="card"><h2>Чӣ тавр беҳтар ёд гирифтан</h2><div class="tip"><b class="n">1</b><p style="margin:0 0 10px">Ҳар рӯз «Машқ»-и имрӯзаро анҷом диҳед: барнома саволи душворро пагоҳ, саволи хубро баъд аз 2, 4, 8, 16 рӯз бармегардонад.</p></div><div class="tip"><b class="n">2</b><p style="margin:0 0 10px">Ҷавобро аввал бо овоз ё навишта гӯед, баъд «Санҷиш бо AI»-ро пахш кунед — ёддошт бо фаъол ҷавоб додан мустаҳкам мешавад.</p></div><div class="tip"><b class="n">3</b><p style="margin:0">Ҳафтае як маротиба «Имтиҳони озмоишӣ» супоред ва мавзӯъҳои заифро дар «Пешрафт» бинед.</p></div></div>';
    afterFns.push(() => { const e = $('#exd'); if (e) e.min = dayKey(today()); });
    return x;
  }

  // ================= Машқ =================
  function buildPractice(scope, size) {
    const pool = scopePool(scope);
    const due = shuffle(dueList(pool)).sort((a, b) => card(a.id).due - card(b.id).due);
    const fresh = pool.filter(q => !card(q.id).b);
    let queue = due.slice(0, size);
    if (queue.length < size) queue = queue.concat(fresh.slice(0, size - queue.length));
    if (queue.length < size && scope !== 'all') queue = queue.concat(shuffle(pool.filter(q => queue.indexOf(q) < 0)).slice(0, size - queue.length));
    return { scope, size, queue: queue.map(q => q.id), i: 0, shown: false, typed: '', retry: {}, stats: { k: 0, h: 0, d: 0 }, ai: null, aiBusy: false };
  }
  function vPractice() {
    const P = S.practice;
    if (S.listen) return vListen();
    if (!P) {
      const sc = S.lastScope || 'all';
      return '<h1>Машқ</h1><div class="card"><p class="muted" style="margin-top:0">Саволро хонед ё гӯш кунед, ҷавобро бо овоз ё навишта гӯед, баъд онро бо ҷавоби дуруст ё бо AI санҷед ва худатон баҳо диҳед.</p>' +
        '<label for="ps">Кадом саволҳо</label><select id="ps">' + scopeOptions(sc) + '</select>' +
        '<label for="pn">Миқдор</label><select id="pn"><option>10</option><option selected>20</option><option>30</option><option>50</option></select>' +
        '<div class="grid2" style="margin-top:16px"><button class="btn primary" data-act="practice-start">▶ Оғози машқ</button><button class="btn" data-act="listen-start">🎧 Танҳо гӯш кардан</button></div></div>' +
        '<div class="grid2"><div class="stat"><span>Такрор лозим имрӯз</span><b>' + dueList(QS).length + '</b></div><div class="stat"><span>Саволҳои нав</span><b>' + QS.filter(q => !card(q.id).b).length + '</b></div></div>';
    }
    if (P.i >= P.queue.length) {
      return '<h1>Машқ тамом шуд 🎉</h1><div class="card center"><div class="grid3"><div class="stat"><span>Медонам</span><b style="color:var(--ok)">' + P.stats.k + '</b></div><div class="stat"><span>Душвор</span><b style="color:var(--warn)">' + P.stats.h + '</b></div><div class="stat"><span>Намедонам</span><b style="color:var(--bad)">' + P.stats.d + '</b></div></div>' +
        '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" data-act="practice-again">Боз машқ</button><button class="btn" data-act="practice-reset">Танзимот</button></div></div>';
    }
    const q = BYID[P.queue[P.i]], c = card(q.id), fav = me.fav.indexOf(q.id) >= 0;
    let x = '<div class="row between"><h1 style="margin:0">Машқ</h1><span class="pill">' + (P.i + 1) + ' / ' + P.queue.length + '</span></div><div class="bar" style="margin:12px 0 14px"><i style="width:' + Math.round(P.i / P.queue.length * 100) + '%"></i></div>';
    x += '<div class="card qcard"><div class="row between"><span class="small muted">' + esc(q.setName) + ' · №' + esc(q.n) + ' · ' + esc(q.cat) + '</span><button class="star" data-act="fav" data-arg="' + q.id + '" aria-label="Ситора">' + (fav ? '★' : '☆') + '</button></div>' +
      (c.b ? '' : '<span class="pill warn">нав</span> ') + (c.lw ? '<span class="pill bad">қаблан хато</span>' : '') +
      '<p class="qtext">' + esc(q.q) + '</p>' +
      '<div class="tools"><button class="icon-btn" data-act="speak" data-arg="q">' + I.speaker + 'Гӯш кардани савол</button></div>';
    if (!P.shown) {
      x += '<textarea id="typed" placeholder="Ҷавоби худро нависед ё 🎤-ро пахш карда бо овоз гӯед">' + esc(P.typed) + '</textarea>' +
        '<div class="tools">' + (CAP.dict ? '<button class="icon-btn' + (DICT.on ? ' on' : '') + '" data-act="dictate" id="micbtn">' + (DICT.on ? I.stop + 'Қатъ' : I.mic + 'Бо овоз ҷавоб диҳед') + '</button>' : '') +
        (CAP.sample ? '<button class="icon-btn" data-act="ai-check">' + I.spark + 'Санҷиш бо AI</button>' : '') + '</div>' +
        '<p class="small muted" id="partial" style="min-height:1.2em;margin:0"></p>' +
        aiBlock(P) +
        '<button class="btn primary block" style="margin-top:10px" data-act="practice-show">Ҷавоби дурустро нишон диҳед</button><p class="kbd center">Пробел — нишон додан</p>';
    } else {
      x += '<div class="answer">' + esc(q.a) + '</div><div class="tools"><button class="icon-btn" data-act="speak" data-arg="a">' + I.speaker + 'Гӯш кардани ҷавоб</button>' +
        (CAP.sample && P.typed.trim() && !P.ai ? '<button class="icon-btn" data-act="ai-check">' + I.spark + 'Санҷиш бо AI</button>' : '') + '</div>';
      if (P.typed.trim() && !P.ai && !P.aiBusy) { const sc = similarity(P.typed, q.a); x += '<p class="small" style="margin:6px 0 0">Мувофиқати калимаҳои калидӣ: <span class="pill ' + (sc >= 60 ? 'ok' : sc >= 30 ? 'warn' : 'bad') + '">' + sc + '%</span></p>'; }
      x += aiBlock(P);
      const sug = P.ai ? (P.ai.score >= 80 ? 2 : P.ai.score >= 45 ? 1 : 0) : -1;
      x += '<p class="small muted" style="margin:16px 0 6px">Худатон баҳо диҳед' + (sug >= 0 ? ' (AI тавсия медиҳад: <b>' + ['Намедонам', 'Душвор', 'Медонам'][sug] + '</b>)' : '') + ':</p><div class="grid3"><button class="btn bad' + (sug === 0 ? ' hl' : '') + '" data-act="practice-grade" data-arg="0">Намедонам</button><button class="btn warn' + (sug === 1 ? ' hl' : '') + '" data-act="practice-grade" data-arg="1">Душвор</button><button class="btn ok' + (sug === 2 ? ' hl' : '') + '" data-act="practice-grade" data-arg="2">Медонам</button></div><p class="kbd center">Тугмаҳо: 1 · 2 · 3</p>';
    }
    x += '</div><button class="btn ghost sm" data-act="practice-reset">✕ Қатъ кардан</button>';
    afterFns.push(() => { const t = $('#typed'); if (t) t.oninput = () => { P.typed = t.value; }; });
    return x;
  }
  function aiBlock(P) {
    if (P.aiBusy) return '<div class="ai"><b>AI ҷавоби шуморо месанҷад…</b><p class="small muted" style="margin:4px 0 0" id="aistream"></p></div>';
    if (!P.ai) return '';
    const a = P.ai, cls = a.score >= 80 ? 'ok' : a.score >= 45 ? 'warn' : 'bad';
    return '<div class="ai"><div class="row between"><b>Хулосаи AI</b><span class="pill ' + cls + '">' + a.score + '% · ' + esc(a.verdict || '') + '</span></div>' +
      (a.feedback ? '<p style="margin:8px 0 0">' + esc(a.feedback) + '</p>' : '') +
      (a.missing && a.missing.length ? '<p class="small" style="margin:8px 0 0"><b>Чӣ намонд:</b> ' + a.missing.map(esc).join('; ') + '</p>' : '') + '</div>';
  }
  function similarity(typed, ans) {
    const key = w => w.length >= 4 || /\d/.test(w);
    const aw = Array.from(new Set(norm(ans).split(' ').filter(key))); if (!aw.length) return 0;
    const tw = norm(typed).split(' ');
    const hit = aw.filter(w => tw.some(t => t === w || (t.length >= 4 && w.length >= 4 && (t.indexOf(w.slice(0, 5)) === 0 || w.indexOf(t.slice(0, 5)) === 0)))).length;
    return Math.round(hit / aw.length * 100);
  }
  async function aiCheck() {
    const P = S.practice; if (!P || P.aiBusy) return;
    const t = $('#typed'); if (t) P.typed = t.value;
    if (!P.typed.trim()) return toast('Аввал ҷавобро нависед ё бо овоз гӯед');
    const q = BYID[P.queue[P.i]];
    const sample = CAP.sample; if (!sample) return toast('Санҷиш бо AI дар ин ҷо дастрас нест');
    P.aiBusy = true; render();
    const prompt = 'Ту имтиҳонгири озмуни хизмати давлатии Тоҷикистон ҳастӣ. Ҷавоби довталабро бо ҷавоби намунавӣ муқоиса кун. Маъноро баҳо деҳ, на калимаҳоро: ҷавоби бо калимаҳои дигар гуфташуда, ки ҳамаи далелҳои асосӣ (санаҳо, рақамҳо, номҳо, моддаҳо) дорад, дуруст аст. Ҷавоби довталаб метавонад аз нутқ табдил ёфта бошад ва хатоҳои имлоӣ дошта бошад — онҳоро ба ҳисоб нагир.\n\n' +
      'САВОЛ: ' + q.q + '\nҶАВОБИ НАМУНАВӢ: ' + q.a + '\nҶАВОБИ ДОВТАЛАБ: ' + P.typed.trim() + '\n\n' +
      'Танҳо JSON баргардон, бе матни дигар: {"score": рақами 0-100, "verdict": "дуруст" ё "қисман дуруст" ё "нодуруст", "missing": [далелҳои асосии намондагӣ, ҳар кадом то 10 калима, ҳадди аксар 4], "feedback": "1-2 ҷумлаи кӯтоҳ бо забони тоҷикӣ"}';
    try {
      let txt = '';
      const r = await sample(prompt, { modelTier: 'quick', onText: ({ text }) => { txt = text; const el = $('#aistream'); if (el) el.textContent = ''; } });
      txt = (r && r.text) || txt;
      const m = txt.match(/\{[\s\S]*\}/); const v = JSON.parse(m ? m[0] : txt);
      P.ai = { score: Math.max(0, Math.min(100, Math.round(+v.score || 0))), verdict: String(v.verdict || ''), missing: Array.isArray(v.missing) ? v.missing.slice(0, 4).map(String) : [], feedback: String(v.feedback || '') };
      P.shown = true;
    } catch (e) {
      if (e && e.code === 'not_granted') { CAP.sample = null; toast('Санҷиш бо AI хомӯш аст'); }
      else if (e && e.code === 'rate_limited') toast('AI банд аст — каме баъдтар кӯшиш кунед');
      else toast('AI ҷавоб надод — бо ҷавоби дуруст худатон муқоиса кунед');
    }
    P.aiBusy = false; if (S.practice === P) render();
  }

  // ---- овоз: хондан ва гӯш кардан ----
  const DICT = { on: false, bound: false };
  async function preloadCaps() {
    const [sample, dict, tts] = await Promise.all([useCap('sample', 20000), useCap('dictation', 20000), useCap('tts', 20000)]);
    CAP.sample = sample || null; CAP.dict = dict || null; CAP.tts = tts || null;
    if (CAP.dict && !DICT.bound) {
      DICT.bound = true;
      try {
        CAP.dict.onPartial(({ text }) => { const p = $('#partial'); if (p) p.textContent = text ? '🎤 ' + text : ''; });
        CAP.dict.onFinal(({ text }) => { if (!S.practice || !text) return; const t = $('#typed'); const cur = t ? t.value : S.practice.typed; S.practice.typed = (cur ? cur.trim() + ' ' : '') + text.trim(); if (t) t.value = S.practice.typed; const p = $('#partial'); if (p) p.textContent = ''; });
        CAP.dict.onState(({ state }) => { DICT.on = state === 'listening'; const b = $('#micbtn'); if (b) { b.classList.toggle('on', DICT.on); b.innerHTML = DICT.on ? I.stop + 'Қатъ' : I.mic + 'Бо овоз ҷавоб диҳед'; } });
      } catch (e) { }
    }
    if (acct && S.tab === 'practice') render();
  }
  function dictate() {
    const d = CAP.dict; if (!d) return toast('Микрофон дар ин ҷо дастрас нест');
    if (DICT.on) { d.stop().catch(() => { }); return; }
    d.start().catch(e => { if (e && e.code === 'not_granted') { CAP.dict = null; toast('Иҷозати микрофон дода нашуд'); render(); } else toast('Микрофон оғоз нашуд'); });
  }
  function speak(text) {
    if (CAP.tts) { return CAP.tts.speak(text).catch(e => { if (e && e.code === 'not_granted') CAP.tts = null; return browserSpeak(text); }); }
    return browserSpeak(text);
  }
  function browserSpeak(text) {
    return new Promise(res => {
      try {
        const ss = window.speechSynthesis; if (!ss) { toast('Хондан бо овоз дастрас нест'); return res(); }
        ss.cancel(); const u = new SpeechSynthesisUtterance(text);
        const v = ss.getVoices().find(v => /^tg/i.test(v.lang)) || ss.getVoices().find(v => /^ru/i.test(v.lang));
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'ru-RU';
        u.rate = 0.95; u.onend = u.onerror = () => res(); ss.speak(u);
      } catch (e) { res(); }
    });
  }
  function stopSpeak() { try { if (CAP.tts) CAP.tts.stop(); } catch (e) { } try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } }
  // Ҳолати гӯш кардан: савол → таваққуф → ҷавоб → навбатӣ
  function vListen() {
    const L = S.listen; const q = BYID[L.queue[L.i]];
    if (!q) return '<h1>Гӯш кардан тамом шуд 🎧</h1><div class="card center"><p>' + L.queue.length + ' савол гӯш карда шуд.</p><button class="btn primary" data-act="listen-stop">Бозгашт</button></div>';
    return '<div class="row between"><h1 style="margin:0">🎧 Гӯш кардан</h1><span class="pill">' + (L.i + 1) + ' / ' + L.queue.length + '</span></div><div class="bar" style="margin:12px 0 14px"><i style="width:' + Math.round(L.i / L.queue.length * 100) + '%"></i></div>' +
      '<div class="card qcard"><span class="small muted">' + esc(q.cat) + '</span><p class="qtext">' + esc(q.q) + '</p>' + (L.phase !== 'q' ? '<div class="answer">' + esc(q.a) + '</div>' : '<p class="muted">Ҷавобро дар дил гӯед…</p>') + '</div>' +
      '<div class="grid2"><button class="btn bad" data-act="listen-stop">■ Қатъ</button><button class="btn" data-act="listen-skip">Навбатӣ →</button></div><p class="small muted center">Телефонро дар ҷайб гузоред — барнома саволу ҷавобҳоро пай дар пай мехонад.</p>';
  }
  async function runListen() {
    const L = S.listen; if (!L) return;
    const token = L.token = rid();
    while (S.listen === L && L.token === token && L.i < L.queue.length) {
      const q = BYID[L.queue[L.i]];
      L.phase = 'q'; if (S.tab === 'practice') render();
      await speak('Савол. ' + q.q); if (L.token !== token || S.listen !== L) return;
      await sleep(3500); if (L.token !== token || S.listen !== L) return;
      L.phase = 'a'; if (S.tab === 'practice') render();
      await speak('Ҷавоб. ' + q.a); if (L.token !== token || S.listen !== L) return;
      await sleep(1500); L.i++; bump(true); saveMe();
    }
    if (S.listen === L && S.tab === 'practice') render();
  }
  function stopListen() { if (S.listen) { S.listen.token = null; S.listen = null; stopSpeak(); } }

  // ================= Тест =================
  function makeOptions(q, field) {
    const same = shuffle(QS.filter(o => o.cat === q.cat && o.id !== q.id && norm(o[field]) !== norm(q[field])));
    const other = shuffle(QS.filter(o => o.cat !== q.cat && norm(o[field]) !== norm(q[field])));
    const ds = [], seen = new Set([norm(q[field])]);
    same.concat(other).some(o => { const k = norm(o[field]); if (!seen.has(k)) { seen.add(k); ds.push(o[field]); } return ds.length >= 3; });
    const opts = shuffle([q[field]].concat(ds)); return { opts, right: opts.indexOf(q[field]) };
  }
  function vTest() {
    const T = S.test;
    if (!T) {
      const sc = S.lastScope || 'all';
      const hist = me.history.filter(h => h.type === 'test' || h.type === 'mock').slice(-6).reverse();
      return '<h1>Тест</h1><div class="card"><h2>🎓 Имтиҳони озмоишӣ</h2><p class="muted" style="margin-top:0">50 саволи тасодуфӣ аз ҳамаи мавзӯъҳо, 45 дақиқа — ба мисли озмуни воқеӣ. Ҷавобҳо танҳо дар охир нишон дода мешаванд.</p><button class="btn primary" data-act="quick-mock">Оғози имтиҳон</button></div>' +
        '<div class="card"><h2>Тести интихобӣ</h2><label for="ts">Кадом саволҳо</label><select id="ts">' + scopeOptions(sc) + '</select>' +
        '<div class="grid2"><div><label for="tn">Миқдор</label><select id="tn"><option>10</option><option selected>20</option><option>30</option><option>50</option></select></div>' +
        '<div><label for="tt">Вақт</label><select id="tt"><option value="0">Бе вақт</option><option value="30" selected>30 сония ба савол</option><option value="60">60 сония ба савол</option></select></div></div>' +
        '<button class="btn primary block" style="margin-top:16px" data-act="test-start">Оғози тест</button></div>' +
        (hist.length ? '<div class="card"><h3>Натиҷаҳои охирин</h3><table><tr><th>Сана</th><th>Навъ</th><th>Натиҷа</th></tr>' + hist.map(h => '<tr><td>' + fmtDate(h.d) + '</td><td>' + (h.type === 'mock' ? 'Имтиҳон' : 'Тест') + '</td><td>' + h.s + ' / ' + h.n + ' (' + Math.round(h.s / h.n * 100) + '%)</td></tr>').join('') + '</table></div>' : '');
    }
    if (T.finished) {
      const pct = Math.round(T.score / T.items.length * 100);
      const msg = pct >= 90 ? 'Аъло! 🏆' : pct >= 70 ? 'Хуб! 👍' : pct >= 50 ? 'Миёна — боз машқ кунед' : 'Бояд бештар такрор кунед';
      const byCat = {}; T.items.forEach(i => { const c = BYID[i.id].cat; byCat[c] = byCat[c] || [0, 0]; byCat[c][1]++; if (i.ok) byCat[c][0]++; });
      let x = '<h1>' + (T.mock ? 'Натиҷаи имтиҳон' : 'Натиҷаи тест') + '</h1><div class="card center"><div class="big" style="color:' + (pct >= 70 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--bad)') + '">' + pct + '%</div><p>' + T.score + ' аз ' + T.items.length + ' дуруст · ' + msg + '</p>' +
        '<div class="row" style="justify-content:center"><button class="btn primary" data-act="test-again">Тести нав</button>' + (T.items.some(i => !i.ok) ? '<button class="btn" data-act="test-wrong-practice">Хатоҳоро машқ кунед</button>' : '') + '</div></div>';
      x += '<div class="card"><h2>Аз рӯи мавзӯъ</h2>' + Object.keys(byCat).map(c => { const [o, n] = byCat[c]; return '<div style="margin:10px 0"><div class="row between small"><span>' + esc(c) + '</span><b>' + o + '/' + n + '</b></div><div class="bar ' + (o / n >= .7 ? 'ok' : '') + '"><i style="width:' + Math.round(o / n * 100) + '%"></i></div></div>'; }).join('') + '</div>';
      const wrong = T.items.filter(i => !i.ok);
      if (wrong.length) x += '<div class="card"><h2>Хатоҳо (' + wrong.length + ')</h2>' + wrong.map(i => { const q = BYID[i.id]; return '<div class="list-item"><p style="margin:0 0 6px"><b>' + esc(q.q) + '</b></p>' + (i.pick >= 0 && i.pick != null ? '<p class="small" style="margin:0;color:var(--bad)">✗ ' + esc(i.opts[i.pick]) + '</p>' : '<p class="small muted" style="margin:0">⏱ Ҷавоб дода нашуд</p>') + '<p class="small" style="margin:4px 0 0;color:var(--ok)">✓ ' + esc(q.a) + '</p></div>'; }).join('') + '</div>';
      return x;
    }
    const it = T.items[T.i], q = BYID[it.id];
    const reveal = it.pick != null && !T.mock;
    const tl = T.mock ? T.total : T.left;
    let x = '<div class="row between"><h1 style="margin:0">' + (T.mock ? 'Имтиҳон' : 'Тест') + '</h1><span class="pill">' + (T.i + 1) + ' / ' + T.items.length + '</span>' + (T.per || T.mock ? '<span class="pill warn timer" id="tleft">⏱ ' + fmtSec(tl) + '</span>' : '') + '</div>' +
      '<div class="bar" style="margin:12px 0 14px"><i style="width:' + Math.round(T.i / T.items.length * 100) + '%"></i></div>' +
      '<div class="card qcard"><span class="small muted">' + esc(q.cat) + '</span><p class="qtext">' + esc(q.q) + '</p>';
    it.opts.forEach((o, k) => {
      let cls = 'opt';
      if (reveal) { if (k === it.right) cls += ' right'; else if (k === it.pick) cls += ' wrong'; }
      else if (T.mock && it.pick === k) cls += ' right';
      x += '<button class="' + cls + '" data-act="test-pick" data-arg="' + k + '"' + (it.pick != null && !T.mock ? ' disabled' : '') + '><b>' + (k + 1) + '.</b> ' + esc(o) + '</button>';
    });
    if (it.pick != null) x += '<button class="btn primary block" style="margin-top:8px" data-act="test-next">' + (T.i + 1 < T.items.length ? 'Саволи навбатӣ →' : 'Анҷом ва натиҷа') + '</button>';
    x += '</div><button class="btn ghost sm" data-act="test-quit">✕ Қатъ кардан</button>';
    if ((T.per && it.pick == null) || T.mock) afterFns.push(startTestTimer);
    return x;
  }
  const fmtSec = s => s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s);
  function startTestTimer() {
    if (S.timer) return;
    S.timer = setInterval(() => {
      const T = S.test; if (!T || T.finished) return stopTimer();
      if (T.mock) { T.total--; const el = $('#tleft'); if (el) el.textContent = '⏱ ' + fmtSec(T.total); if (T.total <= 0) { stopTimer(); finishTest(); } return; }
      T.left--; const el = $('#tleft'); if (el) el.textContent = '⏱ ' + T.left;
      if (T.left <= 0) { stopTimer(); answerTest(-1); }
    }, 1000);
  }
  function answerTest(k) {
    const T = S.test, it = T.items[T.i];
    if (T.mock) { it.pick = k; render(); return; }
    if (it.pick != null) return;
    stopTimer(); it.pick = k; it.ok = k === it.right; if (it.ok) T.score++;
    markResult(it.id, it.ok); render();
  }
  function finishTest() {
    const T = S.test; stopTimer();
    if (T.mock) { T.score = 0; T.items.forEach(i => { i.ok = i.pick === i.right; if (i.ok) T.score++; markResult(i.id, i.ok); }); }
    T.finished = true; me.history.push({ d: Date.now(), type: T.mock ? 'mock' : 'test', s: T.score, n: T.items.length }); saveMe(); render(); window.scrollTo(0, 0);
  }
  function startTest(scope, n, per, mock) {
    stopTimer(); S.lastScope = scope; const pool = scopePool(scope);
    if (!pool.length) return toast('Дар ин доира савол нест');
    const items = shuffle(pool).slice(0, n).map(q => { const o = makeOptions(q, 'a'); return { id: q.id, opts: o.opts, right: o.right, pick: null, ok: false }; });
    S.test = { items, i: 0, score: 0, per: mock ? 0 : per, left: per, mock: !!mock, total: mock ? 45 * 60 : 0, finished: false }; render();
  }

  // ================= Викторина =================
  function vQuiz() {
    const Z = S.quiz;
    if (!Z) {
      const sc = S.lastScope || 'all', b = me.best || {};
      const box = (mode, t, d, best) => '<div class="card"><div class="row between"><h2 style="margin:0">' + t + '</h2><span class="pill">Рекорд: ' + best + '</span></div><p class="muted">' + d + '</p><button class="btn primary" data-act="quiz-start" data-arg="' + mode + '">Оғоз</button></div>';
      return '<h1>Викторина</h1><div class="card"><label for="zs" style="margin-top:0">Кадом саволҳо</label><select id="zs">' + scopeOptions(sc) + '</select></div>' +
        box('tf', '⚡ Рост ё нодуруст', '60 сония. Савол ва як ҷавоб нишон дода мешавад — муайян кунед, ки дуруст аст ё не.', b.tf || 0) +
        box('rev', '🔄 Саволро ёбед', 'Ҷавоб нишон дода мешавад — саволи мувофиқро аз 4 вариант интихоб кунед (10 давр).', (b.rev || 0) + '/10') +
        box('gap', '🧩 Ҷойи холӣ', 'Дар ҷавоб сана, рақам ё калимаи муҳим пинҳон аст — онро интихоб кунед (10 давр). Барои ёд гирифтани санаҳо беҳтарин аст.', (b.gap || 0) + '/10');
    }
    if (Z.over) return '<h1>Викторина тамом шуд</h1><div class="card center"><div class="big">' + Z.score + (Z.mode === 'tf' ? '' : ' / 10') + '</div><p>' + (Z.mode === 'tf' ? 'ҷавоби дуруст аз ' + Z.n : 'ҷавоби дуруст') + (Z.record ? ' · 🏆 Рекорди нав!' : '') + '</p><div class="row" style="justify-content:center"><button class="btn primary" data-act="quiz-start" data-arg="' + Z.mode + '">Боз</button><button class="btn" data-act="quiz-menu">Викторинаҳои дигар</button></div></div>';
    const r = Z.round, q = BYID[r.id];
    let x = '<div class="row between"><h1 style="margin:0">' + ({ tf: '⚡ Рост ё нодуруст', rev: '🔄 Саволро ёбед', gap: '🧩 Ҷойи холӣ' })[Z.mode] + '</h1>' +
      (Z.mode === 'tf' ? '<span class="pill warn timer" id="zleft">⏱ ' + Z.left + '</span>' : '<span class="pill">' + (Z.n + 1) + ' / 10</span>') + '</div><p class="small muted">Хол: <b>' + Z.score + '</b></p>';
    if (Z.mode === 'tf') {
      x += '<div class="card qcard"><p class="qtext">' + esc(q.q) + '</p><div class="ai">' + esc(r.shown) + '</div>' +
        (r.pick != null ? '<p style="margin-top:10px;font-weight:700;color:' + (r.pick === r.truth ? 'var(--ok)">✓ Дуруст!' : 'var(--bad)">✗ Нодуруст.') + '</p>' + (!r.truth ? '<p class="small"><b>Ҷавоби дуруст:</b> ' + esc(q.a) + '</p>' : '') + '<button class="btn primary block" data-act="quiz-next">Давом →</button>'
          : '<div class="grid2" style="margin-top:12px"><button class="btn ok" data-act="quiz-tf" data-arg="1">✓ Рост</button><button class="btn bad" data-act="quiz-tf" data-arg="0">✗ Нодуруст</button></div><p class="kbd center">Тугмаҳо: ← нодуруст · → рост</p>') + '</div>';
      afterFns.push(startQuizTimer);
    } else {
      x += '<div class="card qcard">' + (Z.mode === 'rev' ? '<p class="small muted">Ин ҷавоби кадом савол аст?</p><div class="ai">' + esc(q.a) + '</div>' : '<p class="qtext">' + esc(q.q) + '</p><div class="ai">' + esc(r.masked) + '</div>');
      r.opts.forEach((o, k) => { let cls = 'opt'; if (r.pick != null) { if (k === r.right) cls += ' right'; else if (k === r.pick) cls += ' wrong'; } x += '<button class="' + cls + '" data-act="quiz-pick" data-arg="' + k + '"' + (r.pick != null ? ' disabled' : '') + '>' + esc(o) + '</button>'; });
      if (r.pick != null) x += (Z.mode === 'gap' ? '<div class="answer">' + esc(q.a) + '</div>' : '') + '<button class="btn primary block" style="margin-top:10px" data-act="quiz-next">Давом →</button>';
      x += '</div>';
    }
    return x + '<button class="btn ghost sm" data-act="quiz-menu">✕ Қатъ кардан</button>';
  }
  function startQuizTimer() {
    if (S.timer) return;
    S.timer = setInterval(() => { const Z = S.quiz; if (!Z || Z.over || Z.mode !== 'tf') return stopTimer(); Z.left--; const el = $('#zleft'); if (el) el.textContent = '⏱ ' + Z.left; if (Z.left <= 0) { stopTimer(); finishQuiz(); } }, 1000);
  }
  const clean = t => t.replace(/^[«"(]+|[».,;:)"!?]+$/g, '');
  function gapRound(pool) {
    for (let tries = 0; tries < 60; tries++) {
      const q = pick(pool), toks = q.a.split(/(\s+)/), cand = [];
      toks.forEach((t, i) => { const w = clean(t); if (/\d/.test(w) || w.length >= 7) cand.push({ i, w }); });
      if (!cand.length) continue;
      const nums = cand.filter(c => /\d/.test(c.w)), ch = pick(nums.length ? nums : cand), isNum = /\d/.test(ch.w);
      const others = [];
      shuffle(QS.filter(o => o.id !== q.id && (o.cat === q.cat || isNum))).some(o => { o.a.split(/\s+/).forEach(t => { const w = clean(t); if (w && w !== ch.w && (isNum ? /\d/.test(w) : w.length >= 7 && !/\d/.test(w)) && others.indexOf(w) < 0) others.push(w); }); return others.length >= 12; });
      const low = ch.w[0] === ch.w[0].toLowerCase();
      const fix = w => isNum ? w : (low ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase());
      const ds = []; shuffle(others).sort((a, b) => Math.abs(a.length - ch.w.length) - Math.abs(b.length - ch.w.length)).forEach(w => { w = fix(w); if (ds.length < 3 && w !== ch.w && ds.indexOf(w) < 0) ds.push(w); });
      if (ds.length < 3) continue;
      const opts = shuffle([ch.w].concat(ds));
      return { id: q.id, masked: toks.map((t, i) => i === ch.i ? t.replace(ch.w, '_____') : t).join(''), opts, right: opts.indexOf(ch.w), pick: null };
    }
    return null;
  }
  function newQuizRound() {
    const Z = S.quiz, pool = Z.pool;
    if (Z.mode === 'tf') { const q = pick(pool), truth = Math.random() < 0.5; let shown = q.a; if (!truth) { const o = makeOptions(q, 'a'); shown = o.opts.filter((x, k) => k !== o.right)[0] || q.a; } Z.round = { id: q.id, truth: shown === q.a, shown, pick: null }; }
    else if (Z.mode === 'rev') { const q = pick(pool), o = makeOptions(q, 'q'); Z.round = { id: q.id, opts: o.opts, right: o.right, pick: null }; }
    else Z.round = gapRound(pool) || (() => { const q = pick(pool), o = makeOptions(q, 'a'); return { id: q.id, masked: '(ҷавобро интихоб кунед)', opts: o.opts, right: o.right, pick: null }; })();
  }
  function finishQuiz() {
    const Z = S.quiz; if (!Z || Z.over) return; stopTimer(); Z.over = true;
    if (Z.score > (me.best[Z.mode] || 0)) { me.best[Z.mode] = Z.score; Z.record = true; }
    me.history.push({ d: Date.now(), type: 'quiz-' + Z.mode, s: Z.score, n: Z.mode === 'tf' ? Z.n : 10 }); saveMe(); render();
  }
  function startQuiz(mode, scope) {
    stopTimer(); S.lastScope = scope; const pool = scopePool(scope);
    if (pool.length < 2) return toast('Барои викторина саволҳо кам аст');
    S.quiz = { mode, scope, pool, score: 0, n: 0, left: 60, over: false, record: false }; newQuizRound(); render();
  }

  // ================= Рӯйхат =================
  function vList() {
    const L = S.list, nq = norm(L.q);
    let pool = scopePool(L.scope);
    if (nq) pool = pool.filter(q => norm(q.q + ' ' + q.a + ' ' + q.n).indexOf(nq) >= 0);
    let x = '<h1>Рӯйхати саволҳо</h1><div class="card"><input id="lq" type="search" placeholder="Ҷустуҷӯ: калима, сана, рақам…" value="' + esc(L.q) + '"><div style="height:8px"></div><select id="ls">' + scopeOptions(L.scope) + '</select><p class="small muted" style="margin:8px 0 0">Ёфт шуд: ' + pool.length + '</p></div><div class="card">';
    if (!pool.length) x += '<p class="muted">Ҳеҷ чиз ёфт нашуд.</p>';
    let lastCat = '';
    pool.slice(0, 400).forEach(q => {
      if (q.cat !== lastCat && !nq) { x += '<h3 style="margin-top:16px;color:var(--brand)">' + esc(q.cat) + '</h3>'; lastCat = q.cat; }
      const lv = level(q.id), fav = me.fav.indexOf(q.id) >= 0;
      x += '<details class="list-item"' + (L.open[q.id] ? ' open' : '') + ' data-id="' + q.id + '"><summary><div class="row between" style="flex-wrap:nowrap;align-items:flex-start"><span><span class="small muted">' + (q.set === 'B' ? 'Моҳир' : 'Расмӣ') + ' №' + esc(q.n) + '</span> ' + esc(q.q) + '</span><span class="pill ' + (lv === 'learned' ? 'ok' : lv === 'learning' ? 'warn' : '') + '" style="flex:none">' + (lv === 'learned' ? 'ёд' : lv === 'learning' ? 'омӯзиш' : 'нав') + '</span></div></summary>' +
        '<div class="answer">' + esc(q.a) + '</div><div class="row" style="margin-top:8px"><button class="btn sm" data-act="speak-id" data-arg="' + q.id + '">🔊 Гӯш кардан</button><button class="btn sm" data-act="fav" data-arg="' + q.id + '">' + (fav ? '★ Ситорадор' : '☆ Ситора') + '</button><button class="btn sm" data-act="mark-known" data-arg="' + q.id + '">✓ Медонам</button></div></details>';
    });
    if (pool.length > 400) x += '<p class="muted small">Танҳо 400-тои аввал нишон дода шуд — ҷустуҷӯро дақиқ кунед.</p>';
    x += '</div>';
    afterFns.push(() => {
      const i = $('#lq'); i.oninput = () => { L.q = i.value; clearTimeout(vList._t); vList._t = setTimeout(() => { const pos = i.selectionStart; render(); const j = $('#lq'); j.focus(); try { j.setSelectionRange(pos, pos); } catch (e) { } }, 250); };
      $('#ls').onchange = e => { L.scope = e.target.value; render(); };
      document.querySelectorAll('details.list-item').forEach(d => { d.ontoggle = () => { L.open[d.dataset.id] = d.open; }; });
    });
    return x;
  }

  // ================= Пешрафт ва ҳисоб =================
  function vStats() {
    const t = today(), days = []; for (let d = t - 13; d <= t; d++) days.push(d);
    const mx = Math.max(me.goal || 20, ...days.map(d => me.daily[d] || 0));
    const totalAns = QS.reduce((s, q) => s + card(q.id).r + card(q.id).w, 0), totalR = QS.reduce((s, q) => s + card(q.id).r, 0);
    const xp = me.xp || 0;
    let x = '<h1>Пешрафт</h1><div class="grid3"><div class="stat"><span>Рӯзҳои пай дар пай</span><b>🔥 ' + streak() + '</b></div><div class="stat"><span>Дурустӣ</span><b>' + (totalAns ? Math.round(totalR / totalAns * 100) : 0) + '%</b></div><div class="stat"><span>Сатҳ ⭐</span><b>' + lvl() + '</b></div></div>' +
      '<div class="card" style="margin-top:14px"><div class="row between small"><b>Таҷриба (XP): ' + xp + '</b><span class="muted">то сатҳи ' + (lvl() + 1) + ': ' + (500 - xp % 500) + ' XP</span></div><div class="bar" style="margin-top:8px"><i style="width:' + Math.round(xp % 500 / 5) + '%"></i></div><p class="small muted" style="margin:8px 0 0">Ҷавоби дуруст +10 XP, ҳар кӯшиш +2 XP.</p></div>';
    x += '<div class="card"><h2>14 рӯзи охир</h2><div class="chart">' + days.map(d => '<div style="height:' + Math.round((me.daily[d] || 0) / mx * 100) + '%;' + ((me.daily[d] || 0) >= me.goal ? 'background:var(--ok)' : '') + '" title="' + dayKey(d) + ': ' + (me.daily[d] || 0) + '"><span>' + dayKey(d).slice(8) + '</span></div>').join('') + '</div><div style="height:22px"></div><p class="small muted" style="margin:0">Сабз — рӯзҳое, ки ҳадаф (' + me.goal + ') иҷро шудааст.</p></div>';
    const catStats = CATS.map(c => { const qs = QS.filter(q => q.cat === c); const r = qs.reduce((s, q) => s + card(q.id).r, 0), w = qs.reduce((s, q) => s + card(q.id).w, 0); return { c, n: qs.length, l: qs.filter(q => level(q.id) === 'learned').length, m: qs.filter(q => level(q.id) === 'learning').length, acc: r + w ? Math.round(r / (r + w) * 100) : null }; });
    const weak = catStats.filter(s => s.acc != null).sort((a, b) => a.acc - b.acc)[0];
    x += '<div class="card"><h2>Аз рӯи мавзӯъ</h2>' + (weak && weak.acc < 75 ? '<p class="small" style="margin-top:0">Мавзӯи заифтарин: <b>' + esc(weak.c) + '</b> (' + weak.acc + '% дуруст). <button class="linkbtn" data-act="practice-cat" data-arg="' + esc(weak.c) + '">Ҳозир машқ кунед</button></p>' : '') +
      catStats.map(s => '<div style="margin:12px 0"><div class="row between small"><span>' + esc(s.c) + '</span><span class="muted">' + s.l + ' ёд · ' + s.m + ' омӯзиш · ' + s.n + (s.acc != null ? ' · ' + s.acc + '%' : '') + '</span></div><div class="bar ok"><i style="width:' + Math.round((s.l + s.m * 0.4) / s.n * 100) + '%"></i></div></div>').join('') + '</div>';
    const hist = me.history.slice(-15).reverse();
    const nm = { test: 'Тест', mock: 'Имтиҳон', 'quiz-tf': 'Рост ё нодуруст', 'quiz-rev': 'Саволро ёбед', 'quiz-gap': 'Ҷойи холӣ' };
    if (hist.length) x += '<div class="card"><h2>Таърих</h2><table><tr><th>Сана</th><th>Навъ</th><th>Натиҷа</th></tr>' + hist.map(h => '<tr><td>' + fmtDate(h.d) + '</td><td>' + (nm[h.type] || esc(h.type)) + '</td><td>' + h.s + ' / ' + h.n + '</td></tr>').join('') + '</table></div>';
    if (ACTV.admin) x += '<div class="card" style="border-color:var(--brand)"><div class="row between"><div><h2 style="margin:0">🛡 Панели маъмур</h2><p class="small muted" style="margin:4px 0 0">Кӣ ворид шуд ва чӣ қадар вақт истифода мебарад</p></div><button class="btn primary" data-act="tab" data-arg="admin">Кушодан</button></div></div>';
    x += vReminders() + vInstall();
    x += '<div class="card"><h2>Ҳисоби ман</h2><p class="small muted" style="margin-top:0">' + esc(acct.email) + (Store.mode === 'cloud' ? ' · ☁️ дар сервер нигоҳ дошта мешавад, дар ҳамаи дастгоҳҳо ҳамоҳанг' : ' · ⚠️ танҳо дар ҳамин браузер (сервер пайваст нашуд' + (Store.why ? ': ' + Store.why : '') + ')') + '</p>' +
      '<div class="grid2"><div><label for="sg">Ҳадафи рӯз</label><select id="sg">' + [10, 20, 30, 50, 80].map(v => '<option' + (v === me.goal ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div><div><label for="sx">Санаи озмун</label><input id="sx" type="date" value="' + esc(me.examDate || '') + '"></div></div>' +
      '<label for="sn">Ном</label><div class="row" style="flex-wrap:nowrap"><input id="sn" type="text" maxlength="40" value="' + esc(acct.name) + '"><button class="btn" data-act="save-name">Сабт</button></div>' +
      '<label for="sp">Пароли нав</label><div class="row" style="flex-wrap:nowrap"><div class="pw" style="flex:1"><input id="sp" type="password" autocomplete="new-password" placeholder="на камтар аз 6 аломат"><button type="button" data-act="pw-toggle" data-arg="sp" aria-label="Паролро нишон додан">' + I.eye + '</button></div><button class="btn" data-act="save-pin">Иваз</button></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn sm" data-act="new-recovery">🔑 Рамзи барқароркунии нав</button></div><hr>' +
      '<h3>Нусхаи эҳтиётӣ</h3><p class="small muted">Барои гузаронидани пешрафт ба ҷойи дигар нусха гиред ва он ҷо ворид кунед.</p><div class="row"><button class="btn sm" data-act="export">⬇ Нусхаи пешрафт</button><button class="btn sm" data-act="import-text">⬆ Ворид аз матн</button></div><textarea id="bk" hidden placeholder="Матни нусхаи эҳтиётӣ" style="margin-top:8px"></textarea><hr>' +
      '<div class="row"><button class="btn" data-act="logout">Баромадан</button><button class="btn warn sm" data-act="reset-progress">Тоза кардани пешрафт</button><button class="btn bad sm" data-act="delete-profile">Нест кардани ҳисоб</button></div></div>';
    afterFns.push(() => {
      $('#sg').onchange = e => { me.goal = parseInt(e.target.value, 10); saveMe(); toast('Ҳадаф: ' + me.goal); render(); };
      $('#sx').onchange = e => { me.examDate = e.target.value; saveMe(); toast('Санаи озмун сабт шуд'); };
      const upd = (k, v) => { me.rem = Object.assign({}, me.rem, { [k]: v }); saveMe(); render(); };
      const bind = (id, k) => { const el = $(id); if (el) el.onchange = () => upd(k, el.value); };
      bind('#rt', 'times'); bind('#re2', 'every'); bind('#rf', 'from'); bind('#rto', 'to');
      const nt = $('#rn2'); if (nt) nt.onchange = async () => {
        if (nt.checked) { let p = 'denied'; try { p = await Notification.requestPermission(); } catch (e) { } if (p !== 'granted') { nt.checked = false; return toast('Браузер иҷозати огоҳинома надод'); } }
        upd('notify', nt.checked); toast(nt.checked ? 'Огоҳиномаҳо фаъол шуданд' : 'Огоҳиномаҳо хомӯш шуданд');
      };
    });
    return x;
  }

  // ================= амалҳо =================
  function importData(txt) {
    try { const d = JSON.parse(txt); if (!d || !d.cards) throw 0; ['cards', 'daily', 'history', 'fav', 'best', 'goal', 'xp', 'examDate'].forEach(k => { if (d[k] != null) me[k] = d[k]; }); saveMe(); toast('Пешрафт ворид шуд'); render(); }
    catch (err) { toast('Матн нодуруст аст'); }
  }
  const ACT = {
    tab(a) { stopTimer(); if (S.listen && a !== 'practice') stopListen(); S.tab = a; render(); window.scrollTo(0, 0); },
    'auth-mode'(a) { const e = $('#le') || $('#re') || $('#fe'); if (e && e.value) S.authEmail = e.value.trim(); S.auth = a; renderAuth(); },
    'use-claude-email'() { S.authEmail = Store.claudeEmail; renderAuth(); },
    'pw-toggle'(a, el) { const i = document.getElementById(a); if (!i) return; const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = show ? I.eyeoff : I.eye; el.setAttribute('aria-label', show ? 'Паролро пинҳон кардан' : 'Паролро нишон додан'); },
    async logout() { if (await ask('Аз ҳисоб бароед? Дафъаи оянда паролро бояд ворид кунед.')) logout(); },
    fav(a) { const i = me.fav.indexOf(a); if (i >= 0) me.fav.splice(i, 1); else me.fav.push(a); saveMe(); render(); },
    'mark-known'(a) { const c = Object.assign({}, card(a)); c.b = Math.max(c.b || 0, 4); c.due = today() + 8; c.lw = false; me.cards[a] = c; saveMe(); toast('Ҳамчун «ёд» қайд шуд'); render(); },
    'start-daily'() { stopListen(); S.lastScope = 'all'; S.practice = buildPractice('all', Math.max(10, (me.goal || 20) - (me.daily[today()] || 0))); S.tab = 'practice'; render(); },
    'quick-test'() { S.tab = 'test'; startTest('all', 20, 30); },
    'quick-mock'() { S.tab = 'test'; startTest('all', 50, 0, true); },
    'quick-quiz'() { S.tab = 'quiz'; startQuiz('tf', 'all'); },
    'quick-gap'() { S.tab = 'quiz'; startQuiz('gap', 'all'); },
    'quick-listen'() { S.tab = 'practice'; ACT['listen-start'](); },
    'quick-wrong'() { const pool = scopePool('wrong'); if (!pool.length) return toast('Ҳоло хато нест — аввал машқ ё тест кунед'); S.practice = buildPractice('wrong', Math.min(30, pool.length)); S.tab = 'practice'; render(); },
    'practice-cat'(a) { S.practice = buildPractice('cat:' + a, 20); S.tab = 'practice'; render(); window.scrollTo(0, 0); },
    'set-goal'(a) { me.goal = parseInt(a, 10); saveMe(); toast('Ҳадафи нав: ' + me.goal); render(); },
    'rem-mode'(a) { me.rem = Object.assign({}, me.rem, { mode: a }); saveMe(); render(); },
    async 'rem-ics'() { const ok = await saveFile('ozmun-yodraskuni.ics', buildIcs(), 'text/calendar'); toast(ok ? 'Файли тақвим тайёр — онро кушоед ва илова кунед' : 'Файл сабт нашуд'); },
    async install() { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { } installEvt = null; render(); },
    'save-exam'() { const v = $('#exd').value; if (!v) return toast('Санаро интихоб кунед'); me.examDate = v; saveMe(); render(); },
    'practice-start'() { const sc = $('#ps').value, n = parseInt($('#pn').value, 10); S.lastScope = sc; const P = buildPractice(sc, n); if (!P.queue.length) return toast('Дар ин доира савол нест'); S.practice = P; render(); },
    'practice-show'() { const t = $('#typed'); if (t) S.practice.typed = t.value; if (DICT.on && CAP.dict) CAP.dict.stop().catch(() => { }); S.practice.shown = true; render(); },
    'practice-grade'(a) {
      const P = S.practice, id = P.queue[P.i], g = parseInt(a, 10); grade(id, g); stopSpeak();
      P.stats[['d', 'h', 'k'][g]]++;
      if (g === 0 && !P.retry[id]) { P.retry[id] = 1; P.queue.push(id); }
      P.i++; P.shown = false; P.typed = ''; P.ai = null; render(); window.scrollTo(0, 0);
    },
    'practice-again'() { const P = S.practice; S.practice = buildPractice(P.scope, P.size); if (!S.practice.queue.length) { S.practice = null; toast('Ҳамаи саволҳо такрор шуданд'); } render(); },
    'practice-reset'() { stopSpeak(); S.practice = null; render(); },
    speak(a) { const P = S.practice; const q = BYID[P.queue[P.i]]; speak(a === 'a' ? q.a : q.q); },
    'speak-id'(a) { speak(BYID[a].q + '. ' + BYID[a].a); },
    dictate() { dictate(); },
    'ai-check'() { aiCheck(); },
    'listen-start'() { const sc = ($('#ps') && $('#ps').value) || S.lastScope || 'all', n = parseInt(($('#pn') && $('#pn').value) || '20', 10); const pool = scopePool(sc); if (!pool.length) return toast('Дар ин доира савол нест'); const due = dueList(pool); const ids = shuffle(due.length ? due : pool).slice(0, n).map(q => q.id); S.listen = { queue: ids, i: 0, phase: 'q' }; render(); runListen(); },
    'listen-stop'() { stopListen(); render(); },
    'listen-skip'() { const L = S.listen; if (!L) return; stopSpeak(); L.i++; L.token = null; render(); setTimeout(runListen, 300); },
    'test-start'() { startTest($('#ts').value, parseInt($('#tn').value, 10), parseInt($('#tt').value, 10)); },
    'test-pick'(a) { answerTest(parseInt(a, 10)); },
    'test-next'() { const T = S.test; if (T.i + 1 >= T.items.length) return finishTest(); T.i++; T.left = T.per; if (!T.mock) stopTimer(); render(); window.scrollTo(0, 0); },
    async 'test-quit'() { if (S.test && !S.test.finished && !(await ask('Тестро қатъ кунед? Натиҷа сабт намешавад.'))) return; stopTimer(); S.test = null; render(); },
    'test-again'() { S.test = null; render(); },
    'test-wrong-practice'() { const ids = S.test.items.filter(i => !i.ok).map(i => i.id); S.practice = { scope: 'wrong', size: ids.length, queue: ids, i: 0, shown: false, typed: '', retry: {}, stats: { k: 0, h: 0, d: 0 }, ai: null }; S.test = null; S.tab = 'practice'; render(); },
    'quiz-start'(a) { const el = $('#zs'); startQuiz(a, el ? el.value : (S.quiz && S.quiz.scope) || 'all'); },
    'quiz-menu'() { stopTimer(); S.quiz = null; render(); },
    'quiz-tf'(a) { const Z = S.quiz, r = Z.round; if (r.pick != null) return; r.pick = a === '1'; const ok = r.pick === r.truth; Z.n++; if (ok) Z.score++; markResult(r.id, ok); if (ok) newQuizRound(); render(); },
    'quiz-pick'(a) { const Z = S.quiz, r = Z.round; if (r.pick != null) return; r.pick = parseInt(a, 10); const ok = r.pick === r.right; if (ok) Z.score++; markResult(r.id, ok); render(); },
    'quiz-next'() { const Z = S.quiz; if (Z.mode !== 'tf') { Z.n++; if (Z.n >= 10) return finishQuiz(); } newQuizRound(); render(); },
    async 'save-name'() { const v = $('#sn').value.trim(); if (!v) return toast('Номро нависед'); acct.name = v; await Store.saveAccount(acct); toast('Сабт шуд'); render(); },
    async 'save-pin'() { const v = $('#sp').value; if (v.length < 6) return toast('Парол бояд на камтар аз 6 аломат бошад'); acct.salt = rid(); acct.pwHash = await hashPw(v, acct.salt); await Store.saveAccount(acct); $('#sp').value = ''; toast('Парол иваз шуд'); },
    async 'new-recovery'() { const code = recoveryCode(); acct.rsalt = rid(); acct.recHash = await hashPw(code.replace('-', ''), acct.rsalt); await Store.saveAccount(acct); showRecovery(code, () => toast('Рамзи нав сабт шуд')); },
    export() {
      const txt = JSON.stringify({ app: 'ozmun', v: 2, exported: new Date().toISOString(), goal: me.goal, cards: me.cards, daily: me.daily, history: me.history, fav: me.fav, best: me.best, xp: me.xp, examDate: me.examDate });
      const box = $('#bk'); box.value = txt; box.hidden = false; box.select();
      try { navigator.clipboard.writeText(txt).then(() => toast('Нусха гирифта шуд — дар ҷои бехатар нигоҳ доред'), () => toast('Матни зеринро нусха гиред')); } catch (e) { toast('Матни зеринро нусха гиред'); }
    },
    'import-text'() { const b = $('#bk'), v = b.value.trim(); if (!v || b.hidden) { b.hidden = false; b.value = ''; b.focus(); return toast('Матни нусхаро ба майдон гузоред ва боз пахш кунед'); } importData(v); },
    async 'reset-progress'() { if (!(await ask('Ҳамаи пешрафт тоза карда шавад? Ин амалро баргардонидан мумкин нест.'))) return; const g = me.goal, ex = me.examDate; me = blankProgress(); me.goal = g; me.examDate = ex; saveMe(); toast('Пешрафт тоза шуд'); render(); },
    async 'delete-profile'() { if (!(await ask('Ҳисоби «' + acct.email + '» ва тамоми пешрафт пурра нест карда шавад?'))) return; await Store.deleteAccount(acct.id); SET.remember = null; SET.lastEmail = ''; await Store.saveSettings(SET); lset('ozmun.remember', null); acct = null; me = null; S.auth = 'register'; renderAuth(); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const f = ACT[el.dataset.act]; if (!f) return;
    if (el.closest('summary')) e.preventDefault();
    f(el.dataset.arg, el);
  });
  document.addEventListener('keydown', e => {
    if (!acct) return; const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'input' || tag === 'select' || document.querySelector('.modal')) return;
    const P = S.practice;
    if (S.tab === 'practice' && P && !S.listen && P.i < P.queue.length) {
      if (!P.shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); ACT['practice-show'](); }
      else if (P.shown && ['1', '2', '3'].indexOf(e.key) >= 0) ACT['practice-grade'](String(parseInt(e.key, 10) - 1));
    } else if (S.tab === 'test' && S.test && !S.test.finished) {
      const it = S.test.items[S.test.i];
      if ((it.pick == null || S.test.mock) && ['1', '2', '3', '4'].indexOf(e.key) >= 0) answerTest(parseInt(e.key, 10) - 1);
      else if (it.pick != null && e.key === 'Enter') ACT['test-next']();
    } else if (S.tab === 'quiz' && S.quiz && !S.quiz.over) {
      const r = S.quiz.round;
      if (S.quiz.mode === 'tf' && r.pick == null && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) ACT['quiz-tf'](e.key === 'ArrowRight' ? '1' : '0');
      else if (r.pick != null && e.key === 'Enter') ACT['quiz-next']();
    }
  });
  window.addEventListener('pagehide', () => { actFlush(); if (Store.mode === 'cloud') Store.flush(); });

  // ================= оғоз =================
  // Ҳисобҳои дар браузер сохташударо ба сервер мегузаронад (агар он ҷо набошанд)
  async function migrateLocalToCloud() {
    const loc = lget(LKEY, null); if (!loc || !loc.accounts) return 0;
    let n = 0; const cloud = await Store.accounts();
    for (const a of Object.values(loc.accounts)) {
      if (cloud.some(c => c.id === a.id || (c.email || '').toLowerCase() === (a.email || '').toLowerCase())) continue;
      try { await Store.saveAccount(a); const pr = loc.progress && loc.progress[a.id]; if (pr) await CAP.db.doc(Store.base() + '/p_' + a.id).set(JSON.parse(JSON.stringify(pr))); n++; } catch (e) { }
    }
    return n;
  }
  async function afterStore() {
    if (Store.mode === 'cloud') { const n = await migrateLocalToCloud(); if (n) toast('Ҳисоби шумо ба сервер гузаронида шуд'); }
    try { SET = Object.assign({}, lget('ozmun.settings', {}), await Store.settings()); } catch (e) { SET = lget('ozmun.settings', {}) || {}; }
    const remId = lget('ozmun.remember', null) || SET.remember;
    if (remId) { try { const a = (await Store.accounts()).find(x => x.id === remId); if (a) return startSession(a, true); } catch (e) { } }
    // агар дар хотир надошт, вале дар сервер танҳо як ҳисоб бошад — почтаро пур мекунем
    if (Store.mode === 'cloud' && !SET.lastEmail) { try { const l = await Store.accounts(); if (l.length === 1) SET.lastEmail = l[0].email; } catch (e) { } }
    if (!acct) renderAuth();
  }
  (async function boot() {
    const initP = Store.init();
    const first = await withTimeout(initP, 9000);
    if (first === '__timeout') {
      app.innerHTML = '<div class="splash"><img src="icon.svg" width="72" height="72" alt=""><p>Озмун</p><span>Пайваст шудан ба сервер…</span><button class="btn" style="margin-top:18px" id="skip">Бе сервер давом додан</button></div>';
      const skipped = await new Promise(res => { $('#skip').onclick = () => res(true); initP.then(() => res(false)); });
      if (skipped) {
        await afterStore(); if (Store.mode === 'local') preloadCaps();
        // агар сервер баъдтар пайваст шавад — ба он мегузарем
        initP.then(async () => { if (Store.mode === 'cloud') { const n = await migrateLocalToCloud(); toast(n ? 'Пайваст шуд — ҳисоб ба сервер гузаронида шуд' : 'Ба сервер пайваст шуд'); if (!acct) afterStore(); else if (me) Store.saveProgress(acct.id, me); } });
        return;
      }
    }
    await afterStore();
    if (Store.mode === 'local') preloadCaps();
  })();
  try { if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
  window.__ozmun = { QS, CATS, Store };
})();
