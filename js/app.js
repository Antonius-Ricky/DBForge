// DBForge UI: sign-in, stage map, question workbench, feedback, stage results, profile.
(function () {
  const { engine, grade, stages, tables } = DBF;
  const app = document.getElementById('app');
  const PASS = 70, HINT_COST = 5;
  // Every upload costs one Vercel Blob operation, so account sync is batched.
  const SYNC_EVERY = 3 * 60 * 1000, HIDE_GAP = 60 * 1000;
  const KEY_GUEST = 'dbforge.v2.guest', KEY_LANG = 'dbforge.lang';
  const KEY_USER = (u) => 'dbforge.v2.user.' + u;
  const METALS = { copper: '#d58049', bronze: '#d2a05a', iron: '#9ea9b5', steel: '#c3d4e4', mythril: '#6fe3d6' };
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TOPICS = {
    select: ['Select Data', 'Select Data', 20], union: ['Select with Union', 'Select dengan Union', 20],
    order: ['Select with Order By', 'Select dengan Order By', 10], alter: ['Alter Table', 'Alter Table', 10],
    view: ['Create View', 'Create View', 20], update: ['Update Data', 'Update Data', 10], delete: ['Delete Data', 'Delete Data', 10]
  };
  const RANKS = [
    ['Apprentice', 'Magang'], ['Copper Rank', 'Peringkat Tembaga'], ['Bronze Rank', 'Peringkat Perunggu'],
    ['Iron Rank', 'Peringkat Besi'], ['Steel Rank', 'Peringkat Baja'], ['Mythril Rank', 'Peringkat Mithril'], ['Grandmaster', 'Grandmaster']
  ];

  const T = {
    loadFail: ['Could not start the SQL engine. Try another browser.', 'Mesin SQL gagal dimulai. Coba browser lain.'],
    heroTitle: ['Forge your <span>SQL</span>', 'Tempa <span>SQL</span>-mu'],
    heroText: ['Five forges, 20 tasks each. Read the task, write the query in MariaDB syntax, strike, and see your score with hints and an explanation. Score 70+ on a stage to unlock the next one.',
      'Lima tempaan, masing-masing 20 soal. Baca soal, tulis query dengan sintaks MariaDB, tempa, lalu lihat skor beserta petunjuk dan penjelasannya. Dapatkan skor 70+ di satu stage untuk membuka stage berikutnya.'],
    cont: ['Continue', 'Lanjutkan'], start: ['Start', 'Mulai'],
    points: ['Forge points', 'Poin tempa'], cleared: ['Stages cleared', 'Stage selesai'], mastered: ['Perfect answers', 'Jawaban sempurna'],
    nextRank: ['Next rank: clear {stage} with {pass}+ to reach {rank}.', 'Rank berikutnya: selesaikan {stage} dengan skor {pass}+ untuk mencapai {rank}.'],
    nextMaster: ['Score 90+ on every stage to become Grandmaster.', 'Dapatkan 90+ di semua stage untuk menjadi Grandmaster.'],
    topRank: ['Highest rank reached. The forge is yours.', 'Rank tertinggi tercapai. Tempaan ini milikmu.'],
    stagesTitle: ['Stages', 'Stage'], stagesNote: ['Each stage follows the topic weights below.', 'Setiap stage mengikuti bobot topik di bawah.'],
    best: ['Best', 'Terbaik'], notPlayed: ['Not forged yet', 'Belum ditempa'], locked: ['Locked', 'Terkunci'],
    unlockNeed: ['Score {pass}+ on the previous stage to unlock.', 'Dapatkan skor {pass}+ di stage sebelumnya untuk membuka.'],
    questions: ['questions', 'soal'], weight: ['weight', 'bobot'],
    map: ['Map', 'Peta'], finish: ['Finish stage', 'Selesaikan stage'],
    freshData: ['Every question starts from the original data shown below.', 'Setiap soal dimulai dari data asli di bawah.'],
    placeholder: ['-- Write your MariaDB query here\n-- Ctrl+Enter to strike', '-- Tulis query MariaDB di sini\n-- Ctrl+Enter untuk menempa'],
    hint: ['Hint', 'Petunjuk'], noHints: ['No more hints', 'Petunjuk habis'], run: ['Test run', 'Coba jalankan'],
    compareIntro: ['This is what your query should produce. Press Test run to compare (not graded).', 'Ini hasil yang harus dihasilkan query-mu. Tekan Coba jalankan untuk membandingkan (tidak dinilai).'],
    correct: ['Correct: your result matches', 'Benar: hasilmu sudah cocok'], notYet: ['Not correct yet', 'Belum benar'], rowsWord: ['rows', 'baris'],
    legendExtra: ['in yours, not expected', 'ada di hasilmu, tidak diharapkan'], legendMiss: ['expected, missing in yours', 'diharapkan, tidak ada di hasilmu'], strike: ['Strike', 'Tempa'],
    noRows: ['(no rows)', '(tidak ada baris)'], emptyQuery: ['Write a query first.', 'Tulis query terlebih dahulu.'],
    titles: [['Flawless forge!', 'Tempaan sempurna!'], ['Solid work', 'Kerja bagus'], ['Needs another heat', 'Perlu dipanaskan lagi'], ['Cracked in the quench', 'Retak saat didinginkan']],
    recorded: ['Recorded score: {s}', 'Skor tercatat: {s}'], hintCost: [' (−{n} for hints)', ' (−{n} karena petunjuk)'],
    lockedScore: [' · model answer was shown, retries no longer count', ' · kunci jawaban sudah dilihat, percobaan ulang tidak dihitung'],
    parts: [['Runs', 'Berjalan'], ['Columns / target', 'Kolom / target'], ['Rows / result', 'Baris / hasil'], ['Requirements', 'Ketentuan']],
    allGood: ['Everything matches the expected result.', 'Semua sesuai dengan hasil yang diharapkan.'],
    yours: ['Your result', 'Hasilmu'], noResult: ['No result: the query did not run (see the error above).', 'Tidak ada hasil: query gagal dijalankan (lihat error di atas).'],
    expected: ['Expected result', 'Hasil yang diharapkan'],
    yoursTable: ['Your {t} table', 'Tabel {t} milikmu'], expectedTable: ['Expected {t} table', 'Tabel {t} yang diharapkan'],
    yoursSchema: ['Your {t} structure', 'Struktur {t} milikmu'], expectedSchema: ['Expected {t} structure', 'Struktur {t} yang diharapkan'],
    explanation: ['Explanation', 'Penjelasan'], model: ['Model answer', 'Contoh jawaban'],
    showModel: ['Show model answer', 'Lihat contoh jawaban'], showModelNote: ['Your score for this question is locked once you look.', 'Skor soal ini terkunci setelah kamu melihatnya.'],
    retry: ['Try again', 'Coba lagi'], next: ['Next', 'Berikutnya'], results: ['See results', 'Lihat hasil'],
    stageDone: ['{stage} complete', '{stage} selesai'], pass: ['PASSED · next stage unlocked', 'LULUS · stage berikutnya terbuka'],
    passLast: ['PASSED · all stages cleared', 'LULUS · semua stage selesai'], fail: ['Not yet: score {pass}+ to pass', 'Belum lulus: butuh skor {pass}+'],
    newBest: ['New best!', 'Rekor baru!'], rankUp: ['Rank up: you are now {rank}', 'Naik rank: kamu sekarang {rank}'],
    replay: ['Forge again', 'Tempa ulang'], nextStage: ['Next stage', 'Stage berikutnya'], backMap: ['Back to map', 'Kembali ke peta'],
    unanswered: ['{n} question(s) not answered yet count as 0. Finish anyway?', '{n} soal yang belum dijawab dihitung 0. Tetap selesaikan?'],
    reset: ['Reset progress', 'Reset progres'], resetAsk: ['Delete all progress and ranks?', 'Hapus semua progres dan rank?'],
    foot: ['Graded in your browser: SQLite set up to behave like older MariaDB versions. Rare syntax may behave differently from real MariaDB.',
      'Dinilai di browser: SQLite yang dibuat berperilaku seperti MariaDB versi lama. Sintaks yang jarang dipakai bisa berbeda dari MariaDB asli.'],
    erdHint: ['click to enlarge', 'klik untuk memperbesar'], hide: ['Hide', 'Sembunyikan'], show: ['Show', 'Tampilkan'], close: ['Close', 'Tutup'],
    study: ['Study', 'Materi'], anvil: ['The Anvil', 'The Anvil'], crucible: ['The Crucible', 'The Crucible'],
    crucibleDone: ['Crucible questions done', 'Soal Crucible selesai'], bestTrial: ['Best Trial by Fire', 'Trial by Fire terbaik'],
    // account
    signIn: ['Sign in', 'Masuk'], signUp: ['Create account', 'Buat akun'], username: ['Username', 'Username'], password: ['Password', 'Kata sandi'],
    displayName: ['Display name', 'Nama tampilan'], guest: ['Continue as guest', 'Lanjut sebagai tamu'],
    guestNote: ['Guest progress stays on this device only.', 'Progres tamu hanya tersimpan di perangkat ini.'],
    userRule: ['3–20 characters: lowercase letters, numbers or _', '3–20 karakter: huruf kecil, angka, atau _'], passRule: ['At least 8 characters', 'Minimal 8 karakter'],
    authTitle: ['Your forge, saved everywhere', 'Tempaanmu, tersimpan di mana saja'],
    authText: ['Sign in to keep your stages, ranks and scores in your account and see your progress on the profile page.',
      'Masuk untuk menyimpan stage, rank, dan skor di akunmu dan melihat perkembanganmu di halaman profil.'],
    working: ['Working…', 'Memproses…'],
    err: {
      invalid_credentials: ['Wrong username or password.', 'Username atau kata sandi salah.'],
      locked: ['Too many wrong attempts. This account is locked for {m} more minute(s).', 'Terlalu banyak percobaan salah. Akun ini dikunci {m} menit lagi.'],
      rate_limited: ['Too many attempts from this network. Try again in {m} minute(s).', 'Terlalu banyak percobaan dari jaringan ini. Coba lagi dalam {m} menit.'],
      username_taken: ['That username is already taken.', 'Username tersebut sudah dipakai.'],
      invalid_username: ['Username: 3–20 characters, lowercase letters, numbers or _.', 'Username: 3–20 karakter, huruf kecil, angka, atau _.'],
      invalid_password: ['Password must be 8–128 characters.', 'Kata sandi harus 8–128 karakter.'],
      invalid_name: ['Enter a display name.', 'Isi nama tampilan.'],
      server_misconfigured: ['The server is not set up yet: check AUTH_SECRET and the Blob store.', 'Server belum dikonfigurasi: periksa AUTH_SECRET dan Blob store.'],
      network: ['Cannot reach the server. Check your connection.', 'Tidak bisa terhubung ke server. Periksa koneksimu.'],
      other: ['Something went wrong. Try again.', 'Terjadi kesalahan. Coba lagi.']
    },
    syncLocal: ['Saved on this device', 'Tersimpan di perangkat ini'], syncSaving: ['Saving…', 'Menyimpan…'], syncPending: ['Saved here · syncs soon', 'Tersimpan di sini · segera disinkron'], syncSaved: ['Saved to your account', 'Tersimpan di akun'],
    syncError: ['Not synced yet, will retry', 'Belum tersinkron, akan dicoba lagi'], syncExpired: ['Signed out, sign in again to sync', 'Sesi berakhir, masuk lagi untuk sinkron'],
    imported: ['Your guest progress was moved into this account.', 'Progres tamumu dipindahkan ke akun ini.'],
    // profile
    profile: ['Profile', 'Profil'], signOut: ['Sign out', 'Keluar'], joined: ['Joined {d}', 'Bergabung {d}'], save: ['Save', 'Simpan'], saved: ['Saved', 'Tersimpan'],
    guestProfile: ['You are playing as a guest', 'Kamu bermain sebagai tamu'], guestProfileNote: ['Create an account to keep this progress safe and use it on any device.', 'Buat akun agar progres ini aman dan bisa dipakai di perangkat mana pun.'],
    statPoints: ['Forge points', 'Poin tempa'], statCleared: ['Stages cleared', 'Stage selesai'], statTried: ['Questions tried', 'Soal dicoba'],
    statPerfect: ['Perfect answers', 'Jawaban sempurna'], statAvg: ['Average best score', 'Rata-rata skor terbaik'], statAttempts: ['Strikes', 'Percobaan'],
    stageProgress: ['Stage progress', 'Progres stage'], stageNote: ['Bar = best stage score; the line marks the pass score of {pass}.', 'Batang = skor stage terbaik; garis menandai nilai lulus {pass}.'],
    topicMastery: ['Topic mastery', 'Penguasaan topik'], topicNote: ['Average of your best score on every question of the topic (not tried = 0).', 'Rata-rata skor terbaik di setiap soal topik tersebut (belum dicoba = 0).'],
    practiceNext: ['Practice next: {t}', 'Latih berikutnya: {t}'], tried: ['{n}/{m} tried', '{n}/{m} dicoba'], runs: ['run(s)', 'kali'],
    recent: ['Recent activity', 'Aktivitas terbaru'], noActivity: ['No answers yet. Strike your first query!', 'Belum ada jawaban. Tempa query pertamamu!'],
    when: ['When', 'Waktu'], stage: ['Stage', 'Stage'], question: ['Question', 'Soal'], topic: ['Topic', 'Topik'], score: ['Score', 'Skor'],
    lastRuns: ['Last runs', 'Percobaan terakhir']
  };

  /* ---------- state ---------- */
  let lang = (() => { const s = localStorage.getItem(KEY_LANG); return s != null ? +s : navigator.language && navigator.language.startsWith('id') ? 1 : 0; })();
  let account = { mode: 'guest', user: null, server: false };
  let store = blankStore();
  let view = { screen: 'loading' };
  const sync = { state: 'local', timer: null, last: 0 };

  function blankStore() { return { v: 2, updatedAt: 0, progress: {}, activity: [], stats: { attempts: 0, hints: 0 }, crucible: { ex: {}, trials: [] } }; }
  function normalize(s) {
    const b = blankStore();
    if (!s || typeof s !== 'object') return b;
    return { ...b, ...s, progress: s.progress || {}, activity: Array.isArray(s.activity) ? s.activity : [], stats: { ...b.stats, ...(s.stats || {}) }, crucible: { ex: {}, trials: [], ...(s.crucible || {}) } };
  }
  const storageKey = () => (account.mode === 'user' ? KEY_USER(account.user.username) : KEY_GUEST);
  function readLocal(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  // localOnly: typed drafts stay on this device and never cause an upload by themselves.
  function save(localOnly) {
    if (!localOnly) store.updatedAt = Date.now();
    try { localStorage.setItem(storageKey(), JSON.stringify(store)); } catch (e) { /* storage blocked */ }
    if (account.mode === 'user' && !localOnly) scheduleSync();
  }
  function prog(key) {
    const p = store.progress[key] || (store.progress[key] = {});
    p.best = p.best ?? null; p.cleared = !!p.cleared; p.mastered = p.mastered || []; p.bests = p.bests || {}; p.history = p.history || [];
    return p;
  }
  function run(key) {
    const p = prog(key);
    if (!p.run || p.run.finished) p.run = { current: 0, answers: {}, finished: false };
    return p.run;
  }
  const unlocked = (i) => i === 0 || prog(stages[i - 1].key).cleared;
  const hasProgress = (s) => s && s.progress && Object.values(s.progress).some((p) => p.best != null || (p.run && Object.keys(p.run.answers || {}).length));

  /* ---------- server ---------- */
  async function api(path, method = 'GET', data, keepalive) {
    const res = await fetch(path, {
      method, credentials: 'same-origin', keepalive: !!keepalive,
      headers: data ? { 'Content-Type': 'application/json' } : {},
      body: data ? JSON.stringify(data) : undefined
    });
    let json = {};
    try { json = await res.json(); } catch (e) { /* empty body */ }
    return { ok: res.ok, status: res.status, data: json };
  }

  function scheduleSync() {
    if (!sync.timer) sync.timer = setTimeout(() => pushProgress(false), SYNC_EVERY);
    setSync('pending');
  }
  // Upload now: finished stage, reset, sign out.
  async function pushProgress(keepalive) {
    clearTimeout(sync.timer);
    sync.timer = null;
    if (account.mode !== 'user') return;
    sync.last = Date.now();
    setSync('saving');
    try {
      const r = await api('/api/user', 'PUT', { progress: store, updatedAt: store.updatedAt }, keepalive);
      if (r.ok) setSync(sync.timer ? 'pending' : 'saved');
      else if (r.status === 401) setSync('expired');
      else { scheduleSync(); setSync('error'); }
    } catch (e) {
      scheduleSync();
      setSync('error');
    }
  }
  function setSync(state) {
    sync.state = state;
    const el = document.getElementById('syncState');
    if (!el) return;
    const map = { local: 'syncLocal', pending: 'syncPending', saving: 'syncSaving', saved: 'syncSaved', error: 'syncError', expired: 'syncExpired' };
    el.className = 'sync ' + state;
    el.title = t(map[state]);
    el.querySelector('span').textContent = t(map[state]);
  }

  function enterAccount(data) {
    account = { mode: 'user', user: data.user, server: true };
    const local = normalize(readLocal(KEY_USER(data.user.username)));
    const remote = data.progress ? normalize({ ...data.progress, updatedAt: data.updatedAt }) : null;
    let notice = null;
    if (remote && remote.updatedAt >= local.updatedAt) store = remote;
    else if (hasProgress(local)) store = local;
    else {
      const guest = normalize(readLocal(KEY_GUEST));
      store = hasProgress(guest) ? guest : blankStore();
      if (hasProgress(guest)) { notice = t('imported'); localStorage.removeItem(KEY_GUEST); }
    }
    if (!remote || store !== remote) save();
    else { try { localStorage.setItem(storageKey(), JSON.stringify(store)); } catch (e) { /* ignore */ } setSync('saved'); }
    if (notice) { toast(notice); pushProgress(false); }
  }
  function enterGuest() {
    account = { mode: 'guest', user: null, server: account.server };
    store = normalize(readLocal(KEY_GUEST));
    setSync('local');
  }

  /* ---------- helpers ---------- */
  const t = (k, vars) => {
    let s = T[k][lang];
    if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]);
    return s;
  };
  const L = (pair) => pair[lang];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const metal = (key) => METALS[key] || '#ff7a1a';
  const effective = (a) => (a && a.score != null ? Math.max(0, a.score - HINT_COST * (a.hints || 0)) : null);
  const scoreClass = (s) => (s == null ? '' : s >= 80 ? 'done' : s >= 50 ? 'mid' : 'low');
  const scoreColor = (s) => (s >= 80 ? 'var(--good)' : s >= 50 ? 'var(--warn)' : 'var(--bad)');
  const stageScore = (st, r) => Math.round(st.questions.reduce((sum, _, i) => sum + (effective(r.answers[i]) || 0), 0) / st.questions.length);
  const initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
  const fmtDate = (ms) => new Date(ms).toLocaleDateString(lang ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtTime = (ms) => new Date(ms).toLocaleString(lang ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function rankIndex() {
    const cleared = stages.filter((s) => prog(s.key).cleared).length;
    const master = stages.every((s) => (prog(s.key).best || 0) >= 90);
    return master ? 6 : cleared;
  }
  const rankMetal = (r) => (r === 0 ? '#ff7a1a' : r === 6 ? '#ffd76a' : metal(stages[r - 1].key));

  const ICONS = {
    book: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 3 1.4V21a4 4 0 0 0-3-1H2zm20 0h-6a4 4 0 0 0-3 1.4V21a4 4 0 0 1 3-1h6z"/></svg>',
    hammer: '<svg viewBox="0 0 24 24"><path d="M2 19.6 13.3 8.3l2.4 2.4L4.4 22zM12 4l4-3 7 7-3 4-2-2-1.3 1.3-5.4-5.4L12.7 4.6z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1zm2 0h8V7a4 4 0 0 0-8 0z"/></svg>'
  };
  const hammerBtn = () => ICONS.hammer.replace('<svg', '<svg width="16" height="16" fill="currentColor" aria-hidden="true"');

  function toast(text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('out'), 3800);
    setTimeout(() => el.remove(), 4400);
  }

  /* ---------- SQL highlighting ---------- */
  const KW = 'SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|AS|ON|JOIN|INNER|LEFT|RIGHT|OUTER|CROSS|UNION|ALL|ORDER|BY|GROUP|HAVING|ASC|DESC|LIMIT|DISTINCT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|ALTER|TABLE|ADD|COLUMN|DROP|CREATE|VIEW|CASE|WHEN|THEN|ELSE|END|BETWEEN|LIKE|EXISTS|DEFAULT|CONSTRAINT|PRIMARY|FOREIGN|KEY|REFERENCES|CHECK|MODIFY|CHANGE|INTERVAL|CASCADE|INT|CHAR|VARCHAR|DATE|DECIMAL';
  const FN = 'COUNT|SUM|AVG|MIN|MAX|UPPER|LOWER|LENGTH|CHAR_LENGTH|LEFT|RIGHT|SUBSTRING|SUBSTRING_INDEX|REPLACE|CONCAT|YEAR|MONTH|DAY|DAYNAME|MONTHNAME|QUARTER|CURDATE|NOW|DATEDIFF|TIMESTAMPDIFF|DATE_ADD|DATE_SUB|DATE_FORMAT|CAST|CONVERT|IFNULL|COALESCE|IF|ROUND|TRIM|LOCATE|LPAD|RPAD';
  const HL = new RegExp(`((?:--\\s|#)[^\\n]*)|('(?:[^'\\\\]|\\\\.|'')*'?|"(?:[^"\\\\]|\\\\.)*"?)|(\`[^\`]*\`?)|\\b(${FN})(?=\\s*\\()|\\b(${KW})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, 'gi');
  function highlight(src) {
    let out = '', last = 0, m;
    HL.lastIndex = 0;
    while ((m = HL.exec(src))) {
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'i' : m[4] ? 'f' : m[5] ? 'k' : 'n';
      out += `<span class="hl-${cls}">${esc(m[0])}</span>`;
      last = HL.lastIndex;
    }
    return out + esc(src.slice(last)) + '\n';
  }

  DBF.highlight = highlight;

  /* ---------- tables ---------- */
  function grid(res, marked, mark) {
    if (!res) return '';
    const body = res.rows.length
      ? res.rows.map((r, i) => `<tr class="${marked && marked.has(i) ? mark : ''}">${r.map((v) => (v === null ? '<td class="null">NULL</td>' : `<td>${esc(typeof v === 'number' ? +v.toFixed(4) : v)}</td>`)).join('')}</tr>`).join('')
      : `<tr><td class="null" colspan="${res.columns.length || 1}">${t('noRows')}</td></tr>`;
    return `<div class="grid-wrap"><table class="grid"><thead><tr>${res.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  const META = engine.initialMeta();
  function tablePanel(q) {
    const active = view.tab && q.tables.includes(view.tab) ? view.tab : q.tables[0];
    const tb = tables[active], meta = META[active];
    const pk = (meta.constraints.find((c) => c.kind === 'pk') || { cols: [] }).cols;
    const schema = tb.columns.map(([c, type]) => `<span class="${pk.includes(c) ? 'pk' : ''}">${esc(c)} <em>${esc(type)}</em></span>`).join('');
    const cons = meta.constraints.filter((c) => c.kind !== 'pk').map((c) => c.kind === 'fk'
      ? `FK ${esc(c.cols.join(', '))} → ${esc(c.ref)}(${esc(c.refCols.join(', '))})`
      : `${c.kind.toUpperCase()} ${esc(c.name)}: ${esc(c.expr || c.cols.join(', '))}`);
    return `<div class="tables">
      <div class="tabs" role="tablist">${q.tables.map((n) => `<button role="tab" data-action="tab" data-tab="${n}" class="${n === active ? 'on' : ''}" aria-selected="${n === active}">${n} <span class="muted">${tables[n].rows.length}</span></button>`).join('')}</div>
      <div class="schema">${schema}</div>
      ${cons.length ? `<div class="constraints">${cons.join(' · ')}</div>` : ''}
      ${grid({ columns: tb.columns.map((c) => c[0]), rows: tb.rows })}</div>`;
  }

  const KEY_ERD = 'dbforge.erd';
  function erdPanel(q) {
    const open = localStorage.getItem(KEY_ERD) !== 'hidden';
    return `<div class="erd-panel">
      <div class="erd-bar"><b>ERD</b><span class="muted small">${open ? t('erdHint') : ''}</span>
        <button class="btn sm ghost" data-action="erdToggle" aria-expanded="${open}">${open ? t('hide') : t('show')}</button></div>
      ${open ? `<button class="erd-zoom" data-action="erdZoom" aria-label="${t('erdHint')}">${DBF.erd(q.tables)}</button>` : ''}
    </div>`;
  }
  function openErd(used) {
    const el = document.createElement('div');
    el.className = 'erd-modal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'ERD');
    el.innerHTML = `<div class="panel erd-modal-box">${DBF.erd(used)}<button class="btn">${t('close')}</button></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('button')) el.remove(); });
    document.body.appendChild(el);
    el.querySelector('button').focus();
  }
  const closeErd = () => document.querySelectorAll('.erd-modal').forEach((el) => el.remove());

  /* ---------- auth screen ---------- */
  function auth() {
    const mode = view.mode || 'login';
    app.innerHTML = `<section class="auth fade-in">
      <div class="auth-intro">
        <h1>${t('heroTitle')}</h1>
        <h2>${t('authTitle')}</h2>
        <p class="muted">${t('authText')}</p>
      </div>
      <div class="panel auth-card">
        <div class="seg" role="tablist">
          <button role="tab" data-action="authMode" data-mode="login" class="${mode === 'login' ? 'on' : ''}" aria-selected="${mode === 'login'}">${t('signIn')}</button>
          <button role="tab" data-action="authMode" data-mode="register" class="${mode === 'register' ? 'on' : ''}" aria-selected="${mode === 'register'}">${t('signUp')}</button>
        </div>
        <form id="authForm" novalidate>
          <label>${t('username')}<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required>
            ${mode === 'register' ? `<small>${t('userRule')}</small>` : ''}</label>
          ${mode === 'register' ? `<label>${t('displayName')}<input name="displayName" autocomplete="nickname" maxlength="40"></label>` : ''}
          <label>${t('password')}<input name="password" type="password" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" maxlength="128" required>
            ${mode === 'register' ? `<small>${t('passRule')}</small>` : ''}</label>
          <div class="error" id="authError" role="alert" hidden></div>
          <button class="btn primary wide" type="submit">${mode === 'register' ? t('signUp') : t('signIn')}</button>
        </form>
        <div class="auth-guest">
          <button class="btn ghost wide" data-action="guest">${t('guest')}</button>
          <small class="muted">${t('guestNote')}</small>
        </div>
      </div>
    </section>`;
    const first = app.querySelector('input[name=username]');
    if (first) first.focus();
  }

  function authError(code, retryAfter) {
    const m = Math.max(1, Math.ceil((retryAfter || 60) / 60));
    const key = code === 'invalid_credentials' && retryAfter ? 'locked' : code;
    const pair = T.err[key] || T.err.other;
    return pair[lang].replace('{m}', m);
  }

  async function submitAuth(form) {
    const mode = view.mode || 'login';
    const data = Object.fromEntries(new FormData(form));
    const box = document.getElementById('authError');
    const btn = form.querySelector('button[type=submit]');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t('working');
    box.hidden = true;
    try {
      const r = await api('/api/auth?action=' + mode, 'POST', data);
      if (!r.ok) throw Object.assign(new Error('auth'), { code: r.data.error, retryAfter: r.data.retryAfter });
      const me = await api('/api/user');
      if (!me.ok) throw Object.assign(new Error('auth'), { code: me.data.error });
      enterAccount(me.data);
      go('home');
    } catch (e) {
      box.textContent = authError(e.code || (e instanceof TypeError ? 'network' : 'other'), e.retryAfter);
      box.hidden = false;
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  /* ---------- home ---------- */
  function home() {
    const r = rankIndex();
    const points = stages.reduce((s, st) => s + (prog(st.key).best || 0), 0);
    const cleared = stages.filter((s) => prog(s.key).cleared).length;
    const mastered = stages.reduce((s, st) => s + prog(st.key).mastered.length, 0);
    const nextIdx = stages.findIndex((s) => !prog(s.key).cleared);
    const next = r === 6 ? t('topRank') : nextIdx >= 0
      ? t('nextRank', { stage: L(stages[nextIdx].name), pass: PASS, rank: L(RANKS[nextIdx + 1]) }) : t('nextMaster');
    const resumeIdx = nextIdx >= 0 ? nextIdx : stages.length - 1;
    const resumeRun = prog(stages[resumeIdx].key).run;
    const resuming = resumeRun && !resumeRun.finished && Object.keys(resumeRun.answers).length;

    const nodes = stages.map((st, i) => {
      const p = prog(st.key), open = unlocked(i);
      const r2 = p.run && !p.run.finished ? p.run : null;
      const done = r2 ? Object.values(r2.answers).filter((a) => a.score != null).length : 0;
      const cls = [!open && 'locked', i === resumeIdx && open && 'current', store.justUnlocked === st.key && 'unlocking'].filter(Boolean).join(' ');
      return `<button class="node ${cls}" style="--metal:${metal(st.key)}" data-action="${open ? 'stage' : ''}" data-stage="${i}" ${open ? '' : 'aria-disabled="true"'} aria-label="${esc(L(st.name))}${open ? '' : ' (' + t('locked') + ')'}">
        <div class="ingot"><b>${ROMAN[i]}</b>${!open || store.justUnlocked === st.key ? `<div class="lock">${ICONS.lock}</div>` : ''}</div>
        <h3>${esc(L(st.name))}</h3>
        <div class="sub">${open ? esc(L(st.blurb)) : t('unlockNeed', { pass: PASS })}</div>
        <div class="best">${p.best != null ? `${t('best')}: ${p.best}` : open ? t('notPlayed') : t('locked')}</div>
        <div class="bar"><i style="width:${(done / st.questions.length) * 100}%"></i></div>
      </button>`;
    }).join('');

    const legend = Object.entries(TOPICS).map(([k, v]) => {
      const n = stages[0].questions.filter((q) => q.topic === k).length;
      return `<div><b>${v[2]}</b>${esc(v[lang])}<br><span>${n} ${t('questions')} · ${t('weight')} ${v[2]}</span></div>`;
    }).join('');

    app.innerHTML = `<section class="fade-in">
      <div class="hero">
        <div>
          <span class="eyebrow">${t('anvil')}</span>
          <h1>${t('heroTitle')}</h1>
          <p>${t('heroText')}</p>
          <div class="hero-actions">
            <button class="btn primary" data-action="stage" data-stage="${resumeIdx}">${hammerBtn()} ${resuming ? t('cont') : t('start')}: ${esc(L(stages[resumeIdx].name))}</button>
            <button class="btn" data-action="study">${ICONS.book} ${t('study')}</button>
          </div>
        </div>
        <button class="panel rank-card" style="--metal:${rankMetal(r)}" data-action="profile">
          <div class="rank-top"><div class="rank-medal">${ICONS.hammer}</div><div><span class="muted">Rank</span><h2>${esc(L(RANKS[r]))}</h2></div></div>
          <div class="rank-stats">
            <div><b>${points}</b><span>${t('points')} / ${stages.length * 100}</span></div>
            <div><b>${cleared}/${stages.length}</b><span>${t('cleared')}</span></div>
            <div><b>${mastered}</b><span>${t('mastered')}</span></div>
          </div>
          <div class="rank-next">${esc(next)}</div>
        </button>
      </div>
      <div class="map-title"><h2>${t('stagesTitle')}</h2><span class="muted">${t('stagesNote')}</span></div>
      <div class="map">${nodes}</div>
      <div class="legend">${legend}</div>
    </section>`;

    if (store.justUnlocked) {
      delete store.justUnlocked;
      save();
    }
  }

  /* ---------- question ---------- */
  function forge() {
    const st = stages[view.stage], key = st.key, r = run(key);
    const i = r.current, q = st.questions[i], a = r.answers[i] || {};
    const total = st.questions.length;
    const answered = Object.values(r.answers).filter((x) => x.score != null).length;
    const pips = st.questions.map((_, k) => {
      const s = effective(r.answers[k]);
      return `<button data-action="goto" data-q="${k}" class="${scoreClass(s)} ${k === i ? 'here' : ''}" aria-label="${k + 1}${s != null ? ': ' + s : ''}"></button>`;
    }).join('');
    const hints = q.hints.slice(0, a.hints || 0).map((h, k) => `<div class="hint fade-in"><b>${t('hint')} ${k + 1}</b>${esc(L(h))}</div>`).join('');
    const hintsLeft = (a.hints || 0) < q.hints.length;

    app.innerHTML = `<section class="fade-in" style="--metal:${metal(key)}">
      <div class="forge-head">
        <button class="btn ghost" data-action="home">← ${t('map')}</button>
        <h2>${ROMAN[view.stage]} · ${esc(L(st.name))}</h2>
        <div class="progress"><div class="molten"><i id="molten"></i></div><div class="pips">${pips}</div></div>
        <span class="counter">${i + 1} / ${total}</span>
        <button class="btn" data-action="finish">${t('finish')}</button>
      </div>
      <div class="forge">
        <div class="panel task">
          <div class="task-meta"><span class="tag">${esc(L(TOPICS[q.topic]))}</span><span class="points">${t('weight')} ${TOPICS[q.topic][2]}</span></div>
          <div class="task-text">${esc(L(q.task))}</div>
          <div class="keys">(${q.keys.map(esc).join(', ')})</div>
          <div class="muted small">${t('freshData')}</div>
          ${erdPanel(q)}
          ${tablePanel(q)}
        </div>
        <div class="workbench" id="bench">
          <div class="editor">
            <div class="editor-bar"><span>query.sql · MariaDB</span><span>Ctrl+Enter</span></div>
            <div class="code"><pre id="hl" aria-hidden="true"></pre><textarea id="sql" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="SQL query" placeholder="${esc(t('placeholder'))}"></textarea></div>
          </div>
          <div class="actions">
            <button class="btn" data-action="hint" ${hintsLeft && !a.revealed ? '' : 'disabled'}>${hintsLeft ? `${t('hint')} (−${HINT_COST})` : t('noHints')}</button>
            <button class="btn" data-action="run" title="Ctrl+Shift+Enter">▷ ${t('run')}</button>
            <span class="spacer"></span>
            <button class="btn primary" data-action="strike">${hammerBtn()} ${t('strike')} <kbd>Ctrl+↵</kbd></button>
          </div>
          <div class="hints">${hints}</div>
          <div id="preview"></div>
        </div>
      </div>
      <div id="feedback"></div>
    </section>`;

    const ta = document.getElementById('sql');
    ta.value = a.draft != null ? a.draft : a.sql || '';
    syncHighlight();
    showCompare();
    requestAnimationFrame(() => { document.getElementById('molten').style.width = (answered / total) * 100 + '%'; });
    if (view.feedback) renderFeedback(view.feedback, false);
    else ta.focus();
  }

  function syncHighlight() {
    const ta = document.getElementById('sql'), hl = document.getElementById('hl');
    if (!ta) return;
    hl.innerHTML = highlight(ta.value);
    hl.scrollTop = ta.scrollTop;
  }

  function current() {
    const st = stages[view.stage], r = run(st.key);
    if (!r.answers[r.current]) r.answers[r.current] = { score: null, hints: 0 };
    return { st, r, q: st.questions[r.current], a: r.answers[r.current] };
  }

  /* ---------- your result vs expected ---------- */
  const cell = (v) => (v === null ? '∅' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v));
  const rowKey = (r) => JSON.stringify(r.map(cell));
  // Rows of a that have no partner in b.
  function unmatched(a, b) {
    const left = new Map();
    b.rows.forEach((r) => left.set(rowKey(r), (left.get(rowKey(r)) || 0) + 1));
    const out = new Set();
    a.rows.forEach((r, i) => {
      const k = rowKey(r);
      if (left.get(k)) left.set(k, left.get(k) - 1);
      else out.add(i);
    });
    return out;
  }

  const answers = new WeakMap();
  const answerOf = (q) => {
    if (!answers.has(q)) answers.set(q, grade(q, q.sql));
    return answers.get(q);
  };

  function comparePanel() {
    const { q, a, r } = current();
    const check = view.check && view.check.at === r.current ? view.check : null;
    const res = check && check.result;
    const ref = answerOf(q);
    const table = (res && res.table) || ref.table || q.tables[0];
    const state = ['update', 'delete'].includes(q.topic);
    const schema = q.topic === 'alter';
    let expected = (res && res.expected) || ref.expected;
    // For ALTER TABLE the rule text of a constraint is the answer, so hide it until solved.
    if (schema && !a.revealed && !(res && res.score === 100))
      expected = { columns: expected.columns, rows: expected.rows.map((row) => (/^(CHECK|FOREIGN KEY)$/.test(row[1]) ? [row[0], row[1], row[2], '…'] : row)) };
    const eLabel = schema ? t('expectedSchema', { t: table }) : state ? t('expectedTable', { t: table }) : t('expected');
    const yLabel = schema ? t('yoursSchema', { t: table }) : state ? t('yoursTable', { t: table }) : t('yours');

    let status = '', yours = '', miss = null;
    if (!res) status = `<p class="muted small">${t('compareIntro')}</p>`;
    else {
      const ok = res.score === 100;
      const notes = res.notes.map((n) => `<li>${esc(L([n.en, n.id]))}</li>`).join('');
      status = `<div class="check ${ok ? 'ok' : 'no'}" role="status">${ok ? '✓ ' + t('correct') : '✗ ' + t('notYet')}</div>${notes ? `<ul class="notes">${notes}</ul>` : ''}`;
      if (res.got) {
        const same = res.got.columns.length === res.expected.columns.length;
        const extra = same ? unmatched(res.got, res.expected) : new Set();
        miss = same && !schema ? unmatched(res.expected, res.got) : null;
        yours = `<div><h3>${esc(yLabel)} <span class="muted">· ${res.got.rows.length} ${t('rowsWord')}</span></h3>${grid(res.got, extra, 'extra')}</div>`;
      }
    }
    const legend = res && res.score < 100 && res.got ? `<p class="legend-diff small muted"><span class="sw extra"></span>${t('legendExtra')} <span class="sw miss"></span>${t('legendMiss')}</p>` : '';
    return `<div class="panel preview fade-in">${status}${yours}
      <div><h3>${esc(eLabel)} <span class="muted">· ${expected.rows.length} ${t('rowsWord')}</span></h3>${grid(expected, miss, 'miss')}</div>${legend}</div>`;
  }

  function showCompare() {
    const box = document.getElementById('preview');
    if (box) box.innerHTML = comparePanel();
  }

  function testRun() {
    const { q, r } = current();
    const sql = document.getElementById('sql').value;
    if (!sql.trim()) return (document.getElementById('preview').innerHTML = `<div class="error">${t('emptyQuery')}</div>`);
    view.check = { at: r.current, result: grade(q, sql) };
    showCompare();
  }

  function recordBest(st, idx, a) {
    const p = prog(st.key), e = effective(a);
    if (e != null && (p.bests[idx] == null || e > p.bests[idx])) p.bests[idx] = e;
  }

  function strike() {
    const { st, r, q, a } = current();
    const sql = document.getElementById('sql').value;
    if (!sql.trim()) return (document.getElementById('preview').innerHTML = `<div class="error">${t('emptyQuery')}</div>`);
    const result = grade(q, sql);
    a.sql = sql;
    a.draft = sql;
    a.attempts = (a.attempts || 0) + 1;
    if (!a.revealed && (a.score == null || result.score > a.score)) a.score = result.score;
    const p = prog(st.key);
    if (result.score === 100 && !p.mastered.includes(r.current)) p.mastered.push(r.current);
    recordBest(st, r.current, a);
    store.stats.attempts++;
    store.activity.unshift({ t: Date.now(), s: view.stage, q: r.current, topic: q.topic, score: result.score });
    store.activity = store.activity.slice(0, 40);
    save();
    view.feedback = { result, at: r.current };
    view.check = { at: r.current, result };
    animateStrike(() => {
      forge();
      renderFeedback(view.feedback, true);
    });
  }

  function animateStrike(done) {
    if (reduced) return done();
    const s = document.getElementById('strike'), sparks = s.querySelector('.sparks');
    sparks.innerHTML = Array.from({ length: 16 }, () => {
      const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 110;
      return `<i style="--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist - 30}px"></i>`;
    }).join('');
    s.classList.remove('go');
    void s.offsetWidth;
    s.classList.add('go');
    const bench = document.getElementById('bench');
    if (bench) { bench.classList.remove('shake'); void bench.offsetWidth; bench.classList.add('shake'); }
    setTimeout(done, 520);
    setTimeout(() => s.classList.remove('go'), 1150);
  }

  function renderFeedback(fb, animate) {
    const { st, r, q, a } = current();
    if (fb.at !== r.current) return;
    const res = fb.result, score = res.score;
    const title = T.titles[score === 100 ? 0 : score >= 80 ? 1 : score >= 50 ? 2 : 3][lang];
    const rec = t('recorded', { s: effective(a) }) + (a.hints ? t('hintCost', { n: a.hints * HINT_COST }) : '') + (a.revealed ? t('lockedScore') : '');
    const maxes = [20, 25, 40, 15];
    const parts = res.parts.map((p, k) => `<div><span>${T.parts[k][lang]}</span><b>${p}/${maxes[k]}</b><i style="--w:${(p / maxes[k]) * 100}%;--c:${scoreColor((p / maxes[k]) * 100)}"></i></div>`).join('');
    const notes = res.notes.length ? res.notes.map((n) => `<li>${esc(L([n.en, n.id]))}</li>`).join('') : `<li class="ok">${t('allGood')}</li>`;
    const showModel = a.revealed || score === 100;
    const last = r.current === st.questions.length - 1;

    document.getElementById('feedback').innerHTML = `<div class="panel feedback fade-in" style="--metal:${metal(st.key)}">
      <div class="fb-top">
        <div class="ring" id="ring" style="--c:${scoreColor(score)}"><div><b id="ringNum">0</b><span>/ 100</span></div></div>
        <div>
          <h3 class="fb-title">${esc(title)}</h3>
          <div class="muted">${esc(rec)}</div>
          <div class="breakdown">${parts}</div>
        </div>
      </div>
      <ul class="notes">${notes}</ul>
      <div class="explain">
        <div><h3>${t('explanation')}</h3><p>${esc(L(q.explain))}</p></div>
        ${showModel ? `<div><h3>${t('model')}</h3><div class="answer">${highlight(q.sql)}</div></div>`
          : `<div><button class="btn reveal" data-action="reveal">${t('showModel')}</button> <span class="muted small">${t('showModelNote')}</span></div>`}
      </div>
      <div class="actions">
        <button class="btn" data-action="retry">↺ ${t('retry')}</button>
        <span class="spacer"></span>
        <button class="btn primary" data-action="${last ? 'finish' : 'next'}">${last ? t('results') : t('next')} →</button>
      </div>
    </div>`;
    const ring = document.getElementById('ring');
    countUp(document.getElementById('ringNum'), score, animate, (v) => ring.style.setProperty('--p', v));
    showCompare();
    if (animate) document.getElementById('feedback').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  function countUp(el, target, animate, onStep) {
    if (!animate || reduced) { el.textContent = target; if (onStep) onStep(target); return; }
    const t0 = performance.now(), dur = 900;
    const step = (now) => {
      if (!el.isConnected) return; // the screen changed before the animation ended
      const k = Math.min(1, (now - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
      el.textContent = v;
      if (onStep) onStep(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- results ---------- */
  function finishStage() {
    const st = stages[view.stage], p = prog(st.key), r = run(st.key);
    const missing = st.questions.length - Object.values(r.answers).filter((a) => a.score != null).length;
    if (missing && !confirm(t('unanswered', { n: missing }))) return;
    const rankBefore = rankIndex();
    const score = stageScore(st, r);
    const newBest = p.best == null || score > p.best;
    if (newBest) p.best = score;
    const wasCleared = p.cleared;
    if (score >= PASS) p.cleared = true;
    const next = stages[view.stage + 1];
    if (!wasCleared && p.cleared && next) store.justUnlocked = next.key;
    p.history.push({ t: Date.now(), score });
    p.history = p.history.slice(-10);
    r.finished = true;
    save();
    pushProgress(false);
    view = { screen: 'results', stage: view.stage, data: { score, newBest, answers: r.answers, rankBefore, rankAfter: rankIndex() } };
    render();
  }

  function results() {
    const st = stages[view.stage], d = view.data, passed = d.score >= PASS;
    const next = stages[view.stage + 1];
    const pips = st.questions.map((_, k) => {
      const s = effective(d.answers[k]);
      return `<button class="${scoreClass(s) || ''}" style="${s == null ? '' : 'background:' + scoreColor(s)}" tabindex="-1">${s == null ? '–' : s}</button>`;
    }).join('');
    const topics = Object.keys(TOPICS).map((k) => {
      const idx = st.questions.map((q, i) => (q.topic === k ? i : -1)).filter((i) => i >= 0);
      const avg = Math.round(idx.reduce((s, i) => s + (effective(d.answers[i]) || 0), 0) / idx.length);
      return `<div><b style="color:${scoreColor(avg)}">${avg}</b><span>${esc(L(TOPICS[k]))}</span></div>`;
    }).join('');
    app.innerHTML = `<section class="panel results fade-in" style="--metal:${metal(st.key)}">
      <span class="tag">${ROMAN[view.stage]} · ${esc(L(st.name))}</span>
      <h1>${t('stageDone', { stage: esc(L(st.name)) })}</h1>
      <div class="big-score" id="bigScore">0</div>
      <div class="verdict ${passed ? 'pass' : 'fail'}">${passed ? (next ? t('pass') : t('passLast')) : t('fail', { pass: PASS })}${d.newBest ? ' · ' + t('newBest') : ''}</div>
      ${d.rankAfter > d.rankBefore ? `<div class="rankup" style="--metal:${rankMetal(d.rankAfter)}">${t('rankUp', { rank: esc(L(RANKS[d.rankAfter])) })}</div>` : ''}
      <div class="pips" style="grid-template-columns:repeat(${st.questions.length},1fr)">${pips}</div>
      <div class="topic-scores">${topics}</div>
      <div class="actions">
        <button class="btn" data-action="stage" data-stage="${view.stage}">↺ ${t('replay')}</button>
        <button class="btn" data-action="home">${t('backMap')}</button>
        ${passed && next ? `<button class="btn primary" data-action="stage" data-stage="${view.stage + 1}">${t('nextStage')} →</button>` : ''}
      </div>
    </section>`;
    countUp(document.getElementById('bigScore'), d.score, true);
  }

  /* ---------- profile ---------- */
  function profile() {
    const r = rankIndex();
    const allBests = stages.flatMap((st) => Object.values(prog(st.key).bests));
    const points = stages.reduce((s, st) => s + (prog(st.key).best || 0), 0);
    const cleared = stages.filter((s) => prog(s.key).cleared).length;
    const perfect = stages.reduce((s, st) => s + prog(st.key).mastered.length, 0);
    const totalQ = stages.reduce((s, st) => s + st.questions.length, 0);
    const avg = allBests.length ? Math.round(allBests.reduce((a, b) => a + b, 0) / allBests.length) : 0;
    const user = account.user;
    const name = user ? user.displayName : t('guestProfile');

    const tiles = [
      [points, t('statPoints'), `/ ${stages.length * 100}`], [cleared, t('statCleared'), `/ ${stages.length}`],
      [allBests.length, t('statTried'), `/ ${totalQ}`], [perfect, t('statPerfect'), `/ ${totalQ}`],
      [avg, t('statAvg'), '/ 100'], [store.stats.attempts, t('statAttempts'), '']
    ].map(([v, label, of]) => `<div class="tile"><b>${v}<small>${of}</small></b><span>${label}</span></div>`).join('');

    const stageRows = stages.map((st, i) => {
      const p = prog(st.key), best = p.best || 0;
      const tried = Object.keys(p.bests).length;
      const spark = p.history.map((h) => `<i style="height:${Math.max(4, h.score)}%" title="${fmtDate(h.t)}: ${h.score}"></i>`).join('');
      return `<div class="srow" style="--metal:${metal(st.key)}">
        <div class="srow-name"><span class="dot"></span>${ROMAN[i]} · ${esc(L(st.name))}</div>
        <div class="hbar" title="${t('best')}: ${p.best == null ? '–' : best}"><i style="width:${best}%"></i><span class="pass" style="left:${PASS}%"></span></div>
        <div class="srow-val">${p.best == null ? '–' : best}</div>
        <div class="srow-meta">${t('tried', { n: tried, m: st.questions.length })}${p.history.length ? ` · ${p.history.length} ${t('runs')}` : ''}</div>
        <div class="spark" aria-label="${t('lastRuns')}">${spark}</div>
      </div>`;
    }).join('');

    const topicStats = Object.keys(TOPICS).map((k) => {
      let sum = 0, n = 0, tried = 0;
      stages.forEach((st) => st.questions.forEach((q, i) => {
        if (q.topic !== k) return;
        n++;
        const b = prog(st.key).bests[i];
        if (b != null) { sum += b; tried++; }
      }));
      return { k, avg: Math.round(sum / n), tried, n };
    });
    const weakest = topicStats.slice().sort((a, b) => a.avg - b.avg)[0];
    const topicRows = topicStats.map((s) => `<div class="trow">
        <div class="trow-name">${esc(L(TOPICS[s.k]))}</div>
        <div class="hbar" title="${esc(L(TOPICS[s.k]))}: ${s.avg}"><i style="width:${s.avg}%"></i></div>
        <div class="srow-val">${s.avg}</div>
        <div class="srow-meta">${t('tried', { n: s.tried, m: s.n })}</div>
      </div>`).join('');

    const activity = store.activity.slice(0, 12).map((x) => `<tr>
        <td>${fmtTime(x.t)}</td><td>${ROMAN[x.s]} · ${esc(L(stages[x.s].name))}</td><td>${x.q + 1}</td>
        <td>${esc(L(TOPICS[x.topic]))}</td><td><span class="score-dot" style="background:${scoreColor(x.score)}"></span>${x.score}</td></tr>`).join('');

    app.innerHTML = `<section class="profile fade-in">
      <div class="panel profile-card" style="--metal:${rankMetal(r)}">
        <div class="avatar">${esc(initials(user ? user.displayName : 'G'))}</div>
        <div class="profile-id">
          ${user ? `<form id="nameForm" class="name-form"><input name="displayName" value="${esc(user.displayName)}" maxlength="40" aria-label="${t('displayName')}"><button class="btn" type="submit">${t('save')}</button></form>
            <div class="muted">@${esc(user.username)} · ${t('joined', { d: fmtDate(user.createdAt) })}</div>`
          : `<h1>${esc(name)}</h1><div class="muted">${t('guestProfileNote')}</div>`}
        </div>
        <div class="profile-rank"><span class="medal" style="--metal:${rankMetal(r)}">${r === 6 ? '★' : r}</span><div><span class="muted">Rank</span><b>${esc(L(RANKS[r]))}</b></div></div>
        ${user ? `<button class="btn ghost" data-action="logout">${t('signOut')}</button>` : account.server ? `<button class="btn primary" data-action="toAuth">${t('signIn')}</button>` : ''}
      </div>
      <div class="tiles">${tiles}</div>
      <div class="tiles">
        <div class="tile"><b>${Object.keys(store.crucible.ex).length}<small>/ ${Object.keys(DBF.crucible.exercises).length}</small></b><span>${t('crucibleDone')}</span></div>
        <div class="tile"><b>${store.crucible.trials.length ? Math.max(...store.crucible.trials.map((x) => x.total)) : '–'}<small>/ 100</small></b><span>${t('bestTrial')}</span></div>
      </div>
      <div class="profile-grid">
        <div class="panel pcard">
          <h2>${t('stageProgress')}</h2><p class="muted small">${t('stageNote', { pass: PASS })}</p>
          <div class="srows">${stageRows}</div>
        </div>
        <div class="panel pcard">
          <h2>${t('topicMastery')}</h2><p class="muted small">${t('topicNote')}</p>
          <div class="trows">${topicRows}</div>
          <p class="next-up">${t('practiceNext', { t: esc(L(TOPICS[weakest.k])) })}</p>
        </div>
      </div>
      <div class="panel pcard">
        <h2>${t('recent')}</h2>
        ${activity ? `<div class="grid-wrap"><table class="grid"><thead><tr><th>${t('when')}</th><th>${t('stage')}</th><th>${t('question')}</th><th>${t('topic')}</th><th>${t('score')}</th></tr></thead><tbody>${activity}</tbody></table></div>`
          : `<p class="muted">${t('noActivity')}</p>`}
      </div>
      <p style="text-align:right"><button class="btn ghost" data-action="reset">${t('reset')}</button></p>
    </section>`;
  }

  /* ---------- wiring ---------- */
  function renderHeader() {
    document.documentElement.lang = lang ? 'id' : 'en';
    document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('on', +b.dataset.lang === lang));
    const r = rankIndex();
    document.getElementById('rankChip').innerHTML = `<span class="medal" style="--metal:${rankMetal(r)}">${r === 6 ? '★' : r}</span>${esc(L(RANKS[r]))}`;
    const acct = document.getElementById('account');
    if (view.screen === 'auth' || view.screen === 'loading') acct.innerHTML = '';
    else if (account.mode === 'user') acct.innerHTML = `${account.user.isAdmin ? '<button class="btn sm admin-btn" data-action="admin">Admin</button>' : ''}<button class="avatar-btn" data-action="profile" aria-label="${t('profile')}"><span class="avatar sm">${esc(initials(account.user.displayName))}</span><span class="who">${esc(account.user.displayName)}</span></button>`;
    else acct.innerHTML = `<button class="btn ghost sm" data-action="profile">${t('profile')}</button>${account.server ? `<button class="btn sm" data-action="toAuth">${t('signIn')}</button>` : ''}`;
    const nav = document.getElementById('sectionNav');
    nav.hidden = view.screen === 'auth' || view.screen === 'loading';
    const inCrucible = view.screen === 'crucible';
    nav.innerHTML = `<button data-action="home" class="${inCrucible || view.screen === 'admin' ? '' : 'on'}">${t('anvil')}</button><button data-action="crucible" class="${inCrucible ? 'on' : ''}">${t('crucible')}</button>`;
    document.getElementById('syncState').hidden = view.screen === 'auth' || view.screen === 'loading';
    setSync(sync.state);
    document.getElementById('foot').textContent = t('foot');
  }

  function render() {
    renderHeader();
    if (view.screen === 'auth') auth();
    else if (view.screen === 'home') home();
    else if (view.screen === 'forge') forge();
    else if (view.screen === 'results') results();
    else if (view.screen === 'profile') profile();
    else if (view.screen === 'crucible') DBF.crucibleUI.render(app, { lang, data: store.crucible, save, toast });
    else if (view.screen === 'study') DBF.study.render(app, {
      lang,
      get done() { return store.lessons || []; },
      markDone: (id) => {
        if ((store.lessons || []).includes(id)) return;
        store.lessons = (store.lessons || []).concat(id);
        save();
      },
      openErd
    });
    else if (view.screen === 'admin') DBF.admin.render(app, { lang, api });
  }

  function go(screen, extra) {
    view = Object.assign({ screen }, extra || {});
    render();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  function saveDraft() {
    const ta = document.getElementById('sql');
    if (!ta || view.screen !== 'forge') return;
    const { a } = current();
    if (a.draft === ta.value) return;
    a.draft = ta.value;
    save(true);
  }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action], [data-lang]');
    if (!el) return;
    if (el.dataset.lang != null) {
      saveDraft();
      lang = +el.dataset.lang;
      localStorage.setItem(KEY_LANG, lang);
      return render();
    }
    const act = el.dataset.action;
    if (!act) return;
    if (!['tab', 'erdZoom', 'erdToggle'].includes(act)) saveDraft();
    if (act === 'home') return go('home');
    if (act === 'profile') return go('profile');
    if (act === 'study') { DBF.study.home(); return go('study'); }
    if (act === 'crucible') { DBF.crucibleUI.home(); return go('crucible'); }
    if (act === 'admin') return go('admin');
    if (act === 'authMode') return go('auth', { mode: el.dataset.mode });
    if (act === 'toAuth') return go('auth', { mode: 'login' });
    if (act === 'guest') { enterGuest(); return go('home'); }
    if (act === 'logout') {
      if (sync.timer) await pushProgress(false);
      await api('/api/auth?action=logout', 'POST', {}).catch(() => {});
      enterGuest();
      DBF.admin.clear();
      return go('auth', { mode: 'login' });
    }
    if (act === 'reset') {
      if (!confirm(t('resetAsk'))) return;
      store = blankStore();
      save();
      pushProgress(false);
      return render();
    }
    if (act === 'stage') {
      const idx = +el.dataset.stage;
      if (!unlocked(idx)) return;
      run(stages[idx].key);
      save();
      return go('forge', { stage: idx });
    }
    if (view.screen !== 'forge') return;
    const { st, r, q, a } = current();
    if (act === 'erdZoom') return openErd(q.tables);
    if (act === 'erdToggle') {
      localStorage.setItem(KEY_ERD, localStorage.getItem(KEY_ERD) === 'hidden' ? 'shown' : 'hidden');
      const keep = document.getElementById('sql').value;
      forge();
      document.getElementById('sql').value = keep;
      return syncHighlight();
    }
    if (act === 'tab') {
      view.tab = el.dataset.tab;
      const keep = document.getElementById('sql').value;
      forge();
      document.getElementById('sql').value = keep;
      return syncHighlight();
    }
    if (act === 'goto' || act === 'next') {
      r.current = act === 'next' ? Math.min(r.current + 1, st.questions.length - 1) : +el.dataset.q;
      save();
      return go('forge', { stage: view.stage });
    }
    if (act === 'hint') {
      a.hints = Math.min((a.hints || 0) + 1, st.questions[r.current].hints.length);
      store.stats.hints++;
      save();
      const fb = view.feedback;
      forge();
      if (fb) renderFeedback(fb, false);
      return;
    }
    if (act === 'run') return testRun();
    if (act === 'strike') return strike();
    if (act === 'retry') { view.feedback = null; forge(); return document.getElementById('sql').focus(); }
    if (act === 'reveal') { a.revealed = true; save(); return renderFeedback(view.feedback, false); }
    if (act === 'finish') return finishStage();
  });

  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'authForm') {
      e.preventDefault();
      return submitAuth(e.target);
    }
    if (e.target.id === 'nameForm') {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      const r = await api('/api/user', 'PATCH', { displayName: e.target.displayName.value }).catch(() => null);
      if (r && r.ok) { account.user = r.data.user; renderHeader(); btn.textContent = t('saved'); setTimeout(() => (btn.textContent = t('save')), 1500); }
      else toast(authError(r ? r.data.error : 'network'));
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'sql') return;
    syncHighlight();
    clearTimeout(saveDraft.timer);
    saveDraft.timer = setTimeout(saveDraft, 600);
  });
  document.addEventListener('scroll', (e) => { if (e.target.id === 'sql') document.getElementById('hl').scrollTop = e.target.scrollTop; }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeErd();
    if (document.querySelector('.erd-modal')) return;
    const ta = e.target.id === 'sql' ? e.target : null;
    if (view.screen !== 'forge') return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      return e.shiftKey ? testRun() : strike();
    }
    if (ta && e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
      syncHighlight();
    }
  });
  // Save before the tab goes away.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    saveDraft();
    // Switching tabs often must not upload every time; anything left over is sent on the next visit.
    if (sync.timer && Date.now() - sync.last >= HIDE_GAP) pushProgress(true);
  });

  if (!reduced) {
    document.querySelector('.embers').innerHTML = Array.from({ length: 22 }, () => {
      const r = (a, b) => a + Math.random() * (b - a);
      return `<i style="--x:${r(0, 100)}%;--s:${r(3, 7)}px;--d:${r(9, 18)}s;--delay:-${r(0, 18)}s;--drift:${r(-80, 80)}px"></i>`;
    }).join('');
  }

  /* ---------- start ---------- */
  async function boot() {
    try { await engine.init(initSqlJs); } catch (err) {
      console.error(err);
      app.innerHTML = `<div class="error">${t('loadFail')}</div>`;
      return;
    }
    if (location.protocol === 'file:') { enterGuest(); return go('home'); }
    try {
      const r = await api('/api/user');
      if (r.ok) { enterAccount(r.data); return go('home'); }
      account.server = r.status === 401;
    } catch (e) { account.server = false; }
    enterGuest();
    go(account.server ? 'auth' : 'home', { mode: 'login' });
  }
  boot();
})();
