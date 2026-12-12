// Scores a query out of 100: runs 20 + shape 25 + rows/state 40 + requirements 15.
(function (g) {
  const DBF = (g.DBF = g.DBF || {});
  const { engine } = DBF;

  const norm = (v) => (v === null ? '∅' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v));
  const key = (row) => JSON.stringify(row.map(norm));
  const msg = (en, id) => ({ en, id });
  const lower = (s) => String(s).toLowerCase();

  // Multiset difference: items of a that are not in b.
  function minus(a, b) {
    const left = new Map();
    b.forEach((x) => left.set(x, (left.get(x) || 0) + 1));
    return a.filter((x) => {
      if (!left.get(x)) return true;
      left.set(x, left.get(x) - 1);
      return false;
    });
  }
  function similarity(a, b) {
    const common = a.length - minus(a, b).length;
    const union = a.length + b.length - common;
    return union ? common / union : 1;
  }

  /* ---------- SELECT and views ---------- */
  function mapColumns(exp, got) {
    const used = new Set();
    const column = (res, i) => res.rows.map((r) => norm(r[i])).sort().join('\u0001');
    const gotCols = got.columns.map((_, i) => column(got, i));
    const names = got.columns.map(lower);
    return exp.columns.map((c, i) => {
      const want = column(exp, i);
      const options = [i, names.indexOf(lower(c)), ...gotCols.map((_, j) => j)];
      let j = options.find((k) => k >= 0 && k < gotCols.length && !used.has(k) && gotCols[k] === want);
      if (j === undefined) j = options.find((k, n) => n < 2 && k >= 0 && k < gotCols.length && !used.has(k));
      if (j !== undefined) used.add(j);
      return j;
    });
  }

  function compareResult(q, exp, got, notes, words) {
    const map = mapColumns(exp, got);
    const found = map.filter((j) => j !== undefined).length;
    const sameCount = exp.columns.length === got.columns.length;
    const inOrder = sameCount && map.every((j, i) => j === i);

    let shape;
    if (inOrder) shape = 25;
    else if (sameCount && found === exp.columns.length) {
      shape = 15;
      notes.push(msg('Right columns, but in a different order.', 'Kolom benar, tetapi urutannya berbeda.'));
    } else {
      shape = found === exp.columns.length ? 10 : 0;
      notes.push(msg(`Expected ${exp.columns.length} column(s): ${exp.columns.join(', ')}. You returned ${got.columns.length}.`,
        `Seharusnya ${exp.columns.length} kolom: ${exp.columns.join(', ')}. Hasilmu ${got.columns.length} kolom.`));
    }

    let fraction = 0, gotRows = [];
    if (found === exp.columns.length) {
      gotRows = got.rows.map((r) => map.map((j) => r[j]));
      const a = exp.rows.map(key), b = gotRows.map(key);
      fraction = similarity(a, b);
      const missing = minus(a, b).length, extra = minus(b, a).length;
      if (missing) notes.push(msg(`${missing} expected row(s) are missing or have different values.`, `${missing} baris yang seharusnya ada tidak muncul atau nilainya berbeda.`));
      if (extra) notes.push(msg(`${extra} row(s) should not be there.`, `${extra} baris seharusnya tidak ikut.`));
      if (fraction < 1 && exp.rows.length && got.rows.length && caseOnly(exp.rows, gotRows))
        notes.push(msg('The values differ only in upper/lower case. Check the text you wrote in quotes.', 'Nilainya hanya berbeda huruf besar/kecil. Periksa teks yang kamu tulis di dalam kutip.'));
    }

    const checks = [];
    if (q.ordered) {
      const keys = q.ordered === true ? exp.columns.map((_, i) => i) : q.ordered;
      const seq = (rows) => JSON.stringify(rows.map((r) => keys.map((i) => norm(r[i]))));
      const hasOrder = words.includes('ORDER');
      const ok = fraction === 1 && hasOrder && seq(exp.rows) === seq(gotRows);
      checks.push(ok);
      if (!hasOrder) notes.push(msg('The task asks for a sort order, so ORDER BY is required.', 'Soal meminta urutan tertentu, jadi ORDER BY wajib ditulis.'));
      else if (!ok && fraction === 1) notes.push(msg('The rows are right but not in the required order. Check ORDER BY.', 'Barisnya benar tetapi urutannya salah. Periksa ORDER BY.'));
    }
    if (q.alias !== false) {
      const ok = sameCount && exp.columns.every((c, i) => map[i] !== undefined && lower(got.columns[map[i]]) === lower(c));
      checks.push(ok);
      if (!ok) notes.push(msg(`Column names must be exactly: ${exp.columns.join(', ')}. Use AS (with \`backticks\` for names with spaces).`,
        `Nama kolom harus persis: ${exp.columns.join(', ')}. Gunakan AS (pakai \`backtick\` untuk nama yang mengandung spasi).`));
    }
    return { shape, fraction, checks };
  }

  function caseOnly(a, b) {
    const k = (rows) => rows.map((r) => key(r).toLowerCase()).sort().join('|');
    return k(a) === k(b);
  }

  /* ---------- UPDATE / DELETE ---------- */
  const tableNames = (db) => (db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")[0] || { values: [] }).values.map((v) => v[0]);
  function dataSnapshot(db) {
    const data = {};
    tableNames(db).forEach((t) => { data[t] = engine.query(db, `SELECT * FROM \`${t}\``).rows.map(key); });
    return data;
  }
  function dataChanges(before, after) {
    const out = [];
    new Set([...Object.keys(before), ...Object.keys(after)]).forEach((t) => {
      const a = before[t] || [], b = after[t] || [];
      minus(a, b).forEach((x) => out.push(`${t}|-|${x}`));
      minus(b, a).forEach((x) => out.push(`${t}|+|${x}`));
    });
    return out;
  }

  /* ---------- ALTER TABLE ---------- */
  // One string per column and per constraint; equivalent CHECKs get the reference's text.
  function schemaItems(meta) {
    const items = [];
    Object.values(meta).forEach((tb) => {
      tb.columns.forEach((c) => items.push({ t: tb.name, kind: 'col', id: lower(c.name), full: [lower(c.name), c.type, c.notnull ? 'NOT NULL' : 'NULL', String(c.dflt).toUpperCase().replace(/^'(.*)'$/, '$1')].join(' ') }));
      tb.constraints.forEach((c) => items.push({
        t: tb.name, kind: c.kind, name: c.kind === 'pk' ? 'PRIMARY' : c.name || '', con: c,
        id: c.kind,
        full: c.kind === 'check' ? lower(c.expr).replace(/\s+/g, '') : c.kind === 'fk' ? `${c.cols.map(lower)}->${lower(c.ref)}(${c.refCols.map(lower)})` : c.cols.map(lower).join(',')
      }));
    });
    return items;
  }
  const itemKey = (it, withName) => `${it.t}|${it.kind}|${it.kind === 'col' ? '' : it.kind === 'pk' ? '' : withName ? lower(it.name) : ''}|${it.full}`;
  const coarseKey = (it) => `${it.t}|${it.kind}|${it.id}`;

  function compareAlter(q, original, exp, got, userRun, notes) {
    const o = schemaItems(original), e = schemaItems(exp), u = schemaItems(got);
    // Accept CHECK conditions that behave the same as the reference.
    u.forEach((it) => {
      if (it.kind !== 'check') return;
      const twin = e.find((x) => x.kind === 'check' && x.t === it.t && x.full !== it.full && !o.some((y) => itemKey(y, true) === itemKey(x, true)) &&
        engine.sameCheck(exp[it.t] || got[it.t], x.con.expr, it.con.expr));
      if (twin) it.full = twin.full;
    });
    const diff = (a, b, k) => [...minus(b.map(k), a.map(k)).map((x) => '+' + x), ...minus(a.map(k), b.map(k)).map((x) => '-' + x)];
    const want = diff(o, e, (x) => itemKey(x, false)), have = diff(o, u, (x) => itemKey(x, false));
    const wantC = diff(o, e, coarseKey), haveC = diff(o, u, coarseKey);
    const tablesOf = (list) => [...new Set(list.map((x) => x.slice(1).split('|')[0]))].sort().join(',');
    const target = tablesOf(want);
    const shape = tablesOf(have) === target ? 25 : 0;
    if (!shape) notes.push(msg(`The change should be made to table ${target}.`, `Perubahan seharusnya dilakukan pada tabel ${target}.`));
    const full = have.length ? similarity(want, have) : 0;
    const touched = have.length ? similarity(wantC, haveC) : 0;
    const fraction = (full + touched) / 2;
    if (fraction < 1) {
      notes.push(touched === 1
        ? msg('Right column / constraint, but its definition differs. Check the data type, size, NULL / NOT NULL, DEFAULT or the CHECK condition.',
          'Kolom / constraint-nya benar, tetapi definisinya berbeda. Periksa tipe data, ukuran, NULL / NOT NULL, DEFAULT, atau kondisi CHECK.')
        : msg('The table structure does not match. Check which columns or constraints to ADD, MODIFY, CHANGE or DROP.',
          'Struktur tabel belum sesuai. Periksa kolom atau constraint mana yang perlu di-ADD, MODIFY, CHANGE, atau DROP.'));
    }
    // Constraint names asked by the task.
    const checks = [userRun.verbs.includes('ALTER')];
    const named = e.filter((x) => x.kind !== 'col' && x.kind !== 'pk' && !o.some((y) => itemKey(y, true) === itemKey(x, true)));
    named.forEach((x) => {
      const ok = u.some((y) => y.t === x.t && y.kind === x.kind && lower(y.name) === lower(x.name));
      checks.push(ok);
      if (!ok) notes.push(msg(`Name the constraint ${x.name}: ADD CONSTRAINT ${x.name} ...`, `Beri nama constraint ${x.name}: ADD CONSTRAINT ${x.name} ...`));
    });
    return { shape, fraction, checks, table: target.split(',')[0] };
  }

  // Readable structure of one table: columns, then constraints.
  function describe(meta, table) {
    const tb = meta[table] || Object.values(meta).find((t) => lower(t.name) === lower(table));
    if (!tb) return { columns: ['Field'], rows: [] };
    const rows = tb.columns.map((c) => [c.name, c.type, c.notnull ? 'NO' : 'YES', c.dflt == null ? null : String(c.dflt).replace(/^'(.*)'$/, '$1')]);
    tb.constraints.forEach((c) => rows.push([
      c.kind === 'pk' ? 'PRIMARY KEY' : `CONSTRAINT ${c.name}`,
      { pk: 'PRIMARY KEY', check: 'CHECK', fk: 'FOREIGN KEY', unique: 'UNIQUE' }[c.kind],
      '',
      c.kind === 'check' ? c.expr : c.kind === 'fk' ? `(${c.cols.join(', ')}) REFERENCES ${c.ref}(${c.refCols.join(', ')})` : `(${c.cols.join(', ')})`
    ]));
    return { columns: ['Field', 'Type', 'Null', 'Default / Definition'], rows };
  }

  /* ---------- keywords from the task's (...) list ---------- */
  function keywordChecks(q, words, notes) {
    return (q.keys || []).map((k) => {
      const parts = k.toUpperCase().split(/\s+/);
      const ok = words.some((_, i) => parts.every((p, j) => words[i + j] === p));
      if (!ok) notes.push(msg(`The task asks you to use ${k}.`, `Soal meminta kamu memakai ${k}.`));
      return ok;
    });
  }

  /* ---------- entry ---------- */
  function grade(q, sql) {
    const notes = [];
    const ref = engine.run(q.sql);
    let user;
    try {
      user = engine.run(sql);
    } catch (e) {
      const expected = ref.result || (q.topic === 'view' ? engine.query(ref.db, `SELECT * FROM \`${ref.views[0]}\``) : null);
      ref.db.close();
      return { score: 0, parts: [0, 0, 0, 0], notes: [msg('SQL error: ' + e.en, 'Error SQL: ' + e.id)], expected, error: true };
    }

    let r, expected = null, got = null, kind = 'rows', table = q.tables[0];
    try {
      if (q.topic === 'select' || q.topic === 'union' || q.topic === 'order') {
        expected = ref.result;
        got = user.result;
        if (!got) {
          notes.push(msg('Your script returned no result. Write a SELECT.', 'Script-mu tidak menghasilkan data. Tulis SELECT.'));
          r = { shape: 0, fraction: 0, checks: [false] };
        } else r = compareResult(q, expected, got, notes, user.words);
      } else if (q.topic === 'view') {
        const view = ref.views[0];
        expected = engine.query(ref.db, `SELECT * FROM \`${view}\``);
        const mine = user.views.find((v) => lower(v) === lower(view)) || user.views[0];
        if (!mine) {
          notes.push(msg(`No view was created. Start with CREATE VIEW ${view} AS ...`, `Tidak ada view yang dibuat. Awali dengan CREATE VIEW ${view} AS ...`));
          r = { shape: 0, fraction: 0, checks: [false] };
        } else {
          got = engine.query(user.db, `SELECT * FROM \`${mine}\``);
          r = compareResult({ ...q, alias: true }, expected, got, notes, user.words);
          const named = lower(mine) === lower(view);
          r.checks.push(named);
          if (!named) notes.push(msg(`The view must be named ${view}.`, `Nama view harus ${view}.`));
        }
      } else if (q.topic === 'alter') {
        const original = engine.initialMeta();
        r = compareAlter(q, original, ref.meta, user.meta, user, notes);
        table = r.table || table;
        kind = 'schema';
        expected = describe(ref.meta, table);
        got = describe(user.meta, table);
      } else {
        const fresh = engine.run('SELECT 1');
        const original = dataSnapshot(fresh.db);
        fresh.db.close();
        const want = dataChanges(original, dataSnapshot(ref.db));
        const have = dataChanges(original, dataSnapshot(user.db));
        const tablesOf = (list) => [...new Set(list.map((x) => x.split('|')[0]))].sort().join(',');
        const verb = q.topic.toUpperCase();
        const usedVerb = user.verbs.includes(verb);
        const target = tablesOf(want);
        const shape = tablesOf(have) === target || (!have.length && usedVerb && target.split(',').every((t) => user.words.includes(t.toUpperCase()))) ? 25 : 0;
        if (!shape) notes.push(msg(`The change should be made to table ${target.replace(/,/g, ' and ')}.`, `Perubahan seharusnya dilakukan pada tabel ${target.replace(/,/g, ' dan ')}.`));
        const coarse = (list) => list.filter((x) => x.includes('|-|'));
        const full = have.length ? similarity(want, have) : 0;
        const touched = have.length ? similarity(coarse(want), coarse(have)) : 0;
        const fraction = (full + touched) / 2;
        if (fraction < 1) {
          if (touched === 1 && verb === 'UPDATE') notes.push(msg('You changed the right rows, but the new values are wrong. Check the SET part.', 'Baris yang diubah sudah benar, tetapi nilai barunya salah. Periksa bagian SET.'));
          else notes.push(msg(`${coarse(want).length} row(s) should be affected; your query affected ${coarse(have).length}. Check the WHERE condition.`,
            `Seharusnya ${coarse(want).length} baris terpengaruh; query-mu memengaruhi ${coarse(have).length}. Periksa kondisi WHERE.`));
        }
        if (!usedVerb) notes.push(msg(`This task needs ${verb}.`, `Soal ini butuh ${verb}.`));
        r = { shape, fraction, checks: [usedVerb] };
        table = target.split(',')[0] || table;
        expected = engine.query(ref.db, `SELECT * FROM \`${table}\``);
        got = engine.query(user.db, `SELECT * FROM \`${table}\``);
      }

      if (q.topic === 'union') {
        const all = ref.words.join(' ').includes('UNION ALL');
        const mine = user.words.join(' ');
        const ok = user.words.includes('UNION') && mine.includes('UNION ALL') === all;
        r.checks.push(ok);
        if (!ok) notes.push(all ? msg('Use UNION ALL so duplicates are kept.', 'Gunakan UNION ALL agar duplikat tetap ada.')
          : msg('Use UNION (not UNION ALL) to combine the SELECTs.', 'Gunakan UNION (bukan UNION ALL) untuk menggabungkan SELECT.'));
      }
      r.checks.push(...keywordChecks(q, user.words, notes));
      user.warnings.forEach((w) => {
        notes.push(msg(engine.WARN[w][0], engine.WARN[w][1]));
        if (w === 'combined') r.checks.push(false);
      });

      const passed = r.checks.length ? r.checks.filter(Boolean).length / r.checks.length : 1;
      const parts = [20, r.shape, Math.round(40 * r.fraction), Math.round(15 * passed * r.fraction)];
      // The lab's MariaDB does not run ADD column + ADD CONSTRAINT in one statement, so treat it as half done.
      if (user.warnings.includes('combined')) { parts[2] = Math.round(parts[2] / 2); parts[3] = 0; }
      return { score: parts.reduce((a, b) => a + b, 0), parts, notes, expected, got, kind, table };
    } finally {
      ref.db.close();
      user.db.close();
    }
  }

  // q.data names another sample database from DBF.datasets (e.g. 'company').
  DBF.grade = (q, sql) => (q.data ? engine.using(DBF.datasets[q.data].tables, () => grade(q, sql)) : grade(q, sql));
})(typeof window !== 'undefined' ? window : globalThis);
