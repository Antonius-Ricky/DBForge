// Admin dashboard: analytics overview, user progress, question preview.
// Data comes from /api/admin, which only answers admins.
(function () {
  const { stages, grade } = DBF;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  const PASS = 70, DAY = 864e5;
  const TOPICS = { select: 'Select Data', union: 'Select with Union', order: 'Select with Order By', alter: 'Alter Table', view: 'Create View', update: 'Update Data', delete: 'Delete Data' };

  const T = {
    title: ['Admin dashboard', 'Dasbor admin'], overview: ['Overview', 'Ringkasan'], users: ['Users', 'Pengguna'], questions: ['Questions', 'Soal'],
    refresh: ['Refresh', 'Muat ulang'], loading: ['Loading…', 'Memuat…'], failed: ['Could not load the data ({e}).', 'Data gagal dimuat ({e}).'],
    totalUsers: ['Accounts', 'Akun'], active: ['Active in 7 days', 'Aktif 7 hari'], strikes: ['Strikes', 'Percobaan'], avgBest: ['Average best score', 'Rata-rata skor terbaik'],
    finished: ['Cleared all stages', 'Tamat semua stage'], locked: ['Locked now', 'Terkunci'],
    funnel: ['Stage progress', 'Progres stage'], funnelNote: ['Accounts that tried a stage, and that passed it.', 'Akun yang mencoba stage, dan yang lulus.'],
    tried: ['tried', 'mencoba'], passed: ['passed', 'lulus'],
    topics: ['Topic mastery', 'Penguasaan topik'], topicsNote: ['Average best score over the questions people tried.', 'Rata-rata skor terbaik dari soal yang dicoba.'],
    daily: ['Answers per day', 'Jawaban per hari'], dailyNote: ['Last 14 days, counted from each account’s last 40 answers.', '14 hari terakhir, dihitung dari 40 jawaban terakhir tiap akun.'],
    hardest: ['Hardest questions', 'Soal tersulit'], hardestNote: ['Lowest average best score. Click a row to preview it.', 'Rata-rata skor terbaik terendah. Klik baris untuk melihat soal.'],
    none: ['No data yet.', 'Belum ada data.'], people: ['People', 'Orang'], avg: ['Average', 'Rata-rata'],
    search: ['Search name or username', 'Cari nama atau username'], name: ['Name', 'Nama'], joined: ['Joined', 'Bergabung'], last: ['Last active', 'Terakhir aktif'],
    cleared: ['Stages', 'Stage'], points: ['Points', 'Poin'], done: ['Tried', 'Dicoba'], perfect: ['Perfect', 'Sempurna'], hints: ['Hints used', 'Petunjuk dipakai'],
    back: ['All users', 'Semua pengguna'], never: ['never', 'belum'], recent: ['Recent answers', 'Jawaban terbaru'], when: ['When', 'Waktu'], question: ['Question', 'Soal'], topic: ['Topic', 'Topik'], score: ['Score', 'Skor'], stage: ['Stage', 'Stage'],
    perQ: ['Best score per question', 'Skor terbaik per soal'], allStages: ['All stages', 'Semua stage'], allTopics: ['All topics', 'Semua topik'], find: ['Search question text', 'Cari teks soal'],
    count: ['{n} question(s)', '{n} soal'], hint: ['Hint', 'Petunjuk'], explain: ['Explanation', 'Penjelasan'], answer: ['Model answer', 'Contoh jawaban'], expected: ['Expected result', 'Hasil yang diharapkan'],
    stats: ['{n} tried · average {a}', '{n} mencoba · rata-rata {a}'], noRows: ['(no rows)', '(tidak ada baris)']
  };

  const fresh = () => ({ tab: 'overview', data: null, error: null, loading: false, user: null, search: '', stage: '', topic: '', find: '', open: null });
  let S = fresh();
  let root = null, ctx = null;

  const t = (k, v) => { let s = T[k][ctx.lang]; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const color = (s) => (s >= 80 ? 'var(--good)' : s >= 50 ? 'var(--warn)' : 'var(--bad)');
  const mean = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
  const date = (ms) => (ms ? new Date(ms).toLocaleDateString(ctx.lang ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : t('never'));
  const time = (ms) => new Date(ms).toLocaleString(ctx.lang ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function userStats(u) {
    const per = stages.map((s) => u.stages[s.key]);
    const bests = per.flatMap((p) => Object.values(p.bests));
    const lastActive = Math.max(u.lastSaved || 0, ...u.activity.map((a) => a.t), 0);
    return {
      cleared: per.filter((p) => p.cleared).length, points: per.reduce((s, p) => s + (p.best || 0), 0),
      tried: bests.length, perfect: bests.filter((b) => b === 100).length, avg: mean(bests), lastActive
    };
  }

  // Average best score and number of people for one question, over the given accounts.
  function questionStats(users, si, qi) {
    const scores = users.map((u) => u.stages[stages[si].key].bests[qi]).filter((x) => x != null);
    return { n: scores.length, avg: mean(scores) };
  }
  const students = () => S.data.users.filter((u) => !u.admin);

  function table(head, rows) {
    return `<div class="grid-wrap tall"><table class="grid"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function dataGrid(res) {
    if (!res) return '';
    const rows = res.rows.length
      ? res.rows.map((r) => `<tr>${r.map((v) => (v === null ? '<td class="null">NULL</td>' : `<td>${esc(typeof v === 'number' ? +v.toFixed(4) : v)}</td>`)).join('')}</tr>`).join('')
      : `<tr><td class="null" colspan="${res.columns.length}">${t('noRows')}</td></tr>`;
    return table(res.columns, rows);
  }
  const bar = (label, value, text, title) => `<div class="abar"><div class="abar-name">${label}</div>
    <div class="hbar" title="${esc(title || '')}"><i style="width:${value}%"></i></div><div class="abar-val">${text}</div></div>`;

  /* ---------- overview ---------- */
  function overview() {
    const users = students();
    const stats = users.map(userStats);
    const now = S.data.generatedAt;
    const tiles = [
      [users.length, t('totalUsers')],
      [stats.filter((s) => now - s.lastActive < 7 * DAY).length, t('active')],
      [users.reduce((s, u) => s + u.attempts, 0), t('strikes')],
      [mean(stats.map((s) => s.avg).filter((a) => a != null)) ?? '–', t('avgBest')],
      [users.filter((u) => stages.every((s) => u.stages[s.key].cleared)).length, t('finished')],
      [users.filter((u) => u.locked).length, t('locked')]
    ].map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('');

    const funnel = stages.map((st, i) => {
      const tried = users.filter((u) => Object.keys(u.stages[st.key].bests).length).length;
      const passed = users.filter((u) => u.stages[st.key].cleared).length;
      const pct = (n) => (users.length ? (n / users.length) * 100 : 0);
      const name = `${ROMAN[i]} · ${esc(st.name[ctx.lang])}`;
      return `<div class="funnel-row">${bar(name, pct(tried), `${tried} ${t('tried')}`, `${tried} / ${users.length}`)}
        <div class="sub-bar">${bar('', pct(passed), `${passed} ${t('passed')}`, `${passed} / ${users.length}`)}</div></div>`;
    }).join('');

    const topics = Object.entries(TOPICS).map(([k, label]) => {
      const scores = users.flatMap((u) => stages.flatMap((st) => st.questions.map((q, i) => (q.topic === k ? u.stages[st.key].bests[i] : null))));
      const avg = mean(scores.filter((x) => x != null));
      return bar(label, avg || 0, avg ?? '–', `${label}: ${avg ?? '–'}`);
    }).join('');

    const today = new Date(now).setHours(0, 0, 0, 0);
    const days = Array.from({ length: 14 }, (_, k) => {
      const start = new Date(today);
      start.setDate(start.getDate() - (13 - k));
      return { start: start.getTime(), n: 0 };
    });
    users.forEach((u) => u.activity.forEach((a) => {
      for (let k = days.length - 1; k >= 0; k--) if (a.t >= days[k].start) { days[k].n++; break; }
    }));
    const max = Math.max(1, ...days.map((d) => d.n));
    const columns = days.map((d) => `<div class="col" title="${date(d.start)}: ${d.n}"><b>${d.n || ''}</b><div><i style="height:${(d.n / max) * 100}%"></i></div><span>${new Date(d.start).getDate()}</span></div>`).join('');

    const hardest = stages.flatMap((st, si) => st.questions.map((q, qi) => ({ si, qi, q, ...questionStats(users, si, qi) })))
      .filter((x) => x.n > 0).sort((a, b) => a.avg - b.avg || b.n - a.n).slice(0, 10)
      .map((x) => `<tr class="click" data-admin="preview" data-key="${x.si}-${x.qi}" tabindex="0"><td>${ROMAN[x.si]} · ${x.qi + 1}</td><td>${TOPICS[x.q.topic]}</td>
        <td class="wrap">${esc(x.q.task[ctx.lang].slice(0, 110))}…</td><td>${x.n}</td><td><span class="score-dot" style="background:${color(x.avg)}"></span>${x.avg}</td></tr>`).join('');

    return `<div class="tiles">${tiles}</div>
      <div class="profile-grid">
        <div class="panel pcard"><h2>${t('funnel')}</h2><p class="muted small">${t('funnelNote')}</p>${funnel}</div>
        <div class="panel pcard"><h2>${t('topics')}</h2><p class="muted small">${t('topicsNote')}</p>${topics}</div>
      </div>
      <div class="panel pcard"><h2>${t('daily')}</h2><p class="muted small">${t('dailyNote')}</p><div class="columns">${columns}</div></div>
      <div class="panel pcard"><h2>${t('hardest')}</h2><p class="muted small">${t('hardestNote')}</p>
        ${hardest ? table(['#', t('topic'), t('question'), t('people'), t('avg')], hardest) : `<p class="muted">${t('none')}</p>`}</div>`;
  }

  /* ---------- users ---------- */
  function userRows() {
    const find = S.search.toLowerCase();
    const rows = S.data.users
      .filter((u) => !find || (u.username + ' ' + u.displayName).toLowerCase().includes(find))
      .map((u) => ({ u, s: userStats(u) }))
      .sort((a, b) => b.s.points - a.s.points || b.s.lastActive - a.s.lastActive)
      .map(({ u, s }) => `<tr class="click" data-admin="user" data-key="${esc(u.username)}" tabindex="0">
        <td>${esc(u.displayName)} <span class="muted">@${esc(u.username)}</span>${u.admin ? ' <span class="tag">admin</span>' : ''}${u.locked ? ' <span class="tag">locked</span>' : ''}</td>
        <td>${s.cleared}/${stages.length}</td><td>${s.points}</td><td>${s.tried}</td><td>${s.perfect}</td><td>${u.attempts}</td>
        <td>${date(s.lastActive)}</td><td>${date(Date.parse(u.createdAt))}</td></tr>`).join('');
    return rows ? table([t('name'), t('cleared'), t('points'), t('done'), t('perfect'), t('strikes'), t('last'), t('joined')], rows) : `<p class="muted">${t('none')}</p>`;
  }

  function userDetail(u) {
    const s = userStats(u);
    const tiles = [[s.points, t('points')], [`${s.cleared}/${stages.length}`, t('cleared')], [s.tried, t('done')], [s.perfect, t('perfect')], [u.attempts, t('strikes')], [u.hints, t('hints')]]
      .map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('');
    const perQ = stages.map((st, i) => {
      const p = u.stages[st.key];
      const cells = st.questions.map((q, qi) => {
        const b = p.bests[qi];
        return `<button class="cell ${b == null ? 'empty' : ''}" data-admin="preview" data-key="${i}-${qi}" style="${b == null ? '' : 'background:' + color(b)}" title="${qi + 1} · ${TOPICS[q.topic]}: ${b ?? '–'}">${b ?? '–'}</button>`;
      }).join('');
      return `<div class="qrow"><div>${ROMAN[i]} · ${esc(st.name[ctx.lang])}<small class="muted">${t('score')}: ${p.best ?? '–'}${p.cleared ? ' ✓' : p.best != null ? ` (< ${PASS})` : ''}</small></div><div class="cells">${cells}</div></div>`;
    }).join('');
    const topics = Object.entries(TOPICS).map(([k, label]) => {
      const all = stages.flatMap((st) => st.questions.map((q, i) => (q.topic === k ? u.stages[st.key].bests[i] || 0 : null))).filter((x) => x != null);
      return bar(label, mean(all) || 0, mean(all) || 0, label);
    }).join('');
    const recent = u.activity.slice(0, 20).map((a) => `<tr><td>${time(a.t)}</td><td>${ROMAN[a.s]} · ${a.q + 1}</td><td>${TOPICS[a.topic]}</td><td><span class="score-dot" style="background:${color(a.score)}"></span>${a.score}</td></tr>`).join('');
    return `<div><button class="btn ghost" data-admin="users">← ${t('back')}</button></div>
      <div class="panel pcard"><h2>${esc(u.displayName)}</h2><div class="muted">@${esc(u.username)} · ${t('joined')}: ${date(Date.parse(u.createdAt))} · ${t('last')}: ${date(s.lastActive)}${u.locked ? ' · locked' : ''}</div></div>
      <div class="tiles">${tiles}</div>
      <div class="panel pcard"><h2>${t('perQ')}</h2>${perQ}</div>
      <div class="profile-grid">
        <div class="panel pcard"><h2>${t('topics')}</h2>${topics}</div>
        <div class="panel pcard"><h2>${t('recent')}</h2>${recent ? table([t('when'), t('question'), t('topic'), t('score')], recent) : `<p class="muted">${t('none')}</p>`}</div>
      </div>`;
  }

  function usersTab() {
    const u = S.user && S.data.users.find((x) => x.username === S.user);
    if (u) return userDetail(u);
    return `<div class="panel pcard"><input id="adminSearch" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(S.search)}"><div id="adminList">${userRows()}</div></div>`;
  }

  /* ---------- questions ---------- */
  function questionDetail(si, qi) {
    const q = stages[si].questions[qi];
    const expected = grade(q, q.sql).expected;
    return `<div class="qdetail">
      <div><b>EN</b>${esc(q.task[0])}</div><div><b>ID</b>${esc(q.task[1])}</div>
      <div class="keys">(${q.keys.map(esc).join(', ')})</div>
      <div class="profile-grid">
        <div class="qcol"><h3>${t('answer')}</h3><div class="answer">${esc(q.sql)}</div>
          <h3>${t('explain')}</h3><p>${esc(q.explain[ctx.lang])}</p>
          ${q.hints.map((h, k) => `<div class="hint"><b>${t('hint')} ${k + 1}</b>${esc(h[ctx.lang])}</div>`).join('')}</div>
        <div class="qcol"><h3>${t('expected')}</h3>${dataGrid(expected)}</div>
      </div></div>`;
  }

  function questionRows() {
    const users = students();
    const find = S.find.toLowerCase();
    const list = stages.flatMap((st, si) => st.questions.map((q, qi) => ({ si, qi, q })))
      .filter((x) => (S.stage === '' || x.si === +S.stage) && (!S.topic || x.q.topic === S.topic) &&
        (!find || (x.q.task.join(' ') + ' ' + x.q.keys.join(' ') + ' ' + x.q.sql).toLowerCase().includes(find)));
    return `<p class="muted small">${t('count', { n: list.length })}</p>` + list.map(({ si, qi, q }) => {
      const key = `${si}-${qi}`, open = S.open === key, st = questionStats(users, si, qi);
      return `<div class="panel qitem" id="q-${key}">
        <button class="qhead" data-admin="open" data-key="${key}" aria-expanded="${open}">
          <span class="qno">${ROMAN[si]} · ${qi + 1}</span><span class="tag">${TOPICS[q.topic]}</span>
          <span class="qtext">${esc(q.task[ctx.lang])}</span>
          <span class="muted small">${t('stats', { n: st.n, a: st.avg ?? '–' })}</span>
        </button>${open ? questionDetail(si, qi) : ''}</div>`;
    }).join('');
  }

  function questionsTab() {
    const option = (v, label, sel) => `<option value="${v}" ${sel === v ? 'selected' : ''}>${esc(label)}</option>`;
    return `<div class="filters">
        <select id="adminStage" aria-label="${t('stage')}">${option('', t('allStages'), S.stage)}${stages.map((s, i) => option(String(i), `${ROMAN[i]} · ${s.name[ctx.lang]}`, S.stage)).join('')}</select>
        <select id="adminTopic" aria-label="${t('topic')}">${option('', t('allTopics'), S.topic)}${Object.entries(TOPICS).map(([k, v]) => option(k, v, S.topic)).join('')}</select>
        <input id="adminFind" type="search" placeholder="${t('find')}" aria-label="${t('find')}" value="${esc(S.find)}">
      </div><div id="adminList" class="qlist">${questionRows()}</div>`;
  }

  /* ---------- page ---------- */
  function draw() {
    const box = root && root.querySelector('[data-admin-root]');
    if (!box) return;
    const body = S.error ? `<div class="error">${esc(t('failed', { e: S.error }))}</div>`
      : !S.data ? `<p class="muted">${t('loading')}</p>`
        : S.tab === 'overview' ? overview() : S.tab === 'users' ? usersTab() : questionsTab();
    box.innerHTML = `
      <div class="admin-head"><h1>${t('title')}</h1>
        <div class="seg three" role="tablist">${['overview', 'users', 'questions'].map((k) => `<button role="tab" data-admin="tab" data-key="${k}" class="${S.tab === k ? 'on' : ''}" aria-selected="${S.tab === k}">${t(k)}</button>`).join('')}</div>
        <button class="btn" data-admin="refresh" ${S.loading ? 'disabled' : ''}>↻ ${t('refresh')}</button>
      </div>${body}`;
  }

  async function load() {
    const mine = S;
    mine.loading = true;
    mine.error = null;
    draw();
    try {
      const r = await ctx.api('/api/admin');
      if (r.ok) mine.data = r.data;
      else mine.error = r.data.error || r.status;
    } catch (e) { mine.error = 'network'; }
    mine.loading = false;
    if (mine === S) draw();
  }

  function act(el) {
    const a = el.dataset.admin, key = el.dataset.key;
    if (a === 'refresh') return load();
    if (a === 'tab') { S.tab = key; if (key === 'users') S.user = null; }
    if (a === 'users') S.user = null;
    if (a === 'user') S.user = key;
    if (a === 'open') S.open = S.open === key ? null : key;
    if (a === 'preview') Object.assign(S, { tab: 'questions', open: key, stage: key.split('-')[0], topic: '', find: '' });
    draw();
    const target = (a === 'preview' || a === 'open') && document.getElementById('q-' + key);
    if (target) target.scrollIntoView({ block: 'nearest' });
  }

  document.addEventListener('click', (e) => { const el = e.target.closest('[data-admin]'); if (el) act(el); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('tr[data-admin]')) act(e.target); });
  // Filtering redraws only the list, so the field being typed in keeps focus.
  document.addEventListener('input', (e) => {
    const field = { adminSearch: 'search', adminFind: 'find', adminStage: 'stage', adminTopic: 'topic' }[e.target.id];
    if (!field) return;
    S[field] = e.target.value;
    document.getElementById('adminList').innerHTML = field === 'search' ? userRows() : questionRows();
  });

  DBF.admin = {
    render(el, context) {
      root = el;
      ctx = context;
      el.innerHTML = '<section class="profile fade-in" data-admin-root></section>';
      draw();
      if (!S.data && !S.loading) load();
    },
    clear() { S = fresh(); }
  };
})();
