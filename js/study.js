// Study pages: lesson list, one lesson with examples, and its single exercise.
(function () {
  const { lessons, grade, lessonQuestion } = DBF;
  const T = {
    title: ['Material to study', 'Materi untuk dipelajari'],
    intro: ['Read a topic, follow the examples from easy to hard, then do its one exercise.', 'Baca satu topik, ikuti contoh dari yang mudah ke sulit, lalu kerjakan satu latihannya.'],
    done: ['Exercise done', 'Latihan selesai'], todo: ['Not done yet', 'Belum dikerjakan'], all: ['All topics', 'Semua topik'],
    syntax: ['Syntax', 'Sintaks'], rules: ['Remember', 'Ingat'], examples: ['Examples, easy to hard', 'Contoh, mudah ke sulit'], level: ['Level {n}', 'Level {n}'],
    result: ['Result', 'Hasil'], after: ['{t} after the query', '{t} setelah query'], structure: ['{t} structure after the query', 'Struktur {t} setelah query'], viewHas: ['What the view shows', 'Isi view'],
    exercise: ['Your turn: one exercise', 'Giliranmu: satu latihan'], placeholder: ['-- Write your answer here (Ctrl+Enter to check)', '-- Tulis jawabanmu di sini (Ctrl+Enter untuk cek)'],
    check: ['Check answer', 'Cek jawaban'], hint: ['Hint', 'Petunjuk'], answer: ['Show answer', 'Lihat jawaban'],
    correct: ['Correct: your result matches', 'Benar: hasilmu sudah cocok'], notYet: ['Not correct yet', 'Belum benar'],
    expected: ['Expected result', 'Hasil yang diharapkan'], yours: ['Your result', 'Hasilmu'], empty: ['Write a query first.', 'Tulis query terlebih dahulu.'], noRows: ['(no rows)', '(tidak ada baris)'],
    next: ['Next topic', 'Topik berikutnya']
  };

  let open = null; // lesson id, or null for the list
  const drafts = {}, results = {}, hints = {}, shown = {};
  let root = null, ctx = null;

  const t = (k, v) => { let s = T[k][ctx.lang]; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
  const L = (p) => p[ctx.lang];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const code = (sql) => `<div class="answer">${DBF.highlight(sql)}</div>`;
  const cell = (v) => (v === null ? '∅' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v));

  function grid(res, marked, mark) {
    if (!res) return '';
    const body = res.rows.length
      ? res.rows.map((r, i) => `<tr class="${marked && marked.has(i) ? mark : ''}">${r.map((v) => (v === null ? '<td class="null">NULL</td>' : `<td>${esc(typeof v === 'number' ? +v.toFixed(4) : v)}</td>`)).join('')}</tr>`).join('')
      : `<tr><td class="null" colspan="${res.columns.length || 1}">${t('noRows')}</td></tr>`;
    return `<div class="grid-wrap"><table class="grid"><thead><tr>${res.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  // Rows of a that have no partner in b.
  function unmatched(a, b) {
    const left = new Map();
    b.rows.forEach((r) => { const k = JSON.stringify(r.map(cell)); left.set(k, (left.get(k) || 0) + 1); });
    const out = new Set();
    a.rows.forEach((r, i) => {
      const k = JSON.stringify(r.map(cell));
      if (left.get(k)) left.set(k, left.get(k) - 1);
      else out.add(i);
    });
    return out;
  }

  const cache = new Map();
  function exampleResult(lesson, sql) {
    if (!cache.has(sql)) cache.set(sql, grade(lessonQuestion(lesson, sql), sql));
    return cache.get(sql);
  }
  function resultLabel(topic, table) {
    if (topic === 'alter') return t('structure', { t: table });
    if (topic === 'update' || topic === 'delete') return t('after', { t: table });
    return topic === 'view' ? t('viewHas') : t('result');
  }

  /* ---------- list ---------- */
  function list() {
    const card = (l) => {
      const done = ctx.done.includes(l.id);
      return `<button class="panel lcard" data-study="open" data-key="${l.id}">
        <h3>${esc(L(l.name))}</h3>
        <span class="muted small">${esc(L(l.intro).split('. ')[0].replace(/\.$/, ''))}.</span>
        <span class="lstate ${done ? 'ok' : ''}">${done ? '✓ ' + t('done') : t('todo')}</span>
      </button>`;
    };
    return `<div class="study-head"><h1>${t('title')}</h1><p class="muted">${t('intro')}</p></div><div class="lgrid">${lessons.map(card).join('')}</div>`;
  }

  /* ---------- one lesson ---------- */
  function exercisePanel(l) {
    const q = lessonQuestion(l), res = results[l.id];
    const ref = grade(q, q.sql);
    const table = (res && res.table) || ref.table || q.tables[0];
    let expected = (res && res.expected) || ref.expected;
    // The constraint rule is the answer, so keep it hidden until solved.
    if (l.topic === 'alter' && !shown[l.id] && !(res && res.score === 100))
      expected = { columns: expected.columns, rows: expected.rows.map((r) => (/^(CHECK|FOREIGN KEY)$/.test(r[1]) ? [r[0], r[1], r[2], '…'] : r)) };
    let status = '', yours = '', miss = null;
    if (res) {
      const ok = res.score === 100;
      const notes = res.notes.map((n) => `<li>${esc(L([n.en, n.id]))}</li>`).join('');
      status = `<div class="check ${ok ? 'ok' : 'no'}" role="status">${ok ? '✓ ' + t('correct') : '✗ ' + t('notYet')} · ${res.score}/100</div>${notes ? `<ul class="notes">${notes}</ul>` : ''}${ok ? `<p>${esc(L(q.explain))}</p>` : ''}`;
      if (res.got) {
        const same = res.got.columns.length === res.expected.columns.length;
        miss = same && l.topic !== 'alter' ? unmatched(res.expected, res.got) : null;
        yours = `<div><h3>${t('yours')}</h3>${grid(res.got, same ? unmatched(res.got, res.expected) : null, 'extra')}</div>`;
      }
    }
    const hintList = q.hints.slice(0, hints[l.id] || 0).map((h, i) => `<div class="hint"><b>${t('hint')} ${i + 1}</b>${esc(L(h))}</div>`).join('');
    return `<div class="task-text">${esc(L(q.task))}</div>
      <div class="keys">(${q.keys.map(esc).join(', ')})</div>
      <textarea id="studySql" class="study-sql" spellcheck="false" autocapitalize="off" aria-label="SQL" placeholder="${esc(t('placeholder'))}">${esc(drafts[l.id] || '')}</textarea>
      <div class="actions">
        <button class="btn" data-study="hint" ${(hints[l.id] || 0) < q.hints.length ? '' : 'disabled'}>💡 ${t('hint')}</button>
        <button class="btn" data-study="answer">${t('answer')}</button>
        <span class="spacer"></span>
        <button class="btn primary" data-study="check">${t('check')}</button>
      </div>
      ${hintList}${shown[l.id] ? code(q.sql) : ''}
      ${status}${yours}
      <div><h3>${resultLabel(l.topic, table) === t('result') ? t('expected') : t('expected') + ' · ' + esc(resultLabel(l.topic, table))}</h3>${grid(expected, miss, 'miss')}</div>`;
  }

  function lesson(l) {
    const index = lessons.indexOf(l), next = lessons[index + 1];
    const examples = l.examples.map((e, i) => {
      const r = exampleResult(l, e.sql);
      return `<div class="panel example">
        <div class="ex-head"><span class="tag">${t('level', { n: i + 1 })}</span><h3>${esc(L(e.title))}</h3></div>
        ${L(e.note) ? `<p class="muted small">${esc(L(e.note))}</p>` : ''}
        <div class="ex-body"><div>${code(e.sql)}</div>
          <div><div class="muted small">${esc(resultLabel(l.topic, r.table || l.tables[0]))}</div>${grid(r.expected)}</div></div>
      </div>`;
    }).join('');
    return `<div class="study-top"><button class="btn ghost" data-study="list">← ${t('all')}</button><button class="btn ghost" data-study="erd">ERD</button></div>
      <div class="study-head"><h1>${esc(L(l.name))}</h1></div>
      <div class="panel pcard"><p>${esc(L(l.intro))}</p>
        <div class="two"><div><h3>${t('syntax')}</h3>${code(l.syntax)}</div>
        <div><h3>${t('rules')}</h3><ul class="rules">${l.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul></div></div></div>
      <h2>${t('examples')}</h2>${examples}
      <h2>${t('exercise')}</h2>
      <div class="panel pcard" id="studyExercise">${exercisePanel(l)}</div>
      ${next ? `<div class="study-top"><span></span><button class="btn" data-study="open" data-key="${next.id}">${t('next')}: ${esc(L(next.name))} →</button></div>` : ''}`;
  }

  const current = () => lessons.find((l) => l.id === open);
  function draw() {
    const box = root && root.querySelector('[data-study-root]');
    if (!box) return;
    box.innerHTML = current() ? lesson(current()) : list();
  }
  function redrawExercise() {
    const el = document.getElementById('studyExercise');
    if (el) el.innerHTML = exercisePanel(current());
  }

  function check() {
    const l = current(), q = lessonQuestion(l);
    const sql = (drafts[l.id] || '').trim();
    if (!sql) return document.getElementById('studySql').focus();
    results[l.id] = grade(q, sql);
    if (results[l.id].score === 100) ctx.markDone(l.id);
    redrawExercise();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-study]');
    if (!el || !ctx) return;
    const a = el.dataset.study;
    if (a === 'erd') return ctx.openErd(current().tables);
    if (a === 'open' || a === 'list') {
      open = a === 'open' ? el.dataset.key : null;
      draw();
      return window.scrollTo(0, 0);
    }
    const id = open;
    if (a === 'hint') hints[id] = (hints[id] || 0) + 1;
    if (a === 'answer') shown[id] = true;
    if (a === 'check') return check();
    redrawExercise();
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'studySql') drafts[open] = e.target.value; });
  document.addEventListener('keydown', (e) => {
    if (e.target.id !== 'studySql') return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); check(); }
  });

  DBF.study = {
    // context: { lang, done: [lesson ids], markDone(id), openErd(tables) }
    render(el, context) {
      root = el;
      ctx = context;
      el.innerHTML = '<section class="study fade-in" data-study-root></section>';
      draw();
    },
    home() { open = null; }
  };
})();
