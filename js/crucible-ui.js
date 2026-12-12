// The Crucible: topic pages with visual explanations, exercises, and the "Trial by Fire" practice test.
(function () {
  const C = DBF.crucible;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const GROUP_COLORS = ['#ff9b52', '#6fb7ff', '#7fd88f', '#c79bff', '#ffcc4d', '#ff7aa2'];

  const T = {
    eyebrow: ['The Crucible', 'The Crucible'],
    title: ['Melt it down, understand it fully', 'Lebur, pahami sepenuhnya'],
    intro: ['In-depth topics with visual explanations and worked examples. Each topic ends with practice questions: theory questions you answer in your own words, and case-study queries checked against real data.',
      'Topik mendalam dengan penjelasan visual dan contoh. Setiap topik diakhiri latihan: soal teori yang dijawab dengan kata-kata sendiri, dan query studi kasus yang dicek dengan data asli.'],
    topics: ['Topics', 'Topik'], practice: ['Practice', 'Latihan'], done: ['{n}/{m} done', '{n}/{m} selesai'],
    trial: ['Trial by Fire', 'Trial by Fire'],
    trialText: ['A full practice test mixed from every topic: Theory 40% (4 questions × 5 points, 2 × 10 points) and Case study 60% (6 queries × 10 points). Answers are checked after you submit.',
      'Tes latihan lengkap dari semua topik: Teori 40% (4 soal × 5 poin, 2 × 10 poin) dan Studi kasus 60% (6 query × 10 poin). Jawaban diperiksa setelah dikumpulkan.'],
    startTrial: ['Start a new trial', 'Mulai trial baru'], resume: ['Continue trial', 'Lanjutkan trial'], history: ['Past trials', 'Trial sebelumnya'], noHistory: ['No trial yet.', 'Belum ada trial.'],
    back: ['All topics', 'Semua topik'], next: ['Next topic', 'Topik berikutnya'], tables: ['Sample tables', 'Tabel contoh'], relations: ['Relationships', 'Relasi'],
    result: ['Result', 'Hasil'], rows: ['rows', 'baris'], groups: ['groups', 'grup'], row1: ['row', 'baris'], group1: ['group', 'grup'], noRows: ['(no rows)', '(tidak ada baris)'],
    step: ['Step {n}', 'Langkah {n}'], innerRuns: ['The inner query runs first', 'Query dalam dijalankan dulu'], plugged: ['Its result is put into the outer query', 'Hasilnya dimasukkan ke query luar'], finalRes: ['Final result', 'Hasil akhir'],
    expected: ['Expected output', 'Format output'], yours: ['Your result', 'Hasilmu'], note: ['Note', 'Keterangan'],
    check: ['Check', 'Periksa'], hint: ['Hint', 'Petunjuk'], answer: ['Show answer', 'Lihat jawaban'], placeholder: ['-- Write your query here (Ctrl+Enter to check)', '-- Tulis query di sini (Ctrl+Enter untuk cek)'],
    essayPlaceholder: ['Write your answer in your own words…', 'Tulis jawabanmu dengan kata-katamu sendiri…'],
    correct: ['Correct', 'Benar'], notYet: ['Not correct yet', 'Belum benar'], choose: ['Choose an answer first.', 'Pilih jawaban dulu.'],
    keyPoints: ['Key points', 'Poin kunci'], keyNote: ['Ticked = found in your answer. Untick or tick to match what you really covered; the score follows.', 'Dicentang = ditemukan di jawabanmu. Ubah centang sesuai yang benar-benar kamu bahas; skor ikut menyesuaikan.'],
    estimate: ['Estimated {s} / {p} points', 'Perkiraan {s} / {p} poin'], model: ['Model answer', 'Contoh jawaban'], write: ['Write an answer first.', 'Tulis jawaban dulu.'],
    theory: ['Theory', 'Teori'], cases: ['Case study', 'Studi kasus'], points: ['{n} points', '{n} poin'], submit: ['Submit all answers', 'Kumpulkan semua jawaban'],
    submitAsk: ['Submit the trial? Unanswered questions score 0.', 'Kumpulkan trial? Soal yang belum dijawab bernilai 0.'], score: ['Score', 'Skor'],
    trialDone: ['Trial complete', 'Trial selesai'], newTrial: ['New trial', 'Trial baru'], your: ['Your answer', 'Jawabanmu'], none: ['(no answer)', '(tidak dijawab)'],
    mode: ['Join type', 'Jenis JOIN'], play: ['Play', 'Putar'], event: ['Event', 'Event'], signal: ['BEFORE trigger rejects the row', 'Trigger BEFORE menolak baris'],
    trigSteps: [['The statement arrives', 'Perintah datang'], ['BEFORE trigger runs for the row', 'Trigger BEFORE dijalankan untuk baris'], ['The row is written to the table', 'Baris ditulis ke tabel'], ['AFTER trigger runs', 'Trigger AFTER dijalankan'], ['Statement finishes (part of the transaction)', 'Perintah selesai (bagian dari transaksi)']],
    trigNotes: [['INSERT / UPDATE / DELETE on the table', 'INSERT / UPDATE / DELETE pada tabel'], ['Can read OLD/NEW, change NEW, or stop everything with SIGNAL', 'Bisa membaca OLD/NEW, mengubah NEW, atau menghentikan semuanya dengan SIGNAL'], ['The change is now in the table', 'Perubahan sudah ada di tabel'], ['Follow-up work: logs, stock, summaries', 'Pekerjaan lanjutan: log, stok, ringkasan'], ['Committed with the rest of the transaction', 'Di-commit bersama sisa transaksi']],
    stopped: ['Stopped by SIGNAL: nothing is written.', 'Dihentikan oleh SIGNAL: tidak ada yang ditulis.'],
    notAvailable: ['not available', 'tidak tersedia'],
    acctA: ['Account A', 'Rekening A'], acctB: ['Account B', 'Rekening B'], total: ['Total money (committed)', 'Total uang (ter-commit)'],
    pending: ['pending', 'sementara'], startTx: ['START TRANSACTION', 'START TRANSACTION'], take: ['1. A − 1,000,000', '1. A − 1.000.000'], give: ['2. B + 1,000,000', '2. B + 1.000.000'],
    crash: ['Power failure', 'Listrik padam'], reset: ['Reset', 'Reset'], log: ['Log', 'Log'],
    txIntro: ['Try two runs: first press 1, then Power failure (no transaction). Then Reset, press START TRANSACTION, 1, Power failure.', 'Coba dua kali: pertama tekan 1, lalu Listrik padam (tanpa transaksi). Lalu Reset, tekan START TRANSACTION, 1, Listrik padam.'],
    lost: ['1,000,000 has disappeared: the data is inconsistent.', '1.000.000 hilang: data tidak konsisten.'], ok: ['Money is consistent.', 'Uang konsisten.'],
    scan: ['Without an index: full table scan', 'Tanpa index: full table scan'], seek: ['With an index on ProductName', 'Dengan index pada ProductName'],
    reads: ['{n} rows read', '{n} baris dibaca'], seekSteps: ['3 small steps, then 1 row read', '3 langkah kecil, lalu 1 baris dibaca'],
    app: ['Application', 'Aplikasi'], db: ['Database', 'Database'], body: ['Procedure body', 'Isi procedure'], fbody: ['Function body', 'Isi function'],
    sendCall: ['sends one CALL', 'mengirim satu CALL'], outs: ['Result sets and OUT parameters come back', 'Result set dan parameter OUT dikembalikan'],
    schedLabel: ['Schedule (type your own: R1(A) W2(B) …)', 'Schedule (ketik sendiri: R1(A) W2(B) …)'], schedCheck: ['Check', 'Periksa'],
    schedBad: ['Write operations like R1(A) or W2(B), separated by spaces.', 'Tulis operasi seperti R1(A) atau W2(B), dipisah spasi.'],
    timeline: ['Timeline', 'Urutan waktu'], conflicts: ['Conflicting pairs', 'Pasangan konflik'], noConflict: ['No conflicting pairs.', 'Tidak ada pasangan konflik.'],
    depGraph: ['Dependency graph', 'Dependency graph'], first: ['{a} first', '{a} duluan'],
    serialOk: ['Conflict serializable: no cycle. Same result as the serial order {o}.', 'Conflict serializable: tidak ada siklus. Hasilnya sama dengan urutan serial {o}.'],
    serialNo: ['Not conflict serializable: the graph has the cycle {c}.', 'Tidak conflict serializable: graph memiliki siklus {c}.'],
    locksHeld: ['locks held', 'lock dipegang'], time: ['time', 'waktu'], growing: ['growing', 'growing'], shrinking: ['shrinking', 'shrinking'],
    lockPoint: ['lock point', 'lock point'], commitAll: ['COMMIT: release all', 'COMMIT: lepas semua'],
    p2pl: ['2PL: locks may be released before COMMIT, but no new lock after the first release.', '2PL: lock boleh dilepas sebelum COMMIT, tetapi tidak boleh ada lock baru setelah pelepasan pertama.'],
    pStrict: ['Strict 2PL: every lock is held until COMMIT or ROLLBACK, so nobody reads uncommitted data.', 'Strict 2PL: semua lock ditahan sampai COMMIT atau ROLLBACK, jadi tidak ada yang membaca data yang belum di-commit.'],
    perRow: ['called once for every row', 'dipanggil sekali untuk setiap baris'], oneValue: ['returns one value → becomes a column', 'mengembalikan satu nilai → menjadi kolom']
  };

  let root = null, ctx = null;
  let view = { page: 'home', id: null };
  const drafts = {}, results = {}, hintsShown = {}, shown = {};
  let trial = null; // { items: [{id, pts, part}], answers: {}, submitted, scores, ticks, histIndex }

  const t = (k, v) => { let s = T[k][ctx.lang]; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
  const L = (p) => (Array.isArray(p) ? p[ctx.lang] : p);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  const code = (sql) => `<div class="answer">${DBF.highlight(sql)}</div>`;
  const money = (n) => n.toLocaleString(ctx.lang ? 'id-ID' : 'en-US');
  const state = () => ctx.data;

  /* ---------- running SQL on a sample database ---------- */
  const cache = new Map();
  function runSql(data, sql) {
    const k = data + '\u0001' + sql;
    if (cache.has(k)) return cache.get(k);
    let res;
    try {
      res = DBF.engine.using(DBF.datasets[data].tables, () => {
        const out = DBF.engine.run(sql);
        const r = out.result;
        out.db.close();
        return r || { columns: [], rows: [] };
      });
    } catch (e) { res = { error: L([e.en || e.message, e.id || e.message]) }; }
    cache.set(k, res);
    return res;
  }
  const cell = (v) => (v === null ? '∅' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v));
  function grid(res, rowClass) {
    if (!res) return '';
    if (res.error) return `<div class="error">${esc(res.error)}</div>`;
    const body = res.rows.length
      ? res.rows.map((r, i) => `<tr class="${rowClass ? rowClass(r, i) : ''}">${r.map((v) => (v === null ? '<td class="null">NULL</td>' : `<td>${esc(typeof v === 'number' ? +v.toFixed(4) : v)}</td>`)).join('')}</tr>`).join('')
      : `<tr><td class="null" colspan="${res.columns.length || 1}">${t('noRows')}</td></tr>`;
    return `<div class="grid-wrap"><table class="grid"><thead><tr>${res.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function unmatched(a, b) {
    const left = new Map();
    b.rows.forEach((r) => { const k = JSON.stringify(r.map(cell)); left.set(k, (left.get(k) || 0) + 1); });
    const out = new Set();
    a.rows.forEach((r, i) => { const k = JSON.stringify(r.map(cell)); if (left.get(k)) left.set(k, left.get(k) - 1); else out.add(i); });
    return out;
  }

  /* ---------- sample tables ---------- */
  function datasetPanel(data, only) {
    const ds = DBF.datasets[data];
    const names = only && only.length ? only : Object.keys(ds.tables);
    const tabs = names.map((n, i) => `<details class="ds-table" ${i === 0 ? 'open' : ''}><summary>${esc(n)} <span class="muted">${ds.tables[n].rows.length}</span></summary>
      <div class="schema">${ds.tables[n].columns.map(([c, ty]) => `<span class="${ds.tables[n].pk.includes(c) ? 'pk' : ''}">${esc(c)} <em>${esc(ty)}</em></span>`).join('')}</div>
      ${grid({ columns: ds.tables[n].columns.map((c) => c[0]), rows: ds.tables[n].rows })}</details>`).join('');
    return `<details class="panel ds"><summary><b>${t('tables')}: ${esc(L(ds.name))}</b></summary>
      <div class="ds-body"><div class="constraints">${t('relations')}: ${C.relations[data].map(esc).join(' · ')}</div>${tabs}</div></details>`;
  }

  /* ======================= visualisations ======================= */
  const viz = {};
  const vizState = {};

  viz.join = (b, key) => {
    const ds = DBF.datasets[b.data].tables;
    const mode = vizState[key] || 0;
    const m = b.modes[mode];
    const side = (s) => {
      const tb = ds[s.table], idx = s.cols.map((c) => tb.columns.findIndex((x) => x[0] === c));
      const k = tb.columns.findIndex((x) => x[0] === s.key);
      return tb.rows.map((r) => ({ text: idx.map((i) => (r[i] === null ? 'NULL' : r[i])).join('  ·  '), key: r[k] }));
    };
    const Lr = side(b.left), Rr = side(b.right);
    const lab = (s) => (s.label ? L(s.label) : `${s.table} ${s.alias}`) + ` (${s.cols.join(', ')})`;
    // Box width fits the longest row text or table label (about 7.6px per character at these font sizes).
    const longest = Math.max(...[...Lr, ...Rr].map((r) => r.text.length + 8), lab(b.left).length, lab(b.right).length);
    const H = 24, TOP = 34, W = Math.max(220, Math.ceil(longest * 7.6) + 16), GAP = 150, width = W * 2 + GAP;
    const height = TOP + Math.max(Lr.length, Rr.length) * H + 6;
    const left = m.name.startsWith('LEFT'), right = m.name.startsWith('RIGHT');
    const lMatch = Lr.map((l) => Rr.some((r) => l.key !== null && l.key === r.key));
    const rMatch = Rr.map((r) => Lr.some((l) => l.key !== null && l.key === r.key));
    // One colour per join key, so every line can be followed from its left row to the right rows it reaches.
    const keys = [...new Set(Lr.filter((l, i) => lMatch[i]).map((l) => l.key))];
    const color = (k) => GROUP_COLORS[keys.indexOf(k) % GROUP_COLORS.length];
    const row = (r, i, x, matched, keep) => {
      const y = TOP + i * H, kept = matched || keep, c = matched ? color(r.key) : null;
      return `<rect class="jv-row ${matched ? 'hit' : keep ? 'null' : 'off'}" x="${x}" y="${y}" width="${W}" height="${H - 4}" rx="5"${c ? ` style="stroke:${c}"` : ''}/>
        ${c ? `<rect x="${x}" y="${y}" width="5" height="${H - 4}" rx="2" fill="${c}"/>` : ''}
        <text class="jv-text ${kept ? '' : 'dim'}" x="${x + 12}" y="${y + 15}">${esc(r.text)}</text>${!matched && keep ? `<text class="jv-tag" x="${x + W - 8}" y="${y + 15}" text-anchor="end">→ NULL</text>` : ''}`;
    };
    const head = (x, label) => `<text class="jv-head" x="${x + 8}" y="20">${esc(label)}</text>`;
    // Matched rows and their lines are grouped per key; hovering a group fades the others.
    const groups = keys.map((k) => {
      const c = color(k), li = Lr.map((l, i) => (l.key === k ? i : -1)).filter((i) => i >= 0), rj = Rr.map((r, j) => (r.key === k ? j : -1)).filter((j) => j >= 0);
      const links = li.map((i) => rj.map((j, n) => {
        const y1 = TOP + i * H + 4 + (rj.length > 1 ? (n * (H - 12)) / (rj.length - 1) : 6), y2 = TOP + j * H + 10, x1 = W, x2 = W + GAP;
        return `<path class="jv-link" style="stroke:${c}" d="M${x1} ${y1} C${x1 + 70} ${y1} ${x2 - 70} ${y2} ${x2} ${y2}"/>`;
      }).join('')).join('');
      return `<g class="jv-g">${links}${li.map((i) => row(Lr[i], i, 0, true, left)).join('')}${rj.map((j) => row(Rr[j], j, W + GAP, true, right)).join('')}</g>`;
    }).join('');
    const rest = Lr.map((l, i) => (lMatch[i] ? '' : row(l, i, 0, false, left))).join('') + Rr.map((r, j) => (rMatch[j] ? '' : row(r, j, W + GAP, false, right))).join('');
    const svg = `<svg class="jv" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(m.name)}">${head(0, lab(b.left))}${head(W + GAP, lab(b.right))}${rest}${groups}</svg>`;
    const buttons = b.modes.length > 1 ? `<div class="seg small-seg" role="tablist" aria-label="${t('mode')}">${b.modes.map((x, i) => `<button data-cr="vizMode" data-key="${key}" data-i="${i}" class="${i === mode ? 'on' : ''}">${x.name}</button>`).join('')}</div>` : '';
    const res = runSql(b.data, m.sql);
    return `${buttons}<div class="viz-scroll">${svg}</div><p class="muted small">${esc(L(m.note))}</p>
      <div class="two"><div>${code(m.sql)}</div><div><h4>${t('result')} · ${res.rows ? res.rows.length : 0} ${t('rows')}</h4>${grid(res, (r) => (r.includes(null) ? 'miss' : ''))}</div></div>`;
  };

  viz.path = (b) => `<div class="path">${b.steps.map(([table, on], i) => `<div class="path-node">${esc(table)}</div>${on ? `<div class="path-link"><span>${esc(on)}</span></div>` : ''}`).join('')}</div>`;

  viz.group = (b) => {
    const rows = runSql(b.data, b.rows), res = runSql(b.data, b.result);
    if (rows.error || res.error) return grid(rows.error ? rows : res);
    const groups = [...new Set(rows.rows.map((r) => r[0]))];
    const color = (v) => GROUP_COLORS[groups.indexOf(v) % GROUP_COLORS.length];
    const tint = (r) => `g${groups.indexOf(r[0])}`;
    const style = groups.map((g, i) => `.gv tr.g${i} td:first-child{box-shadow:inset 4px 0 0 ${color(g)}}`).join('');
    return `<style>${style}</style><div class="gv">
      <div><h4>${rows.rows.length} ${t('rows')}</h4>${grid(rows, tint)}</div>
      <div class="gv-arrow">GROUP BY ${esc(rows.columns[0])}</div>
      <div><h4>${res.rows.length} ${t('groups')}</h4>${grid(res, tint)}</div></div>${code(b.sql)}`;
  };

  viz.pipeline = (b) => {
    const steps = b.steps.map((s, i) => {
      const n = s.count ? runSql(b.data, s.count) : null;
      const count = n && n.rows ? n.rows[0][0] : null;
      return `<div class="pipe-step" style="--d:${i * 0.12}s"><div class="pipe-no">${i + 1}</div>
        <div><b>${esc(s.clause)}</b><div class="muted small">${esc(L(s.text))}</div></div>
        ${count != null ? `<div class="pipe-count"><b>${count}</b> ${t(count === 1 ? s.unit.replace(/s$/, '1') : s.unit)}</div>` : '<div></div>'}</div>`;
    }).join('');
    return `<div class="two"><div class="pipe">${steps}</div><div>${code(b.sql)}<h4>${t('result')}</h4>${grid(runSql(b.data, b.sql))}</div></div>`;
  };

  viz.subquery = (b) => {
    const inner = runSql(b.data, b.inner), fin = runSql(b.data, b.final);
    const values = inner.rows ? inner.rows.map((r) => r[0]) : [];
    const shown = values.length === 1 ? cell(values[0]) : values.map((v) => (typeof v === 'number' ? v : `'${v}'`)).join(', ');
    // Highlight each side on its own: the highlighter splits a list of strings into separate spans.
    const [before, after] = b.outer.split('{value}');
    const hl = (s) => DBF.highlight(s).replace(/\n$/, '');
    const plugged = `${hl(before)}<mark>${hl(shown)}</mark>${DBF.highlight(after)}`;
    return `<div class="sq">
      <div class="sq-step"><span class="tag">${t('step', { n: 1 })}</span><b>${t('innerRuns')}</b>${code(b.inner + ';')}${grid(inner)}</div>
      <div class="sq-arrow">↓</div>
      <div class="sq-step"><span class="tag">${t('step', { n: 2 })}</span><b>${t('plugged')}</b><div class="answer">${plugged}</div></div>
      <div class="sq-arrow">↓</div>
      <div class="sq-step"><span class="tag">${t('step', { n: 3 })}</span><b>${t('finalRes')}</b>${grid(fin)}</div></div>`;
  };

  viz.trace = (b) => {
    const tr = runSql(b.data, b.trace);
    const k = tr.columns ? tr.columns.length - 1 : 0;
    return `<div class="two"><div>${code(b.sql)}</div><div>${grid(tr, (r) => (r[k] === 'kept' ? 'kept' : 'dropped'))}</div></div>`;
  };

  viz.call = (b) => b.mode === 'procedure'
    ? `<div class="flow"><div class="flow-box">${t('app')}</div><div class="flow-arrow"><span>${t('sendCall')}</span><code>CALL ShowOrders(1);</code></div>
        <div class="flow-box db"><b>${t('db')}</b><div class="flow-inner">${t('body')}<ol><li>SELECT …</li><li>UPDATE …</li><li>INSERT …</li></ol></div></div>
        <div class="flow-arrow back"><span>${t('outs')}</span></div><div class="flow-box">${t('app')}</div></div>`
    : `<div class="flow"><div class="flow-box"><code>SELECT FirstName,<br>TotalSpent(CustomerID)<br>FROM Customers;</code></div><div class="flow-arrow"><span>${t('perRow')}</span></div>
        <div class="flow-box db"><b>TotalSpent()</b><div class="flow-inner">${t('fbody')}<ol><li>SELECT SUM(…) INTO v</li><li>RETURN v;</li></ol></div></div>
        <div class="flow-arrow back"><span>${t('oneValue')}</span></div><div class="flow-box"><code>John | 2780<br>Jane | 2150<br>…</code></div></div>`;

  viz.trigger = (b, key) => {
    const st = vizState[key] || { ev: 'UPDATE', stop: false, at: 5 };
    vizState[key] = st;
    const rows = {
      INSERT: { stmt: "INSERT INTO Products VALUES (206, 'Monitor', 250, 12);", old: null, nw: ['206', 'Monitor', '250', '12'] },
      UPDATE: { stmt: 'UPDATE Products SET Price = 1100 WHERE ProductID = 201;', old: ['201', 'Laptop', '1200', '10'], nw: ['201', 'Laptop', '1100', '10'] },
      DELETE: { stmt: 'DELETE FROM Products WHERE ProductID = 204;', old: ['204', 'Printer', '300', '15'], nw: null }
    }[st.ev];
    const cols = ['ProductID', 'ProductName', 'Price', 'Quantity'];
    const rec = (label, vals, other) => `<div class="tv-rec"><b>${label}</b>${vals ? `<table class="grid"><tbody>${cols.map((c, i) => `<tr><th>${c}</th><td class="${other && other[i] !== vals[i] ? 'changed' : ''}">${vals[i]}</td></tr>`).join('')}</tbody></table>` : `<div class="muted small">${t('notAvailable')}</div>`}</div>`;
    const steps = T.trigSteps.map((s, i) => {
      const off = st.stop && i >= 2, lit = i < st.at && !off;
      return `<li class="${lit ? 'lit' : ''} ${off ? 'off' : ''} ${st.stop && i === 1 ? 'stop' : ''}"><b>${esc(L(s))}</b><span class="muted small">${esc(L(T.trigNotes[i]))}</span></li>`;
    }).join('');
    return `<div class="tv-controls"><div class="seg small-seg">${['INSERT', 'UPDATE', 'DELETE'].map((e) => `<button data-cr="trigEv" data-key="${key}" data-ev="${e}" class="${st.ev === e ? 'on' : ''}">${e}</button>`).join('')}</div>
        <label class="small"><input type="checkbox" data-cr="trigStop" data-key="${key}" ${st.stop ? 'checked' : ''}> ${t('signal')}</label>
        <button class="btn sm" data-cr="trigPlay" data-key="${key}">▷ ${t('play')}</button></div>
      ${code(rows.stmt)}
      <div class="two"><ol class="tv-steps">${steps}</ol><div class="tv-recs">${rec('OLD', rows.old, rows.nw)}${rec('NEW', rows.nw, rows.old)}</div></div>
      ${st.stop && st.at >= 2 ? `<div class="check no">${t('stopped')}</div>` : ''}`;
  };

  viz.transfer = (b, key) => {
    const s = vizState[key] || (vizState[key] = { A: 5000000, B: 2000000, wA: 5000000, wB: 2000000, tx: false, log: [] });
    const acct = (name, c, w) => `<div class="acct"><span class="muted small">${name}</span><b>${money(c)}</b>${w !== c ? `<span class="pend">${t('pending')}: ${money(w)}</span>` : ''}</div>`;
    const total = s.A + s.B;
    return `<p class="muted small">${t('txIntro')}</p>
      <div class="tx-accts">${acct(t('acctA'), s.A, s.wA)}${acct(t('acctB'), s.B, s.wB)}
        <div class="acct ${total === 7000000 ? 'good' : 'badtotal'}"><span class="muted small">${t('total')}</span><b>${money(total)}</b><span class="small">${total === 7000000 ? t('ok') : t('lost')}</span></div></div>
      <div class="actions tx-btns">
        <button class="btn sm" data-cr="tx" data-key="${key}" data-op="start" ${s.tx ? 'disabled' : ''}>${t('startTx')}</button>
        <button class="btn sm" data-cr="tx" data-key="${key}" data-op="take">${t('take')}</button>
        <button class="btn sm" data-cr="tx" data-key="${key}" data-op="give">${t('give')}</button>
        <button class="btn sm" data-cr="tx" data-key="${key}" data-op="commit" ${s.tx ? '' : 'disabled'}>COMMIT</button>
        <button class="btn sm" data-cr="tx" data-key="${key}" data-op="rollback" ${s.tx ? '' : 'disabled'}>ROLLBACK</button>
        <button class="btn sm danger" data-cr="tx" data-key="${key}" data-op="crash">${t('crash')}</button>
        <button class="btn sm ghost" data-cr="tx" data-key="${key}" data-op="reset">${t('reset')}</button>
      </div>
      <div class="tx-log"><b>${t('log')}</b>${s.log.length ? `<ol>${s.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>` : '<p class="muted small">—</p>'}</div>`;
  };
  function txStep(s, op) {
    const en = ctx.lang === 0;
    const msg = (a, b) => s.log.push(en ? a : b);
    if (op === 'reset') return Object.assign(s, { A: 5000000, B: 2000000, wA: 5000000, wB: 2000000, tx: false, log: [] });
    if (op === 'start') { s.tx = true; msg('START TRANSACTION: autocommit is paused.', 'START TRANSACTION: autocommit dijeda.'); }
    if (op === 'take' || op === 'give') {
      if (op === 'take') s.wA -= 1000000; else s.wB += 1000000;
      const stmt = op === 'take' ? "UPDATE … Balance - 1000000 WHERE Id = 'A'" : "UPDATE … Balance + 1000000 WHERE Id = 'B'";
      if (s.tx) msg(`${stmt}: kept as pending until COMMIT.`, `${stmt}: disimpan sementara sampai COMMIT.`);
      else { s.A = s.wA; s.B = s.wB; msg(`${stmt}: autocommit, saved immediately.`, `${stmt}: autocommit, langsung tersimpan.`); }
    }
    if (op === 'commit') { s.A = s.wA; s.B = s.wB; s.tx = false; msg('COMMIT: all pending changes are now permanent.', 'COMMIT: semua perubahan sementara kini permanen.'); }
    if (op === 'rollback') { s.wA = s.A; s.wB = s.B; s.tx = false; msg('ROLLBACK: pending changes are undone.', 'ROLLBACK: perubahan sementara dibatalkan.'); }
    if (op === 'crash') {
      const had = s.wA !== s.A || s.wB !== s.B;
      s.wA = s.A; s.wB = s.B; s.tx = false;
      msg(had ? 'Power failure! On restart, recovery undoes the uncommitted changes.' : 'Power failure! Only committed data is left.', had ? 'Listrik padam! Saat menyala lagi, recovery membatalkan perubahan yang belum di-commit.' : 'Listrik padam! Hanya data yang sudah di-commit yang tersisa.');
    }
  }

  viz.states = () => `<div class="viz-scroll"><svg class="states" viewBox="0 0 660 190" role="img" aria-label="Active, partially committed, committed; active, failed, aborted">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="st-head"/></marker></defs>
    <path class="st-link" d="M130 50H215" marker-end="url(#ah)"/><path class="st-link" d="M385 50H470" marker-end="url(#ah)"/>
    <path class="st-link" d="M80 72V130H215" marker-end="url(#ah)"/><path class="st-link" d="M300 72V115" marker-end="url(#ah)"/><path class="st-link" d="M385 145H470" marker-end="url(#ah)"/>
    ${[[20, 30, 'Active', 'ok'], [220, 30, 'Partially committed', 'ok'], [475, 30, 'Committed', 'good'], [220, 125, 'Failed', 'bad'], [475, 125, 'Aborted', 'bad']].map(([x, y, n, c]) =>
      `<rect class="st-box ${c}" x="${x}" y="${y}" width="${n.length > 12 ? 165 : 110}" height="40" rx="9"/><text class="st-text" x="${x + (n.length > 12 ? 82 : 55)}" y="${y + 25}" text-anchor="middle">${n}</text>`).join('')}
    <text class="st-note" x="172" y="42" text-anchor="middle">${L(['last statement', 'perintah terakhir'])}</text><text class="st-note" x="400" y="42">COMMIT</text><text class="st-note" x="88" y="122">${L(['error', 'gagal'])}</text><text class="st-note" x="400" y="137">ROLLBACK</text>
  </svg></div>`;

  viz.index = () => {
    const rows = [[201, 'Laptop'], [202, 'Smartphone'], [203, 'Headphones'], [204, 'Printer'], [205, 'Tablet']];
    return `<div class="two"><div class="panel ix"><h4>${t('scan')}</h4><p class="small muted">WHERE ProductName = 'Printer'</p>
        ${rows.map(([id, n]) => `<div class="ix-row ${n === 'Printer' ? 'hit' : 'read'}"><span>${id}</span><span>${n}</span></div>`).join('')}
        <p class="small"><b>${t('reads', { n: rows.length })}</b></p></div>
      <div class="panel ix"><h4>${t('seek')}</h4><p class="small muted">B-tree</p>
        <div class="bt"><div class="bt-node path">&lt; Printer | ≥ Printer</div>
          <div class="bt-leaves"><div class="bt-node">Headphones→203 · Laptop→201</div><div class="bt-node path">Printer→204 · Smartphone→202 · Tablet→205</div></div>
          <div class="ix-row hit"><span>204</span><span>Printer</span></div></div>
        <p class="small"><b>${t('seekSteps')}</b></p></div></div>`;
  };

  // Conflict-serializability checker: conflicting pairs, dependency graph, cycle or serial order.
  function parseSchedule(text) {
    return [...String(text).matchAll(/\b([RW])\s*(\d+)\s*\(\s*([A-Za-z]\w*)\s*\)/gi)].map((m) => ({ op: m[1].toUpperCase(), tx: +m[2], obj: m[3].toUpperCase() }));
  }
  function analyseSchedule(ops) {
    const txs = [...new Set(ops.map((o) => o.tx))].sort((a, b) => a - b);
    const pairs = [], edges = new Map();
    ops.forEach((a, i) => ops.slice(i + 1).forEach((b) => {
      if (a.tx === b.tx || a.obj !== b.obj || (a.op === 'R' && b.op === 'R')) return;
      pairs.push([a, b]);
      edges.set(a.tx + '>' + b.tx, [a.tx, b.tx]);
    }));
    const out = (x) => [...edges.values()].filter(([a]) => a === x).map(([, b]) => b);
    // cycle search (DFS), then a serial order (repeatedly take the lowest transaction with no incoming edge)
    let cycle = null;
    const state = {}, stack = [];
    const dfs = (x) => {
      state[x] = 1; stack.push(x);
      for (const y of out(x)) {
        if (cycle) return;
        if (state[y] === 1) { cycle = stack.slice(stack.indexOf(y)).concat(y); return; }
        if (!state[y]) dfs(y);
      }
      stack.pop(); state[x] = 2;
    };
    txs.forEach((x) => { if (!state[x] && !cycle) dfs(x); });
    let order = null;
    if (!cycle) {
      order = []; const left = new Set(txs);
      while (left.size) {
        const next = [...left].find((x) => ![...edges.values()].some(([a, b]) => b === x && left.has(a)));
        order.push(next); left.delete(next);
      }
    }
    return { txs, pairs, edges: [...edges.values()], cycle, order };
  }
  const opText = (o) => `${o.op}${o.tx}(${o.obj})`;
  function depGraph(txs, edges, cycle) {
    const n = txs.length, R = n > 2 ? 78 : 0, cx = 150, cy = n > 2 ? 105 : 60, W = 300, H = n > 2 ? 210 : 120;
    const pos = {};
    txs.forEach((x, i) => { pos[x] = n > 2 ? [cx + R * Math.sin((2 * Math.PI * i) / n), cy - R * Math.cos((2 * Math.PI * i) / n)] : [n === 1 ? cx : 70 + i * 160, cy]; });
    const onCycle = (a, b) => cycle && cycle.some((x, i) => i < cycle.length - 1 && x === a && cycle[i + 1] === b);
    const arrows = edges.map(([a, b]) => {
      const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
      const both = edges.some(([p, q]) => p === b && q === a), bend = both ? 22 : 0;
      const sx = x1 + (dx / d) * 24, sy = y1 + (dy / d) * 24, ex = x2 - (dx / d) * 27, ey = y2 - (dy / d) * 27;
      const mx = (sx + ex) / 2 - (dy / d) * bend, my = (sy + ey) / 2 + (dx / d) * bend;
      return `<path class="dg-edge ${onCycle(a, b) ? 'cyc' : ''}" d="M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" marker-end="url(#dg-${onCycle(a, b) ? 'c' : 'n'})"/>`;
    }).join('');
    const nodes = txs.map((x) => `<circle class="dg-node ${cycle && cycle.includes(x) ? 'cyc' : ''}" cx="${pos[x][0]}" cy="${pos[x][1]}" r="22"/><text class="dg-text" x="${pos[x][0]}" y="${pos[x][1] + 5}" text-anchor="middle">T${x}</text>`).join('');
    return `<svg class="dg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('depGraph')}">
      <defs><marker id="dg-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="dg-head"/></marker>
      <marker id="dg-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="dg-head cyc"/></marker></defs>${arrows}${nodes}</svg>`;
  }
  viz.schedule = (b, key) => {
    const st = vizState[key] || (vizState[key] = { text: b.presets[0].s, preset: 0 });
    const ops = parseSchedule(st.text);
    const presets = `<div class="seg small-seg wrap-seg">${b.presets.map((p, i) => `<button data-cr="schedPreset" data-key="${key}" data-i="${i}" class="${st.preset === i ? 'on' : ''}">${esc(L(p.label))}</button>`).join('')}</div>`;
    const input = `<label class="small muted" for="sched-${key}">${t('schedLabel')}</label>
      <div class="sched-in"><input id="sched-${key}" class="study-sql" data-sched="${key}" value="${esc(st.text)}" spellcheck="false" autocomplete="off"><button class="btn" data-cr="schedRun" data-key="${key}">${t('schedCheck')}</button></div>`;
    if (!ops.length) return `${presets}${input}<div class="check no">${t('schedBad')}</div>`;
    const a = analyseSchedule(ops);
    const tl = `<div class="grid-wrap"><table class="grid sched-tl"><thead><tr><th>${t('time')}</th>${ops.map((o, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${a.txs.map((x) => `<tr><th>T${x}</th>${ops.map((o) => `<td class="${o.tx === x ? (o.op === 'W' ? 'w' : 'r') : ''}">${o.tx === x ? `${o.op}(${o.obj})` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const list = a.pairs.length ? `<ul class="rules small">${a.pairs.map(([p, q]) => `<li><code>${opText(p)}</code> – <code>${opText(q)}</code>: ${esc(t('first', { a: 'T' + p.tx }))}, T${p.tx} → T${q.tx}</li>`).join('')}</ul>` : `<p class="muted small">${t('noConflict')}</p>`;
    const verdict = a.cycle ? `<div class="check no">${esc(t('serialNo', { c: a.cycle.map((x) => 'T' + x).join(' → ') }))}</div>` : `<div class="check ok">${esc(t('serialOk', { o: a.order.map((x) => 'T' + x).join(' → ') }))}</div>`;
    return `${presets}${b.presets[st.preset] && b.presets[st.preset].note && st.text === b.presets[st.preset].s ? `<p class="muted small">${rich(L(b.presets[st.preset].note))}</p>` : ''}${input}
      <h4>${t('timeline')}</h4>${tl}
      <div class="two"><div><h4>${t('conflicts')}</h4>${list}</div><div><h4>${t('depGraph')}</h4><div class="viz-scroll">${depGraph(a.txs, a.edges, a.cycle)}</div></div></div>${verdict}`;
  };

  // Number of locks held over time: 2PL and Strict 2PL side by side.
  viz.phases = () => {
    const chart = (strict) => {
      const pts = strict ? '20,150 60,150 60,120 100,120 100,90 140,90 140,60 230,60 230,150 270,150' : '20,150 60,150 60,120 100,120 100,90 140,90 140,60 170,60 170,90 200,90 200,120 230,120 230,150 270,150';
      return `<svg class="ph" viewBox="0 0 290 185" role="img" aria-label="${strict ? 'Strict 2PL' : '2PL'}">
        <path class="ph-axis" d="M20 20V150H280"/><text class="ph-ax" x="24" y="16">${t('locksHeld')}</text><text class="ph-ax" x="280" y="168" text-anchor="end">${t('time')}</text>
        <polyline class="ph-line ${strict ? 'strict' : ''}" points="${pts}"/>
        <path class="ph-mark" d="M140 30V150"/><text class="ph-note" x="144" y="40">${t('lockPoint')}</text>
        <text class="ph-note" x="70" y="172">${t('growing')}</text>${strict ? `<text class="ph-note" x="226" y="138" text-anchor="end">${t('commitAll')}</text>` : `<text class="ph-note" x="160" y="172">${t('shrinking')}</text>`}
      </svg>`;
    };
    return `<div class="two"><div><h4>2PL</h4>${chart(false)}<p class="small muted">${t('p2pl')}</p></div><div><h4>Strict 2PL</h4>${chart(true)}<p class="small muted">${t('pStrict')}</p></div></div>`;
  };

  /* ======================= blocks ======================= */
  function block(b, key) {
    if (b.t === 'p') return `<p>${rich(L(b.text))}</p>`;
    if (b.t === 'h') return `<h3 class="cr-h">${esc(L(b.text))}</h3>`;
    if (b.t === 'tip') return `<div class="cr-tip">${rich(L(b.text))}</div>`;
    if (b.t === 'list') return `<ul class="rules">${b.items.map((i) => `<li>${rich(L(i))}</li>`).join('')}</ul>`;
    if (b.t === 'code') return `${code(b.code)}${b.note ? `<p class="muted small">${rich(L(b.note))}</p>` : ''}`;
    if (b.t === 'run') {
      const res = runSql(b.data, b.sql);
      return `<div class="two run"><div>${code(b.sql)}${b.note ? `<p class="muted small">${rich(L(b.note))}</p>` : ''}</div><div><h4>${t('result')} · ${res.rows ? res.rows.length : 0} ${t('rows')}</h4>${grid(res)}</div></div>`;
    }
    if (b.t === 'callrun') return `<div class="two run"><div>${code(b.call)}${b.note ? `<p class="muted small">${rich(L(b.note))}</p>` : ''}</div><div><h4>${t('result')}</h4>${grid(runSql(b.data, b.sql))}</div></div>`;
    if (b.t === 'table') return `<div class="grid-wrap"><table class="grid cr-table"><thead><tr>${b.head.map((h) => `<th>${esc(L(h))}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(L(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (b.t === 'cards') return `<div class="cards">${b.items.map((c) => `<div class="panel ccard"><b>${esc(L(c.title))}</b><p>${rich(L(c.text))}</p></div>`).join('')}</div>`;
    if (b.t === 'viz') return `<div class="panel viz" id="viz-${key}">${viz[b.kind](b, key)}</div>`;
    return '';
  }

  /* ======================= exercises ======================= */
  const isQuery = (e) => e.kind === 'query';
  const gradeQuestion = (e) => ({ topic: e.ordered ? 'order' : 'select', tables: [], keys: (e.keys || []).filter((k) => k !== 'SUBQUERY'), sql: e.sql, ordered: e.ordered, data: e.data });
  const refCache = new Map();
  function reference(e) {
    if (!refCache.has(e.id)) refCache.set(e.id, DBF.grade(gradeQuestion(e), e.sql));
    return refCache.get(e.id);
  }
  function essayTicks(e, text) { return e.keys.map((k) => k.match.some((m) => new RegExp(m, 'i').test(text))); }
  const essayScore = (pts, ticks) => Math.round(((pts * ticks.filter(Boolean).length) / ticks.length) * 2) / 2;
  function record(id, fraction) {
    const ex = state().ex;
    if (!ex[id] || fraction > ex[id]) { ex[id] = fraction; ctx.save(); }
  }

  // mode: 'learn' (check per question) or 'trial' (answers only, graded on submit) or 'review' (after submit)
  function exercise(e, n, mode, pts) {
    const head = `<div class="ex-top"><span class="qno">${n}</span><span class="tag">${e.kind === 'query' ? t('cases') : t('theory')}</span>${pts ? `<span class="muted small">${t('points', { n: pts })}</span>` : ''}</div>`;
    const draft = mode === 'learn' ? drafts[e.id] || '' : (trial.answers[e.id] || '');
    const ro = mode === 'review' ? 'readonly' : '';
    const id = esc(e.id);
    if (e.kind === 'choice') {
      const sel = mode === 'learn' ? results[e.id] && results[e.id].pick : trial.answers[e.id];
      const res = mode === 'learn' ? results[e.id] : null;
      const opts = e.options.map((o, i) => {
        const mark = (res || mode === 'review') ? (i === e.answer ? 'right' : i === sel ? 'wrong' : '') : '';
        return `<label class="opt ${mark}"><input type="radio" name="ch-${id}" value="${i}" data-ans="${id}" ${sel === i ? 'checked' : ''} ${mode === 'review' ? 'disabled' : ''}> <span>${rich(L(o))}</span></label>`;
      }).join('');
      const fb = res || mode === 'review' ? `<div class="check ${sel === e.answer ? 'ok' : 'no'}">${sel === e.answer ? '✓ ' + t('correct') : '✗ ' + t('notYet')}</div><p>${rich(L(e.explain))}</p>` : '';
      return `<div class="panel exq" id="ex-${id}">${head}<p class="task-text">${rich(L(e.q))}</p>${e.code ? code(e.code) : ''}<div class="opts">${opts}</div>
        ${mode === 'learn' ? `<div class="actions"><span class="spacer"></span><button class="btn primary" data-cr="checkChoice" data-id="${id}">${t('check')}</button></div>` : ''}${fb}</div>`;
    }
    if (e.kind === 'essay') {
      const res = mode === 'learn' ? results[e.id] : mode === 'review' ? { ticks: trial.ticks[e.id] } : null;
      const p = pts || (e.size === 'long' ? 10 : 5);
      const fb = res ? `<div class="keys-box"><b>${t('keyPoints')}</b><p class="muted small">${t('keyNote')}</p>
          ${e.keys.map((k, i) => `<label class="kp"><input type="checkbox" data-cr="tick" data-id="${id}" data-i="${i}" ${res.ticks[i] ? 'checked' : ''}> ${esc(L(k.text))}</label>`).join('')}
          <div class="check ${essayScore(p, res.ticks) >= p * 0.7 ? 'ok' : 'no'}">${t('estimate', { s: essayScore(p, res.ticks), p })}</div>
          <h4>${t('model')}</h4><p class="model">${esc(L(e.model))}</p></div>` : '';
      return `<div class="panel exq" id="ex-${id}">${head}<p class="task-text">${rich(L(e.q))}</p>${e.code ? code(e.code) : ''}
        <textarea class="study-sql essay" data-ans="${id}" placeholder="${esc(t('essayPlaceholder'))}" ${ro}>${esc(draft)}</textarea>
        ${mode === 'learn' ? `<div class="actions"><span class="spacer"></span><button class="btn primary" data-cr="checkEssay" data-id="${id}">${t('check')}</button></div>` : ''}${fb}</div>`;
    }
    // query
    const ref = reference(e);
    const res = mode === 'learn' ? results[e.id] : mode === 'review' ? trial.scores[e.id] && trial.scores[e.id].res : null;
    let fb = '';
    if (res) {
      const ok = res.score === 100;
      const notes = res.notes.map((x) => `<li>${esc(L([x.en, x.id]))}</li>`).join('');
      const same = res.got && res.got.columns.length === ref.expected.columns.length;
      const extra = same ? unmatched(res.got, ref.expected) : null;
      fb = `<div class="check ${ok ? 'ok' : 'no'}">${ok ? '✓ ' + t('correct') : '✗ ' + t('notYet')} · ${res.score}/100</div>${notes ? `<ul class="notes">${notes}</ul>` : ''}
        ${res.got ? `<h4>${t('yours')}</h4>${grid(res.got, (r, i) => (extra && extra.has(i) ? 'extra' : ''))}` : ''}${ok || mode === 'review' ? `<p>${rich(L(e.explain))}</p>` : ''}`;
    }
    const miss = res && res.got && res.got.columns.length === ref.expected.columns.length ? unmatched(ref.expected, res.got) : null;
    const hints = mode === 'learn' ? e.hints.slice(0, hintsShown[e.id] || 0).map((h, i) => `<div class="hint"><b>${t('hint')} ${i + 1}</b>${rich(L(h))}</div>`).join('') : '';
    return `<div class="panel exq" id="ex-${id}">${head}<p class="task-text">${rich(L(e.task))}</p>
      <div class="keys">(${e.keys.map(esc).join(', ')})</div>
      <h4>${t('expected')}</h4>${grid(ref.expected, (r, i) => (miss && miss.has(i) ? 'miss' : ''))}
      ${e.note ? `<p class="small"><b>${t('note')}:</b> ${rich(L(e.note))}</p>` : ''}
      ${datasetPanel(e.data)}
      <textarea class="study-sql" data-ans="${id}" spellcheck="false" placeholder="${esc(t('placeholder'))}" ${ro}>${esc(draft)}</textarea>
      ${mode === 'learn' ? `<div class="actions"><button class="btn" data-cr="hint" data-id="${id}" ${(hintsShown[e.id] || 0) < e.hints.length ? '' : 'disabled'}>${t('hint')}</button>
        <button class="btn" data-cr="show" data-id="${id}">${t('answer')}</button><span class="spacer"></span><button class="btn primary" data-cr="checkQuery" data-id="${id}">${t('check')}</button></div>` : ''}
      ${hints}${(mode === 'learn' && shown[e.id]) || mode === 'review' ? code(e.sql) : ''}${fb}</div>`;
  }

  /* ======================= pages ======================= */
  function home() {
    const ex = state().ex;
    const cards = C.topics.map((tp, i) => {
      const done = tp.exercises.filter((id) => ex[id] != null).length;
      return `<button class="panel lcard" data-cr="topic" data-id="${tp.id}"><span class="qno">${ROMAN[i]}</span><h3>${esc(L(tp.name))}</h3>
        <span class="muted small">${esc(L(tp.tagline))}</span><span class="lstate ${done === tp.exercises.length ? 'ok' : ''}">${t('done', { n: done, m: tp.exercises.length })}</span></button>`;
    }).join('');
    const hist = state().trials.slice(-6).reverse().map((h) => `<tr><td>${new Date(h.t).toLocaleString(ctx.lang ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${h.theory} / 40</td><td>${h.cases} / 60</td><td><b>${h.total}</b></td></tr>`).join('');
    return `<div class="cr-hero"><span class="eyebrow">${t('eyebrow')}</span><h1>${t('title')}</h1><p class="muted">${t('intro')}</p></div>
      <h2>${t('topics')}</h2><div class="lgrid">${cards}</div>
      <div class="panel pcard trial-card"><h2>${t('trial')}</h2><p>${t('trialText')}</p>
        <div class="actions">${trial && !trial.submitted ? `<button class="btn primary" data-cr="trial">${t('resume')}</button>` : ''}<button class="btn ${trial && !trial.submitted ? '' : 'primary'}" data-cr="newTrial">${t('startTrial')}</button></div>
        <h3>${t('history')}</h3>${hist ? `<div class="grid-wrap"><table class="grid"><thead><tr><th></th><th>${t('theory')}</th><th>${t('cases')}</th><th>${t('score')}</th></tr></thead><tbody>${hist}</tbody></table></div>` : `<p class="muted small">${t('noHistory')}</p>`}</div>`;
  }

  function topicPage(tp) {
    const i = C.topics.indexOf(tp), next = C.topics[i + 1];
    const blocks = tp.blocks.map((b, k) => block(b, `${tp.id}-${k}`)).join('');
    const exs = tp.exercises.map((id, k) => exercise(C.exercises[id], k + 1, 'learn')).join('');
    return `<div class="study-top"><button class="btn ghost" data-cr="home">← ${t('back')}</button></div>
      <div class="cr-hero"><span class="eyebrow">${ROMAN[i]} · ${t('eyebrow')}</span><h1>${esc(L(tp.name))}</h1><p class="muted">${esc(L(tp.tagline))}</p></div>
      ${tp.data.map((d) => datasetPanel(d)).join('')}
      <article class="panel pcard cr-body">${blocks}</article>
      <h2>${t('practice')}</h2>${exs}
      ${next ? `<div class="study-top"><span></span><button class="btn" data-cr="topic" data-id="${next.id}">${t('next')}: ${esc(L(next.name))} →</button></div>` : ''}`;
  }

  function newTrial() {
    const pick = (list, n) => list.slice().sort(() => Math.random() - 0.5).slice(0, n);
    const items = [
      ...pick(C.test.shortEssays, 4).map((id) => ({ id, pts: 5, part: 'theory' })),
      ...pick(C.test.longEssays, 2).map((id) => ({ id, pts: 10, part: 'theory' })),
      ...pick(C.test.queries.company, 3).map((id) => ({ id, pts: 10, part: 'cases' })),
      ...pick(C.test.queries.store, 3).map((id) => ({ id, pts: 10, part: 'cases' }))
    ];
    trial = { items, answers: {}, submitted: false, scores: {}, ticks: {} };
  }

  function trialTotals() {
    let theory = 0, cases = 0;
    trial.items.forEach((it) => {
      const e = C.exercises[it.id];
      if (e.kind === 'essay') theory += essayScore(it.pts, trial.ticks[it.id] || e.keys.map(() => false));
      else cases += trial.scores[it.id] ? trial.scores[it.id].pts : 0;
    });
    return { theory: Math.round(theory * 10) / 10, cases: Math.round(cases * 10) / 10, total: Math.round((theory + cases) * 10) / 10 };
  }

  function submitTrial() {
    trial.items.forEach((it) => {
      const e = C.exercises[it.id], ans = (trial.answers[it.id] || '').trim();
      if (e.kind === 'essay') trial.ticks[it.id] = ans ? essayTicks(e, ans) : e.keys.map(() => false);
      else {
        const res = ans ? DBF.grade(gradeQuestion(e), ans) : null;
        trial.scores[it.id] = { res, pts: res ? Math.round((it.pts * res.score) / 10) / 10 : 0 };
        if (res) record(e.id, res.score / 100);
      }
    });
    trial.submitted = true;
    const tot = trialTotals();
    state().trials.push({ t: Date.now(), ...tot });
    state().trials = state().trials.slice(-20);
    trial.histIndex = state().trials.length - 1;
    ctx.save();
  }

  function trialPage() {
    const part = (p, title) => trial.items.map((it, i) => ({ it, i })).filter(({ it }) => it.part === p)
      .map(({ it, i }) => exercise(C.exercises[it.id], i + 1, trial.submitted ? 'review' : 'trial', it.pts)).join('');
    const tot = trial.submitted ? trialTotals() : null;
    return `<div class="study-top"><button class="btn ghost" data-cr="home">← ${t('back')}</button></div>
      <div class="cr-hero"><span class="eyebrow">${t('eyebrow')}</span><h1>${t('trial')}</h1><p class="muted">${t('trialText')}</p></div>
      ${tot ? `<div class="panel pcard trial-score"><h2>${t('trialDone')}</h2><div class="tiles three">
        <div class="tile"><b>${tot.theory}<small>/ 40</small></b><span>${t('theory')}</span></div>
        <div class="tile"><b>${tot.cases}<small>/ 60</small></b><span>${t('cases')}</span></div>
        <div class="tile"><b>${tot.total}<small>/ 100</small></b><span>${t('score')}</span></div></div>
        <p class="muted small">${t('keyNote')}</p><div class="actions"><button class="btn primary" data-cr="newTrial">${t('newTrial')}</button></div></div>` : ''}
      <h2>${t('theory')} · 40%</h2>${part('theory')}
      <h2>${t('cases')} · 60%</h2>${part('cases')}
      ${trial.submitted ? '' : `<div class="actions"><span class="spacer"></span><button class="btn primary" data-cr="submit">${t('submit')}</button></div>`}`;
  }

  function draw() {
    const box = root && root.querySelector('[data-cr-root]');
    if (!box) return;
    const tp = view.page === 'topic' && C.topics.find((x) => x.id === view.id);
    box.innerHTML = tp ? topicPage(tp) : view.page === 'trial' && trial ? trialPage() : home();
  }
  function redrawExercise(id) {
    const el = document.getElementById('ex-' + id);
    if (!el) return draw();
    const tp = C.topics.find((x) => x.id === view.id);
    const n = tp ? tp.exercises.indexOf(id) + 1 : 0;
    const keep = el.querySelector('textarea') && el.querySelector('textarea').value;
    el.outerHTML = exercise(C.exercises[id], n, 'learn');
    const ta = document.querySelector(`#ex-${id} textarea`);
    if (ta && keep != null) ta.value = keep;
  }
  function redrawViz(key) {
    const el = document.getElementById('viz-' + key);
    const [tid, k] = [key.slice(0, key.lastIndexOf('-')), +key.slice(key.lastIndexOf('-') + 1)];
    const tp = C.topics.find((x) => x.id === tid);
    if (el && tp) el.innerHTML = viz[tp.blocks[k].kind](tp.blocks[k], key);
  }

  /* ---------- events ---------- */
  function check(id) {
    const e = C.exercises[id];
    const el = document.getElementById('ex-' + id);
    if (e.kind === 'choice') {
      const sel = el.querySelector('input[type=radio]:checked');
      if (!sel) return ctx.toast(t('choose'));
      results[id] = { pick: +sel.value };
      record(id, +sel.value === e.answer ? 1 : 0);
    } else if (e.kind === 'essay') {
      const text = drafts[id] || '';
      if (!text.trim()) return ctx.toast(t('write'));
      results[id] = { ticks: essayTicks(e, text) };
      record(id, results[id].ticks.filter(Boolean).length / e.keys.length);
    } else {
      const sql = (drafts[id] || '').trim();
      if (!sql) return el.querySelector('textarea').focus();
      results[id] = DBF.grade(gradeQuestion(e), sql);
      record(id, results[id].score / 100);
    }
    redrawExercise(id);
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-cr]');
    if (!el || !ctx || !root || !root.querySelector('[data-cr-root]')) return;
    const a = el.dataset.cr, id = el.dataset.id, key = el.dataset.key;
    if (a === 'home' || a === 'topic' || a === 'trial' || a === 'newTrial') {
      if (a === 'newTrial') newTrial();
      view = { page: a === 'topic' ? 'topic' : a === 'home' ? 'home' : 'trial', id };
      draw();
      return window.scrollTo(0, 0);
    }
    if (a === 'checkChoice' || a === 'checkEssay' || a === 'checkQuery') return check(id);
    if (a === 'hint') { hintsShown[id] = (hintsShown[id] || 0) + 1; return redrawExercise(id); }
    if (a === 'show') { shown[id] = true; return redrawExercise(id); }
    if (a === 'submit') {
      if (!confirm(t('submitAsk'))) return;
      submitTrial();
      draw();
      return window.scrollTo(0, 0);
    }
    if (a === 'vizMode') { vizState[key] = +el.dataset.i; return redrawViz(key); }
    if (a === 'trigEv') { vizState[key].ev = el.dataset.ev; vizState[key].at = 5; return redrawViz(key); }
    if (a === 'trigPlay') {
      const st = vizState[key];
      st.at = 0;
      redrawViz(key);
      const tick = () => { st.at++; redrawViz(key); if (st.at < 5 && !(st.stop && st.at >= 2)) setTimeout(tick, 650); };
      return setTimeout(tick, 400);
    }
    if (a === 'tx') { txStep(vizState[key], el.dataset.op); return redrawViz(key); }
    if (a === 'schedPreset') { const tp = C.topics.find((x) => x.id === key.slice(0, key.lastIndexOf('-'))); const blk = tp.blocks[+key.slice(key.lastIndexOf('-') + 1)]; vizState[key] = { preset: +el.dataset.i, text: blk.presets[+el.dataset.i].s }; return redrawViz(key); }
    if (a === 'schedRun') { vizState[key].preset = -1; vizState[key].text = document.getElementById('sched-' + key).value; return redrawViz(key); }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!ctx) return;
    if (el.dataset.cr === 'trigStop') { vizState[el.dataset.key].stop = el.checked; vizState[el.dataset.key].at = 5; return redrawViz(el.dataset.key); }
    if (el.dataset.cr === 'tick') {
      const id = el.dataset.id, i = +el.dataset.i;
      if (view.page === 'trial' && trial && trial.submitted) {
        trial.ticks[id][i] = el.checked;
        const tot = trialTotals();
        Object.assign(state().trials[trial.histIndex] || {}, tot);
        ctx.save();
        return draw();
      }
      results[id].ticks[i] = el.checked;
      record(id, results[id].ticks.filter(Boolean).length / results[id].ticks.length);
      return redrawExercise(id);
    }
    if (el.type === 'radio' && el.dataset.ans && view.page === 'trial' && trial) trial.answers[el.dataset.ans] = +el.value;
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.dataset && ev.target.dataset.sched && vizState[ev.target.dataset.sched]) { vizState[ev.target.dataset.sched].text = ev.target.value; return; }
    const id = ev.target.dataset && ev.target.dataset.ans;
    if (!id || ev.target.type === 'radio' || !ctx) return;
    if (view.page === 'trial' && trial) trial.answers[id] = ev.target.value;
    else drafts[id] = ev.target.value;
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.sched) { ev.preventDefault(); const k = ev.target.dataset.sched; vizState[k].preset = -1; redrawViz(k); const i = document.getElementById('sched-' + k); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } return; }
    const id = ev.target.dataset && ev.target.dataset.ans;
    if (!id || view.page !== 'topic' || !(ev.ctrlKey || ev.metaKey) || ev.key !== 'Enter') return;
    ev.preventDefault();
    check(id);
  });

  DBF.crucibleUI = {
    // context: { lang, data: { ex: {}, trials: [] }, save(), toast(text) }
    render(el, context) {
      root = el;
      ctx = context;
      el.innerHTML = '<section class="study crucible fade-in" data-cr-root></section>';
      draw();
    },
    home() { view = { page: 'home', id: null }; }
  };
})();
