// MariaDB (older lab version) emulation on top of SQLite (sql.js).
// Queries are rewritten token by token; table structure and constraints are tracked in `meta`
// so ALTER TABLE behaves like MariaDB (MODIFY, CHANGE, ADD CONSTRAINT ... CHECK, FOREIGN KEY).
(function (g) {
  const DBF = (g.DBF = g.DBF || {});
  let SQL = null;
  // Which sample database queries run on. Default: DBF.tables; engine.using() switches it for one call.
  let ACTIVE = null;
  const TABLES = () => ACTIVE || DBF.tables;
  function using(tables, fn) {
    const before = ACTIVE;
    ACTIVE = tables || null;
    try { return fn(); } finally { ACTIVE = before; }
  }

  class SqlError extends Error {
    constructor(en, id) { super(en); this.en = en; this.id = id || en; }
  }
  const E = (en, id) => new SqlError(en, id);

  /* ======================= tokenizer ======================= */
  const lit = (s) => "'" + s.replace(/'/g, "''") + "'";
  const ESC = { n: '\n', t: '\t', r: '\r', 0: '\0', b: '\b', Z: '\x1a' };

  function tokenize(sql) {
    const out = [];
    let i = 0;
    const n = sql.length;
    while (i < n) {
      const c = sql[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '#' || (c === '-' && sql[i + 1] === '-' && (i + 2 >= n || /\s/.test(sql[i + 2])))) {
        while (i < n && sql[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && sql[i + 1] === '*') {
        const end = sql.indexOf('*/', i + 2);
        i = end < 0 ? n : end + 2;
        continue;
      }
      if (c === "'" || c === '"') {
        let s = '', j = i + 1, closed = false;
        while (j < n) {
          const d = sql[j];
          if (d === '\\' && j + 1 < n) { s += ESC[sql[j + 1]] != null ? ESC[sql[j + 1]] : sql[j + 1]; j += 2; continue; }
          if (d === c) {
            if (sql[j + 1] === c) { s += c; j += 2; continue; }
            closed = true; j++; break;
          }
          s += d; j++;
        }
        if (!closed) throw E('A string is missing its closing quote.', 'Ada string yang belum ditutup tanda kutipnya.');
        out.push({ t: 'str', v: lit(s), s });
        i = j;
        continue;
      }
      if (c === '`') {
        const end = sql.indexOf('`', i + 1);
        if (end < 0) throw E('A `name` is missing its closing backtick.', 'Ada `nama` yang belum ditutup backtick-nya.');
        const name = sql.slice(i + 1, end);
        out.push({ t: 'id', v: '`' + name + '`', name });
        i = end + 1;
        continue;
      }
      if (c === '[') throw E('MariaDB does not use [square brackets]. Wrap names with backticks: `Total Price`.', 'MariaDB tidak memakai [kurung siku]. Bungkus nama dengan backtick: `Total Price`.');
      const num = /^(\d+(\.\d+)?|\.\d+)/.exec(sql.slice(i, i + 40));
      if (num && !/[A-Za-z_]/.test(sql[i + num[0].length] || '')) { out.push({ t: 'num', v: num[0] }); i += num[0].length; continue; }
      const w = /^[A-Za-z_$@][\w$@]*/.exec(sql.slice(i, i + 200));
      if (w) { out.push({ t: 'word', v: w[0] }); i += w[0].length; continue; }
      const op = ['<=>', '<>', '!=', '<=', '>=', '||', '&&', ':='].find((o) => sql.startsWith(o, i)) || c;
      out.push({ t: 'op', v: op });
      i += op.length;
    }
    return out;
  }

  const up = (t) => (!t ? '' : t.t === 'word' ? t.v.toUpperCase() : t.t === 'op' ? t.v : '');
  const nameOf = (t) => (!t ? '' : t.t === 'id' ? t.name : t.t === 'str' ? t.s : t.v);
  const isName = (t) => t && (t.t === 'word' || t.t === 'id');
  const word = (v) => ({ t: 'word', v });
  const op = (v) => ({ t: 'op', v });
  const str = (s) => ({ t: 'str', v: lit(s), s });
  const join = (toks) => toks.map((t) => t.v).join(' ');
  const q = (n) => '`' + n + '`';

  function matchParen(toks, i) {
    let d = 0;
    for (let j = i; j < toks.length; j++) {
      if (toks[j].v === '(' && toks[j].t === 'op') d++;
      else if (toks[j].v === ')' && toks[j].t === 'op' && --d === 0) return j;
    }
    throw E('A bracket ( is never closed.', 'Ada kurung ( yang tidak ditutup.');
  }

  function splitTop(toks, isSep) {
    const parts = [[]];
    let d = 0;
    toks.forEach((t, i) => {
      if (t.t === 'op' && t.v === '(') d++;
      if (t.t === 'op' && t.v === ')') d--;
      if (d === 0 && isSep(t, i)) parts.push([]);
      else parts[parts.length - 1].push(t);
    });
    return parts;
  }

  // Index of the first depth-0 token at or after `from` that satisfies test.
  function findTop(toks, test, from = 0) {
    let d = 0;
    for (let i = from; i < toks.length; i++) {
      const t = toks[i];
      if (t.t === 'op' && t.v === '(') d++;
      else if (t.t === 'op' && t.v === ')') d--;
      else if (d === 0 && test(t, i)) return i;
    }
    return -1;
  }

  /* ======================= statements ======================= */
  // Does token i begin a new statement (so a ';' is missing before it)?
  function startsStatement(s, i) {
    const w = up(s[i]), next = up(s[i + 1]), prev = up(s[i - 1]);
    if (prev === 'ON') return false;
    if (w === 'CREATE') return ['VIEW', 'TABLE', 'OR'].includes(next);
    if (w === 'ALTER' || w === 'DROP') return ['TABLE', 'VIEW'].includes(next);
    if (w === 'UPDATE') return true;
    if (w === 'DELETE') return up(s[0]) !== 'DELETE' || i > 0;
    if (w === 'INSERT') return next === 'INTO';
    return false;
  }
  function statements(toks) {
    const list = splitTop(toks, (t) => t.t === 'op' && t.v === ';').filter((s) => s.length);
    list.forEach((s) => {
      let selects = 0;
      const missing = () => E("Two statements are written without a ';' between them. End every statement with ;",
        "Ada dua perintah tanpa ';' di antaranya. Akhiri setiap perintah dengan ;");
      if (findTop(s, (t, i) => i > 0 && startsStatement(s, i)) >= 0) throw missing();
      findTop(s, (t, i) => {
        if (up(t) !== 'SELECT') return false;
        selects++;
        if (selects > 1 && !['UNION', 'ALL', 'DISTINCT', 'AS', 'EXCEPT', 'INTERSECT'].includes(up(s[i - 1]))) throw missing();
        return false;
      });
    });
    return list;
  }

  /* ======================= expression rewriting ======================= */
  const RENAME = { LEFT: 'STR_LEFT', RIGHT: 'STR_RIGHT', IF: 'IIF', ISNULL: 'MDB_ISNULL', CONCAT: 'MDB_CONCAT', MID: 'SUBSTR', LCASE: 'LOWER', UCASE: 'UPPER', POW: 'POWER', CEILING: 'CEIL', SUBSTR: 'SUBSTR', DAYOFMONTH: 'DAY', CHARACTER_LENGTH: 'CHAR_LENGTH' };
  const UNIT_FNS = ['TIMESTAMPDIFF', 'TIMESTAMPADD'];

  function lint(toks) {
    toks.forEach((t, i) => {
      const w = up(t);
      if (w === 'TOP' && ['SELECT', 'DISTINCT'].includes(up(toks[i - 1])))
        throw E('TOP is SQL Server syntax. MariaDB writes LIMIT n at the end of the query.', 'TOP adalah sintaks SQL Server. MariaDB menulis LIMIT n di akhir query.');
      if (['GETDATE', 'LEN', 'DATEPART', 'CHARINDEX'].includes(w) && toks[i + 1] && toks[i + 1].v === '(') {
        const alt = { GETDATE: 'CURDATE() or NOW()', LEN: 'CHAR_LENGTH() or LENGTH()', DATEPART: 'YEAR(), MONTH(), DAY()', CHARINDEX: 'LOCATE()' }[w];
        throw E(`${t.v}() is SQL Server. In MariaDB use ${alt}.`, `${t.v}() adalah SQL Server. Di MariaDB gunakan ${alt}.`);
      }
    });
  }

  // CAST/CONVERT, INTERVAL arithmetic, SEPARATOR, units, renamed functions.
  function functions(toks, ctx) {
    for (let i = 0; i < toks.length; i++) {
      const w = up(toks[i]);
      const call = toks[i + 1] && toks[i + 1].v === '(' && toks[i].t === 'word';
      if (!call) continue;
      if (w === 'CONVERT') {
        const close = matchParen(toks, i + 1);
        const args = splitTop(toks.slice(i + 2, close), (t) => t.v === ',');
        if (args.length === 2) toks.splice(i, close - i + 1, word('CAST'), op('('), ...args[0], word('AS'), ...args[1], op(')'));
      }
      if (up(toks[i]) === 'CAST') {
        const close = matchParen(toks, i + 1);
        const as = findTop(toks.slice(i + 2, close), (t) => up(t) === 'AS');
        if (as >= 0) {
          const at = i + 2 + as + 1;
          const type = up(toks[at]);
          if (['VARCHAR', 'NVARCHAR', 'TEXT'].includes(type))
            throw E('MariaDB cannot CAST to VARCHAR. Use CAST(x AS CHAR).', 'MariaDB tidak bisa CAST ke VARCHAR. Gunakan CAST(x AS CHAR).');
          if (['INT', 'INTEGER', 'BIGINT'].includes(type))
            throw E('MariaDB casts to whole numbers with CAST(x AS SIGNED) or CAST(x AS UNSIGNED).', 'MariaDB mengubah ke bilangan bulat dengan CAST(x AS SIGNED) atau CAST(x AS UNSIGNED).');
          const target = ['SIGNED', 'UNSIGNED'].includes(type) ? 'INTEGER' : type === 'DECIMAL' || type === 'DOUBLE' || type === 'FLOAT' ? 'REAL' : ['CHAR', 'DATE', 'DATETIME', 'TIME'].includes(type) ? 'TEXT' : null;
          if (!target) throw E(`Unknown CAST type '${toks[at] ? toks[at].v : ''}'. Use CHAR, SIGNED, UNSIGNED, DECIMAL or DATE.`, `Tipe CAST '${toks[at] ? toks[at].v : ''}' tidak dikenal. Gunakan CHAR, SIGNED, UNSIGNED, DECIMAL, atau DATE.`);
          toks.splice(at, close - at, word(target));
        }
        continue;
      }
      if (UNIT_FNS.includes(w) && isName(toks[i + 2])) toks[i + 2] = str(toks[i + 2].v.toUpperCase());
      if (w === 'EXTRACT') {
        const close = matchParen(toks, i + 1);
        const from = toks.findIndex((t, k) => k > i + 1 && k < close && up(t) === 'FROM');
        if (from < 0) throw E('Write EXTRACT(YEAR FROM date).', 'Tulis EXTRACT(YEAR FROM tanggal).');
        toks.splice(i, close - i + 1, word('MDB_EXTRACT'), op('('), str(up(toks[i + 2])), op(','), ...toks.slice(from + 1, close), op(')'));
        continue;
      }
      if (['DATE_ADD', 'DATE_SUB', 'ADDDATE', 'SUBDATE'].includes(w)) {
        const close = matchParen(toks, i + 1);
        const args = splitTop(toks.slice(i + 2, close), (t) => t.v === ',');
        if (args.length !== 2) throw E(`${toks[i].v} needs two parts: ${toks[i].v}(date, INTERVAL n DAY).`, `${toks[i].v} butuh dua bagian: ${toks[i].v}(tanggal, INTERVAL n DAY).`);
        let amount = args[1], unit = 'DAY';
        if (up(amount[0]) === 'INTERVAL') { unit = up(amount[amount.length - 1]); amount = amount.slice(1, -1); }
        const sign = w === 'DATE_SUB' || w === 'SUBDATE' ? [op('-'), op('(')] : [op('(')];
        toks.splice(i, close - i + 1, word('MDB_DATE_ADD'), op('('), ...args[0], op(','), ...sign, ...amount, op(')'), ...(sign.length > 1 ? [op(')')] : []), op(','), str(unit), op(')'));
        continue;
      }
      if (w === 'GROUP_CONCAT') {
        const close = matchParen(toks, i + 1);
        for (let k = i + 2; k < close; k++) if (up(toks[k]) === 'SEPARATOR') toks[k] = op(',');
      }
      if (RENAME[w]) toks[i] = word(RENAME[w]);
    }
    return toks;
  }

  // MariaDB operators that mean something else in SQLite.
  function operators(toks, ctx) {
    const out = [];
    toks.forEach((t, i) => {
      const w = up(t);
      if (t.t === 'op' && t.v === '||') { out.push(word('OR')); ctx.warn('pipes'); return; }
      if (t.t === 'op' && t.v === '&&') return void out.push(word('AND'));
      if (t.t === 'op' && t.v === '<=>') return void out.push(word('IS'));
      if (t.t === 'op' && t.v === '/') return void out.push(op('*'), { t: 'num', v: '1.0' }, op('/'));
      if (w === 'DIV') return void out.push(op('/'));
      if (w === 'MOD' && !(toks[i + 1] && toks[i + 1].v === '(')) return void out.push(op('%'));
      if (t.t === 'op' && t.v === '+' && ((toks[i - 1] && toks[i - 1].t === 'str') || (toks[i + 1] && toks[i + 1].t === 'str'))) ctx.warn('plus');
      out.push(t);
      // MariaDB compares text without regard to upper/lower case; make literals behave the same.
      if (t.t === 'str' && up(toks[i - 1]) !== 'AS' && up(toks[i + 1]) !== 'COLLATE') out.push(word('COLLATE'), word('NOCASE'));
    });
    return out;
  }

  // (SELECT ... LIMIT 1) UNION (SELECT ...) -> SELECT * FROM (...) UNION SELECT * FROM (...)
  function unionParens(toks) {
    if (!toks.length || toks[0].v !== '(') return toks;
    const parts = [];
    let cur = [];
    let d = 0;
    toks.forEach((t) => {
      if (t.v === '(' && t.t === 'op') d++;
      if (t.v === ')' && t.t === 'op') d--;
      if (d === 0 && ['UNION', 'EXCEPT', 'INTERSECT'].includes(up(t))) { parts.push(cur, [t]); cur = []; }
      else if (d === 0 && ['ALL', 'DISTINCT'].includes(up(t)) && parts.length && parts[parts.length - 1].length === 1 && !cur.length) parts[parts.length - 1].push(t);
      else cur.push(t);
    });
    parts.push(cur);
    let alias = 0;
    return parts.flatMap((p, k) => {
      if (k % 2 || !p.length || p[0].v !== '(') return p;
      const close = matchParen(p, 0);
      return [word('SELECT'), op('*'), word('FROM'), ...p.slice(0, close + 1), word('_u' + alias++), ...p.slice(close + 1)];
    });
  }

  function derivedAlias(toks) {
    toks.forEach((t, i) => {
      if (!['FROM', 'JOIN'].includes(up(t)) || !toks[i + 1] || toks[i + 1].v !== '(' || up(toks[i + 2]) !== 'SELECT') return;
      const close = matchParen(toks, i + 1);
      const next = toks[close + 1];
      if (!next || !(isName(next) || up(next) === 'AS') || ['WHERE', 'GROUP', 'ORDER', 'HAVING', 'LIMIT', 'UNION', 'JOIN', 'ON', 'INNER', 'LEFT', 'RIGHT', 'CROSS'].includes(up(next)))
        throw E('Every derived table must have its own alias: (SELECT ...) AS x', 'Setiap tabel turunan harus punya alias: (SELECT ...) AS x');
    });
  }

  // MariaDB cannot use a SELECT-list alias inside WHERE.
  function whereAlias(toks, columns) {
    if (up(toks[0]) !== 'SELECT') return;
    const from = findTop(toks, (t) => up(t) === 'FROM');
    if (from < 0) return;
    const aliases = new Set();
    toks.slice(0, from).forEach((t, i, arr) => { if (up(arr[i - 1]) === 'AS' && (isName(t) || t.t === 'str')) aliases.add(nameOf(t).toLowerCase()); });
    const where = findTop(toks, (t) => up(t) === 'WHERE', from);
    if (where < 0 || !aliases.size) return;
    const end = findTop(toks, (t) => ['GROUP', 'ORDER', 'HAVING', 'LIMIT', 'UNION'].includes(up(t)), where);
    toks.slice(where + 1, end < 0 ? undefined : end).forEach((t, i, arr) => {
      const n = nameOf(t).toLowerCase();
      // A name right after FROM / JOIN / AS inside a subquery is a table or its alias, not a SELECT alias.
      const tableRef = ['FROM', 'JOIN', 'AS'].includes(up(arr[i - 1])) || (arr[i - 1] && isName(arr[i - 1]) && ['FROM', 'JOIN'].includes(up(arr[i - 2])));
      if (isName(t) && !tableRef && aliases.has(n) && !columns.has(n) && !(arr[i - 1] && arr[i - 1].v === '.') && !(arr[i + 1] && arr[i + 1].v === '('))
        throw E(`Unknown column '${nameOf(t)}' in WHERE. MariaDB cannot use a SELECT alias in WHERE: repeat the expression (or use HAVING).`,
          `Kolom '${nameOf(t)}' tidak dikenal di WHERE. MariaDB tidak bisa memakai alias SELECT di WHERE: tulis ulang ekspresinya (atau pakai HAVING).`);
    });
  }

  // Whole SELECT statement.
  function rewrite(toks, ctx) {
    return unionParens(fragment(toks, ctx));
  }
  // Part of a statement: WHERE, SET, ON, CHECK, table list.
  function fragment(toks, ctx) {
    lint(toks);
    derivedAlias(toks);
    return operators(functions(toks.slice(), ctx), ctx);
  }

  /* ======================= schema metadata ======================= */
  const TYPE_WORDS = ['INT', 'INTEGER', 'BIGINT', 'SMALLINT', 'TINYINT', 'MEDIUMINT', 'DECIMAL', 'DEC', 'NUMERIC', 'FLOAT', 'DOUBLE', 'REAL', 'BIT', 'BOOL', 'BOOLEAN',
    'CHAR', 'VARCHAR', 'TEXT', 'TINYTEXT', 'MEDIUMTEXT', 'LONGTEXT', 'DATE', 'DATETIME', 'TIMESTAMP', 'TIME', 'YEAR', 'ENUM'];
  const INT_TYPES = ['INT', 'BIGINT', 'SMALLINT', 'TINYINT', 'MEDIUMINT'];

  function normType(type) {
    let t = type.toUpperCase().replace(/\s+/g, '').replace(/^INTEGER/, 'INT').replace(/^DEC(?=\(|$)/, 'DECIMAL').replace(/^NUMERIC/, 'DECIMAL').replace(/^BOOL(EAN)?$/, 'TINYINT(1)');
    const base = t.replace(/\(.*$/, '');
    if (INT_TYPES.includes(base) && t !== 'TINYINT(1)') t = base;
    if (t === 'DECIMAL') t = 'DECIMAL(10,0)';
    if (t === 'CHAR') t = 'CHAR(1)';
    return t.replace(/UNSIGNED$/, ' UNSIGNED');
  }
  const baseType = (t) => normType(t).replace(/\(.*$/, '');
  const isNumeric = (t) => ['INT', 'BIGINT', 'SMALLINT', 'TINYINT', 'MEDIUMINT', 'DECIMAL', 'FLOAT', 'DOUBLE', 'REAL', 'BIT'].includes(baseType(t));
  const isText = (t) => /CHAR|TEXT|ENUM/.test(baseType(t));

  function initialMeta() {
    const meta = {};
    Object.entries(TABLES()).forEach(([name, tb]) => {
      const constraints = [];
      if (tb.pk) constraints.push({ kind: 'pk', name: 'PRIMARY', cols: tb.pk.slice() });
      (tb.fks || []).forEach(([n, cols, ref, refCols, onDelete, onUpdate]) => constraints.push({ kind: 'fk', name: n, cols: cols.slice(), ref, refCols: refCols.slice(), onDelete: onDelete || 'RESTRICT', onUpdate: onUpdate || 'RESTRICT' }));
      (tb.checks || []).forEach(([n, expr]) => constraints.push({ kind: 'check', name: n, expr }));
      meta[name] = {
        name,
        columns: tb.columns.map(([c, type, nn]) => ({ name: c, type: normType(type), notnull: !!nn || (tb.pk || []).includes(c), dflt: null })),
        constraints
      };
    });
    return meta;
  }

  const findTable = (meta, n) => Object.values(meta).find((t) => t.name.toLowerCase() === String(n).toLowerCase());
  const findCol = (tb, n) => tb.columns.find((c) => c.name.toLowerCase() === String(n).toLowerCase());
  function needTable(meta, n) {
    const tb = findTable(meta, n);
    if (!tb) throw E(`Table '${n}' doesn't exist.`, `Tabel '${n}' tidak ada.`);
    return tb;
  }

  // Rebuild the SQLite table from meta, keeping its data.
  function rebuild(db, tb, oldName, copy) {
    const pk = tb.constraints.find((c) => c.kind === 'pk');
    const defs = tb.columns.map((c) => {
      let d = q(c.name) + ' ' + (isNumeric(c.type) ? (/^(DECIMAL|FLOAT|DOUBLE|REAL)/.test(c.type) ? 'REAL' : 'INTEGER') : 'TEXT');
      if (isText(c.type)) d += ' COLLATE NOCASE';
      if (c.notnull) d += ' NOT NULL';
      if (c.dflt != null) d += ' DEFAULT ' + c.dflt;
      return d;
    });
    if (pk) defs.push('PRIMARY KEY (' + pk.cols.map(q).join(', ') + ')');
    db.run('CREATE TABLE `_tmp` (' + defs.join(', ') + ')');
    const pairs = tb.columns.filter((c) => copy[c.name.toLowerCase()] !== undefined);
    if (pairs.length) {
      try {
        db.run('INSERT INTO `_tmp` (' + pairs.map((c) => q(c.name)).join(', ') + ') SELECT ' + pairs.map((c) => copy[c.name.toLowerCase()]).join(', ') + ' FROM ' + q(oldName));
      } catch (e) {
        db.run('DROP TABLE `_tmp`');
        if (/NOT NULL/.test(e.message)) throw E('Invalid use of NULL value: the column already has NULL values, so it cannot become NOT NULL.', 'Penggunaan NULL tidak valid: kolom sudah berisi NULL, jadi tidak bisa dijadikan NOT NULL.');
        if (/UNIQUE|PRIMARY/.test(e.message)) throw E('Duplicate entry: the existing data has repeated values, so this key cannot be created.', 'Data duplikat: data yang ada memiliki nilai berulang, jadi key ini tidak bisa dibuat.');
        throw e;
      }
    }
    db.run('DROP TABLE ' + q(oldName));
    db.run('ALTER TABLE `_tmp` RENAME TO ' + q(tb.name));
  }

  /* ---- column definition: name TYPE [NOT NULL] [DEFAULT x] [PRIMARY KEY] [CHECK (...)] ---- */
  const DEF_STOP = ['NOT', 'NULL', 'DEFAULT', 'PRIMARY', 'UNIQUE', 'CHECK', 'REFERENCES', 'AUTO_INCREMENT', 'COMMENT', 'CONSTRAINT', 'FIRST', 'AFTER', 'COLLATE', 'CHARACTER', 'KEY', 'UNSIGNED'];

  function parseColumn(toks, ctx) {
    if (!isName(toks[0])) throw E('Write the column name first, then its data type.', 'Tulis nama kolom dulu, lalu tipe datanya.');
    const name = nameOf(toks[0]);
    let i = 1;
    const typeWord = up(toks[i]);
    if (!TYPE_WORDS.includes(typeWord)) throw E(`'${toks[i] ? toks[i].v : '(nothing)'}' is not a MariaDB data type. Example: ${name} VARCHAR(50)`, `'${toks[i] ? toks[i].v : '(kosong)'}' bukan tipe data MariaDB. Contoh: ${name} VARCHAR(50)`);
    let type = toks[i].v;
    i++;
    if (toks[i] && toks[i].v === '(') { const c = matchParen(toks, i); type += join(toks.slice(i, c + 1)); i = c + 1; }
    if (up(toks[i]) === 'UNSIGNED') { type += ' UNSIGNED'; i++; }
    if (typeWord === 'VARCHAR' && !/\(/.test(type)) throw E('VARCHAR needs a length, for example VARCHAR(50).', 'VARCHAR butuh panjang, contoh VARCHAR(50).');
    const col = { name, type: normType(type), notnull: false, dflt: null };
    const extra = [];
    let conName = null;
    while (i < toks.length) {
      const w = up(toks[i]);
      if (w === 'NOT' && up(toks[i + 1]) === 'NULL') { col.notnull = true; i += 2; }
      else if (w === 'NULL') i++;
      else if (w === 'DEFAULT') {
        const v = toks[i + 1];
        if (!v) throw E('DEFAULT needs a value.', 'DEFAULT butuh nilai.');
        if (v.v === '-' && toks[i + 2]) { col.dflt = '-' + toks[i + 2].v; i += 3; } else { col.dflt = up(v) === 'NULL' ? null : v.v; i += 2; }
      } else if (w === 'PRIMARY' && up(toks[i + 1]) === 'KEY') { extra.push({ kind: 'pk', name: 'PRIMARY', cols: [name] }); col.notnull = true; i += 2; }
      else if (w === 'UNIQUE') { extra.push({ kind: 'unique', name: conName || name, cols: [name] }); i += up(toks[i + 1]) === 'KEY' ? 2 : 1; }
      else if (w === 'CONSTRAINT') { conName = nameOf(toks[i + 1]); i += 2; }
      else if (w === 'CHECK') {
        if (!toks[i + 1] || toks[i + 1].v !== '(') throw E('CHECK needs brackets: CHECK (condition).', 'CHECK butuh kurung: CHECK (kondisi).');
        const c = matchParen(toks, i + 1);
        extra.push({ kind: 'check', name: conName || '', expr: join(toks.slice(i + 2, c)), tokens: toks.slice(i + 2, c) });
        conName = null;
        i = c + 1;
      } else if (w === 'REFERENCES') {
        ctx.warn('inlineRef');
        i += 2;
        if (toks[i] && toks[i].v === '(') i = matchParen(toks, i) + 1;
      } else if (w === 'AUTO_INCREMENT') i++;
      else if (w === 'COMMENT') i += 2;
      else if (w === 'COLLATE') i += 2;
      else if (w === 'CHARACTER' && up(toks[i + 1]) === 'SET') i += 3;
      else if (w === 'FIRST') { col.position = { first: true }; i++; }
      else if (w === 'AFTER') { col.position = { after: nameOf(toks[i + 1]) }; i += 2; }
      else throw E(`Unexpected '${toks[i].v}' in the definition of column ${name}.`, `'${toks[i].v}' tidak diharapkan pada definisi kolom ${name}.`);
    }
    return { col, extra };
  }

  function place(tb, col, position, replaceIdx) {
    if (replaceIdx != null) tb.columns.splice(replaceIdx, 1);
    let at = replaceIdx != null ? replaceIdx : tb.columns.length;
    if (position && position.first) at = 0;
    if (position && position.after) {
      const k = tb.columns.findIndex((c) => c.name.toLowerCase() === position.after.toLowerCase());
      if (k < 0) throw E(`Unknown column '${position.after}' after AFTER.`, `Kolom '${position.after}' setelah AFTER tidak dikenal.`);
      at = k + 1;
    }
    tb.columns.splice(at, 0, col);
  }

  function parseCols(toks, i) {
    if (!toks[i] || toks[i].v !== '(') throw E('List the column(s) in brackets, for example PRIMARY KEY (StaffID).', 'Tulis kolom di dalam kurung, contoh PRIMARY KEY (StaffID).');
    const c = matchParen(toks, i);
    return { cols: splitTop(toks.slice(i + 1, c), (t) => t.v === ',').map((p) => nameOf(p[0])), next: c + 1 };
  }

  /* ---- ADD CONSTRAINT ... ---- */
  function parseConstraint(toks, ctx) {
    let i = 0, name = '';
    if (up(toks[i]) === 'CONSTRAINT') {
      if (isName(toks[i + 1]) && !['CHECK', 'PRIMARY', 'FOREIGN', 'UNIQUE'].includes(up(toks[i + 1]))) { name = nameOf(toks[i + 1]); i += 2; }
      else i++;
    }
    const w = up(toks[i]);
    if (w === 'CHECK') {
      if (!toks[i + 1] || toks[i + 1].v !== '(') throw E('CHECK needs brackets: CHECK (condition).', 'CHECK butuh kurung: CHECK (kondisi).');
      const c = matchParen(toks, i + 1);
      if (c !== toks.length - 1) throw E(`Unexpected '${toks[c + 1].v}' after CHECK (...).`, `'${toks[c + 1].v}' tidak diharapkan setelah CHECK (...).`);
      return { kind: 'check', name, expr: join(toks.slice(i + 2, c)), tokens: toks.slice(i + 2, c) };
    }
    if (w === 'PRIMARY') {
      const { cols } = parseCols(toks, i + 2);
      return { kind: 'pk', name: 'PRIMARY', cols };
    }
    if (w === 'UNIQUE') {
      i++;
      if (['KEY', 'INDEX'].includes(up(toks[i]))) i++;
      if (isName(toks[i])) { name = name || nameOf(toks[i]); i++; }
      const { cols } = parseCols(toks, i);
      return { kind: 'unique', name: name || cols[0], cols };
    }
    if (w === 'FOREIGN') {
      i += 2;
      if (isName(toks[i])) { name = name || nameOf(toks[i]); i++; }
      const a = parseCols(toks, i);
      if (up(toks[a.next]) !== 'REFERENCES') throw E('FOREIGN KEY needs REFERENCES table(column).', 'FOREIGN KEY butuh REFERENCES tabel(kolom).');
      const ref = nameOf(toks[a.next + 1]);
      const b = parseCols(toks, a.next + 2);
      let k = b.next;
      const actions = { DELETE: 'RESTRICT', UPDATE: 'RESTRICT' };
      while (up(toks[k]) === 'ON') {
        if (!['DELETE', 'UPDATE'].includes(up(toks[k + 1]))) break;
        const two = up(toks[k + 2]) === 'SET' || up(toks[k + 2]) === 'NO';
        actions[up(toks[k + 1])] = two ? up(toks[k + 2]) + ' ' + up(toks[k + 3]) : up(toks[k + 2]);
        k += two ? 4 : 3;
      }
      if (k < toks.length) throw E(`Unexpected '${toks[k].v}' in FOREIGN KEY.`, `'${toks[k].v}' tidak diharapkan pada FOREIGN KEY.`);
      return { kind: 'fk', name, cols: a.cols, ref, refCols: b.cols, onDelete: actions.DELETE, onUpdate: actions.UPDATE };
    }
    throw E('After ADD CONSTRAINT name, write CHECK (...), PRIMARY KEY (...), UNIQUE (...) or FOREIGN KEY (...) REFERENCES ...',
      'Setelah ADD CONSTRAINT nama, tulis CHECK (...), PRIMARY KEY (...), UNIQUE (...), atau FOREIGN KEY (...) REFERENCES ...');
  }

  function addConstraint(db, meta, tb, con, ctx) {
    (con.cols || []).forEach((c) => { if (!findCol(tb, c)) throw E(`Key column '${c}' doesn't exist in table ${tb.name}.`, `Kolom key '${c}' tidak ada di tabel ${tb.name}.`); });
    if (con.name && con.kind !== 'pk' && tb.constraints.some((c) => c.name && c.name.toLowerCase() === con.name.toLowerCase()))
      throw E(`Duplicate constraint name '${con.name}'.`, `Nama constraint '${con.name}' sudah dipakai.`);
    if (con.kind === 'check') {
      try {
        const sqlite = join(fragment(con.tokens, ctx));
        db.exec('SELECT (' + sqlite + ') FROM ' + q(tb.name) + ' LIMIT 0');
      } catch (e) {
        const t = e instanceof SqlError ? e : translate(e);
        throw E(`The CHECK condition is not valid: ${t.en}`, `Kondisi CHECK tidak valid: ${t.id}`);
      }
      if (!con.name) con.name = 'CONSTRAINT_' + (tb.constraints.filter((c) => c.kind === 'check').length + 1);
      delete con.tokens;
    }
    if (con.kind === 'pk') {
      if (tb.constraints.some((c) => c.kind === 'pk')) throw E('Multiple primary key defined: the table already has a PRIMARY KEY. Drop it first.', 'Primary key ganda: tabel sudah punya PRIMARY KEY. Hapus dulu.');
      con.cols.forEach((c) => { findCol(tb, c).notnull = true; });
    }
    if (con.kind === 'pk' || con.kind === 'unique') {
      const cols = con.cols.map(q).join(', ');
      const dup = db.exec(`SELECT 1 FROM ${q(tb.name)} GROUP BY ${cols} HAVING COUNT(*) > 1 LIMIT 1`);
      if (dup.length) throw E('Duplicate entry: existing rows repeat the same value, so this key cannot be added.', 'Data duplikat: baris yang ada memiliki nilai sama, jadi key ini tidak bisa ditambahkan.');
    }
    if (con.kind === 'fk') {
      const parent = findTable(meta, con.ref);
      if (!parent) throw E(`Can't create the foreign key: table '${con.ref}' doesn't exist.`, `Foreign key gagal dibuat: tabel '${con.ref}' tidak ada.`);
      con.ref = parent.name;
      if (con.cols.length !== con.refCols.length) throw E('Foreign key is incorrectly formed: the number of columns does not match.', 'Foreign key salah bentuk: jumlah kolom tidak sama.');
      con.refCols.forEach((rc, k) => {
        const p = findCol(parent, rc);
        if (!p) throw E(`Foreign key is incorrectly formed: '${rc}' is not a column of ${parent.name}.`, `Foreign key salah bentuk: '${rc}' bukan kolom ${parent.name}.`);
        const keyed = parent.constraints.some((c) => (c.kind === 'pk' || c.kind === 'unique') && c.cols[0].toLowerCase() === rc.toLowerCase());
        if (!keyed) throw E(`Foreign key is incorrectly formed: ${parent.name}.${rc} must be a PRIMARY KEY or UNIQUE.`, `Foreign key salah bentuk: ${parent.name}.${rc} harus PRIMARY KEY atau UNIQUE.`);
        const child = findCol(tb, con.cols[k]);
        if (baseType(child.type) !== baseType(p.type)) throw E(`Foreign key is incorrectly formed (errno 150): ${tb.name}.${child.name} is ${child.type} but ${parent.name}.${p.name} is ${p.type}. The types must match.`,
          `Foreign key salah bentuk (errno 150): ${tb.name}.${child.name} bertipe ${child.type} tetapi ${parent.name}.${p.name} bertipe ${p.type}. Tipenya harus sama.`);
        con.refCols[k] = p.name;
      });
      if (!con.name) con.name = tb.name.toLowerCase() + '_ibfk_' + (tb.constraints.filter((c) => c.kind === 'fk').length + 1);
      if (orphans(db, tb.name, con)) throw E(`Cannot add or update a child row: a foreign key constraint fails (${con.name}). Some existing values are not in ${con.ref}.`,
        `Tidak bisa menambah/mengubah baris anak: foreign key gagal (${con.name}). Ada nilai yang tidak ada di ${con.ref}.`);
    }
    tb.constraints.push(con);
    if (con.kind === 'pk') rebuild(db, tb, tb.name, identity(tb));
  }

  const identity = (tb) => Object.fromEntries(tb.columns.map((c) => [c.name.toLowerCase(), q(c.name)]));

  function orphans(db, table, fk) {
    const cond = fk.cols.map((c, k) => `p.${q(fk.refCols[k])} = c.${q(c)}`).join(' AND ');
    const notNull = fk.cols.map((c) => `c.${q(c)} IS NOT NULL`).join(' AND ');
    return db.exec(`SELECT 1 FROM ${q(table)} c WHERE ${notNull} AND NOT EXISTS (SELECT 1 FROM ${q(fk.ref)} p WHERE ${cond}) LIMIT 1`).length > 0;
  }

  // ON DELETE CASCADE / SET NULL: remove or clear child rows whose parent is gone, until nothing changes.
  function cascadeDeletes(db, meta) {
    for (let changed = true, guard = 0; changed && guard < 20; guard++) {
      changed = false;
      Object.values(meta).forEach((tb) => tb.constraints.filter((c) => c.kind === 'fk' && (c.onDelete === 'CASCADE' || c.onDelete === 'SET NULL')).forEach((fk) => {
        if (!orphans(db, tb.name, fk)) return;
        const cond = fk.cols.map((c, k) => `p.${q(fk.refCols[k])} = ${q(tb.name)}.${q(c)}`).join(' AND ');
        const notNull = fk.cols.map((c) => `${q(tb.name)}.${q(c)} IS NOT NULL`).join(' AND ');
        const orphan = `${notNull} AND NOT EXISTS (SELECT 1 FROM ${q(fk.ref)} p WHERE ${cond})`;
        if (fk.onDelete === 'CASCADE') db.run(`DELETE FROM ${q(tb.name)} WHERE ${orphan}`);
        else db.run(`UPDATE ${q(tb.name)} SET ${fk.cols.map((c) => q(c) + ' = NULL').join(', ')} WHERE ${orphan}`);
        changed = true;
      }));
    }
  }

  function checkForeignKeys(db, meta, verb) {
    Object.values(meta).forEach((tb) => tb.constraints.filter((c) => c.kind === 'fk').forEach((fk) => {
      if (!orphans(db, tb.name, fk)) return;
      if (verb === 'DELETE' || verb === 'UPDATE-PARENT')
        throw E(`Cannot delete or update a parent row: a foreign key constraint fails (${tb.name}, CONSTRAINT ${fk.name}). Delete or change the rows in ${tb.name} first.`,
          `Tidak bisa menghapus/mengubah baris induk: foreign key gagal (${tb.name}, CONSTRAINT ${fk.name}). Hapus atau ubah dulu baris di ${tb.name}.`);
      throw E(`Cannot add or update a child row: a foreign key constraint fails (${tb.name}, CONSTRAINT ${fk.name}).`,
        `Tidak bisa menambah/mengubah baris anak: foreign key gagal (${tb.name}, CONSTRAINT ${fk.name}).`);
    }));
  }

  /* ---- ALTER TABLE ---- */
  const SPEC_WORDS = ['ADD', 'DROP', 'MODIFY', 'CHANGE', 'ALTER', 'RENAME'];

  function alterTable(db, meta, toks, ctx) {
    let i = up(toks[1]) === 'IGNORE' ? 3 : 2;
    const tb = needTable(meta, nameOf(toks[i]));
    const specs = splitTop(toks.slice(i + 1), (t) => t.v === ',');
    if (!specs.length || !specs[0].length) throw E('ALTER TABLE needs a change: ADD, MODIFY, CHANGE, DROP ...', 'ALTER TABLE butuh perubahan: ADD, MODIFY, CHANGE, DROP ...');
    specs.forEach((s, k) => {
      if (!SPEC_WORDS.includes(up(s[0]))) {
        if (k > 0 && up(specs[0][0]) === 'ADD') throw E(`Each change needs its own keyword: write ', ADD ${s[0] ? s[0].v : ''} ...' (or put the columns in brackets: ADD (a INT, b INT)).`,
          `Setiap perubahan butuh kata kuncinya sendiri: tulis ', ADD ${s[0] ? s[0].v : ''} ...' (atau taruh kolom di dalam kurung: ADD (a INT, b INT)).`);
        throw E(`'${s[0] ? s[0].v : ''}' is not an ALTER TABLE action. Use ADD, MODIFY, CHANGE, DROP or ALTER COLUMN.`, `'${s[0] ? s[0].v : ''}' bukan aksi ALTER TABLE. Gunakan ADD, MODIFY, CHANGE, DROP, atau ALTER COLUMN.`);
      }
    });
    const kinds = specs.map((s) => (up(s[0]) === 'ADD' && ['CONSTRAINT', 'CHECK', 'PRIMARY', 'FOREIGN', 'UNIQUE'].includes(up(s[1])) ? 'constraint' : up(s[0]) === 'ADD' ? 'column' : 'other'));
    if (kinds.includes('constraint') && kinds.includes('column')) ctx.warn('combined');
    specs.forEach((s) => alterSpec(db, meta, tb, s, ctx));
  }

  function alterSpec(db, meta, tb, s, ctx) {
    const act = up(s[0]);
    let rest = s.slice(1);
    const copy = identity(tb);
    const oldName = tb.name;
    if (act === 'ADD') {
      if (['CONSTRAINT', 'CHECK', 'PRIMARY', 'FOREIGN', 'UNIQUE'].includes(up(rest[0]))) return addConstraint(db, meta, tb, parseConstraint(rest, ctx), ctx);
      if (['INDEX', 'KEY'].includes(up(rest[0]))) return;
      if (up(rest[0]) === 'COLUMN') rest = rest.slice(1);
      const defs = rest[0] && rest[0].v === '(' ? splitTop(rest.slice(1, matchParen(rest, 0)), (t) => t.v === ',') : [rest];
      const pending = [];
      defs.forEach((d) => {
        const { col, extra } = parseColumn(d, ctx);
        if (findCol(tb, col.name)) throw E(`Duplicate column name '${col.name}'.`, `Nama kolom '${col.name}' sudah ada.`);
        const fill = col.dflt != null ? col.dflt : col.notnull ? (isNumeric(col.type) ? '0' : baseType(col.type) === 'DATE' ? "'0000-00-00'" : "''") : 'NULL';
        copy[col.name.toLowerCase()] = fill;
        place(tb, col, col.position);
        delete col.position;
        pending.push(...extra);
      });
      rebuild(db, tb, oldName, copy);
      pending.forEach((c) => addConstraint(db, meta, tb, c, ctx));
      return;
    }
    if (act === 'DROP') {
      const w = up(rest[0]);
      if (w === 'CHECK') throw E('MariaDB removes a check with DROP CONSTRAINT name (DROP CHECK is MySQL 8).', 'MariaDB menghapus check dengan DROP CONSTRAINT nama (DROP CHECK adalah MySQL 8).');
      if (w === 'PRIMARY') {
        const k = tb.constraints.findIndex((c) => c.kind === 'pk');
        if (k < 0) throw E("Can't DROP PRIMARY KEY: the table has none.", 'Tidak bisa DROP PRIMARY KEY: tabel tidak punya.');
        tb.constraints.splice(k, 1);
        return rebuild(db, tb, oldName, copy);
      }
      if (['CONSTRAINT', 'FOREIGN', 'INDEX', 'KEY'].includes(w)) {
        const n = nameOf(rest[w === 'FOREIGN' ? 2 : 1]);
        const k = tb.constraints.findIndex((c) => c.name && c.name.toLowerCase() === n.toLowerCase() && (w !== 'FOREIGN' || c.kind === 'fk'));
        if (k < 0) throw E(`Can't DROP '${n}'; check that it exists.`, `Tidak bisa DROP '${n}'; pastikan namanya ada.`);
        tb.constraints.splice(k, 1);
        return;
      }
      const n = nameOf(rest[w === 'COLUMN' ? 1 : 0]);
      const col = findCol(tb, n);
      if (!col) throw E(`Can't DROP COLUMN '${n}'; check that the column exists.`, `Tidak bisa DROP COLUMN '${n}'; pastikan kolomnya ada.`);
      if (tb.columns.length === 1) throw E("You can't delete all columns with ALTER TABLE; use DROP TABLE instead.", 'Tidak bisa menghapus semua kolom dengan ALTER TABLE.');
      tb.columns = tb.columns.filter((c) => c !== col);
      tb.constraints = tb.constraints.filter((c) => !(c.cols || []).some((x) => x.toLowerCase() === col.name.toLowerCase()));
      delete copy[col.name.toLowerCase()];
      return rebuild(db, tb, oldName, copy);
    }
    if (act === 'MODIFY' || act === 'CHANGE') {
      if (up(rest[0]) === 'COLUMN') rest = rest.slice(1);
      const oldCol = findCol(tb, nameOf(rest[0]));
      if (!oldCol) throw E(`Unknown column '${nameOf(rest[0])}' in ${tb.name}.`, `Kolom '${nameOf(rest[0])}' tidak ada di ${tb.name}.`);
      if (act === 'CHANGE') rest = rest.slice(1);
      const { col, extra } = parseColumn(rest, ctx);
      if (act === 'CHANGE' && col.name.toLowerCase() !== oldCol.name.toLowerCase() && findCol(tb, col.name)) throw E(`Duplicate column name '${col.name}'.`, `Nama kolom '${col.name}' sudah ada.`);
      if (tb.constraints.some((c) => c.kind === 'pk' && c.cols.some((x) => x.toLowerCase() === oldCol.name.toLowerCase()))) col.notnull = true;
      const idx = tb.columns.indexOf(oldCol);
      const src = copy[oldCol.name.toLowerCase()];
      delete copy[oldCol.name.toLowerCase()];
      copy[col.name.toLowerCase()] = src;
      tb.constraints.forEach((c) => {
        ['cols', 'refCols'].forEach((key) => { if (c[key]) c[key] = c[key].map((x) => (x.toLowerCase() === oldCol.name.toLowerCase() ? col.name : x)); });
      });
      place(tb, col, col.position, idx);
      delete col.position;
      rebuild(db, tb, oldName, copy);
      extra.forEach((c) => addConstraint(db, meta, tb, c, ctx));
      return;
    }
    if (act === 'ALTER') {
      if (up(rest[0]) === 'COLUMN') rest = rest.slice(1);
      const col = findCol(tb, nameOf(rest[0]));
      if (!col) throw E(`Unknown column '${nameOf(rest[0])}'.`, `Kolom '${nameOf(rest[0])}' tidak dikenal.`);
      if (up(rest[1]) === 'SET' && up(rest[2]) === 'DEFAULT') col.dflt = rest[3].v === '-' ? '-' + rest[4].v : rest[3].v;
      else if (up(rest[1]) === 'DROP' && up(rest[2]) === 'DEFAULT') col.dflt = null;
      else throw E('To change a data type MariaDB uses MODIFY column new_type (ALTER COLUMN is only for SET/DROP DEFAULT).',
        'Untuk mengubah tipe data MariaDB memakai MODIFY kolom tipe_baru (ALTER COLUMN hanya untuk SET/DROP DEFAULT).');
      return rebuild(db, tb, oldName, copy);
    }
    if (act === 'RENAME') {
      if (up(rest[0]) === 'COLUMN') throw E('RENAME COLUMN is not supported by older MariaDB versions. Use CHANGE old_name new_name data_type.',
        'RENAME COLUMN tidak didukung MariaDB versi lama. Gunakan CHANGE nama_lama nama_baru tipe_data.');
      const n = nameOf(rest[['TO', 'AS'].includes(up(rest[0])) ? 1 : 0]);
      if (findTable(meta, n)) throw E(`Table '${n}' already exists.`, `Tabel '${n}' sudah ada.`);
      db.run(`ALTER TABLE ${q(tb.name)} RENAME TO ${q(n)}`);
      delete meta[tb.name];
      Object.values(meta).forEach((t) => t.constraints.forEach((c) => { if (c.ref === tb.name) c.ref = n; }));
      tb.name = n;
      meta[n] = tb;
    }
  }

  /* ======================= UPDATE / DELETE ======================= */
  // Split "A a JOIN B b ON ... , C" into items with their ON conditions.
  function parseRefs(toks) {
    const items = [];
    let cur = { toks: [], on: null, join: null };
    let d = 0;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], w = up(t);
      if (t.v === '(' && t.t === 'op') d++;
      if (t.v === ')' && t.t === 'op') d--;
      if (d === 0 && (w === ',' || w === 'JOIN' || ['INNER', 'CROSS', 'LEFT', 'RIGHT', 'STRAIGHT_JOIN'].includes(w))) {
        if (['LEFT', 'RIGHT'].includes(w)) cur.outer = true;
        if (w === ',' || w === 'JOIN' || w === 'STRAIGHT_JOIN') { items.push(cur); cur = { toks: [], on: null, outer: up(toks[i - 1]) === 'OUTER' || ['LEFT', 'RIGHT'].includes(up(toks[i - 1])) || ['LEFT', 'RIGHT'].includes(up(toks[i - 2])) }; }
        continue;
      }
      if (d === 0 && w === 'OUTER') continue;
      if (d === 0 && w === 'ON') { cur.on = []; continue; }
      if (d === 0 && w === 'USING') throw E('JOIN ... USING is not supported in DBForge here. Write JOIN ... ON a.col = b.col.', 'JOIN ... USING belum didukung di sini. Tulis JOIN ... ON a.kolom = b.kolom.');
      (cur.on || cur.toks).push(t);
    }
    items.push(cur);
    return items.map((it) => {
      const t = it.toks;
      let table = null, alias;
      if (t[0] && t[0].v === '(') {
        const c = matchParen(t, 0);
        alias = nameOf(t[up(t[c + 1]) === 'AS' ? c + 2 : c + 1]);
      } else {
        table = nameOf(t[0]);
        alias = t.length > 1 ? nameOf(t[up(t[1]) === 'AS' ? 2 : 1]) : table;
      }
      return { ...it, table, alias };
    });
  }

  // MariaDB error 1093: the target table cannot be read in a subquery (except inside a derived table).
  function sameTableSubquery(toks, target, verb) {
    const stack = [];
    toks.forEach((t, i) => {
      if (t.v === '(' && t.t === 'op') stack.push(i);
      if (t.v === ')' && t.t === 'op') stack.pop();
      if (stack.length && ['FROM', 'JOIN'].includes(up(toks[i - 1])) && isName(t) && nameOf(t).toLowerCase() === target.toLowerCase()) {
        const open = stack[stack.length - 1];
        const derived = ['FROM', 'JOIN'].includes(up(toks[open - 1])) || toks[open - 1].v === ',';
        if (!derived) throw E(`Error 1093: You can't specify target table '${target}' for ${verb.toLowerCase()} in FROM clause. Wrap that subquery in a derived table: (SELECT ... FROM (SELECT ... FROM ${target}) AS x).`,
          `Error 1093: tabel tujuan '${target}' tidak boleh dibaca di subquery saat ${verb}. Bungkus subquery-nya dalam tabel turunan: (SELECT ... FROM (SELECT ... FROM ${target}) AS x).`);
      }
    });
  }

  function stripQualifier(assign) {
    // a.col = expr  ->  col = expr
    if (assign[1] && assign[1].v === '.' && assign[3] && assign[3].v === '=') return assign.slice(2);
    return assign;
  }

  function updateStmt(db, meta, toks, ctx) {
    const set = findTop(toks, (t) => up(t) === 'SET');
    if (set < 0) throw E('UPDATE needs SET column = value.', 'UPDATE butuh SET kolom = nilai.');
    const refs = parseRefs(toks.slice(1, set));
    const where = findTop(toks, (t) => up(t) === 'WHERE', set);
    const tail = findTop(toks, (t) => ['ORDER', 'LIMIT'].includes(up(t)), set);
    const setEnd = [where, tail].filter((x) => x >= 0).sort((a, b) => a - b)[0];
    const assigns = splitTop(toks.slice(set + 1, setEnd >= 0 ? setEnd : toks.length), (t) => t.v === ',');
    const whereToks = where >= 0 ? toks.slice(where + 1, tail >= 0 && tail > where ? tail : toks.length) : null;
    const tailToks = tail >= 0 ? toks.slice(tail) : [];
    refs.forEach((r) => { if (r.table) needTable(meta, r.table); });

    if (refs.length === 1) {
      const r = refs[0];
      const tb = needTable(meta, r.table);
      sameTableSubquery(toks, tb.name, 'UPDATE');
      const head = `UPDATE ${q(tb.name)}${r.alias !== r.table ? ' AS ' + q(r.alias) : ''} SET ${assigns.map((a) => join(fragment(stripQualifier(a), ctx))).join(', ')}`;
      let w = whereToks ? ' WHERE ' + join(fragment(whereToks, ctx)) : '';
      if (tailToks.length) w = ` WHERE rowid IN (SELECT rowid FROM ${q(tb.name)}${r.alias !== r.table ? ' AS ' + q(r.alias) : ''}${w} ${join(fragment(tailToks, ctx))})`;
      db.run(head + w);
      return tb.name;
    }
    if (tailToks.length) throw E('ORDER BY / LIMIT cannot be used in a multiple-table UPDATE.', 'ORDER BY / LIMIT tidak bisa dipakai pada UPDATE banyak tabel.');
    if (refs.some((r) => r.outer)) throw E('LEFT/RIGHT JOIN in UPDATE is not supported in DBForge; use JOIN or a subquery.', 'LEFT/RIGHT JOIN pada UPDATE belum didukung; pakai JOIN atau subquery.');
    // Which table is being changed? The one owning the SET columns.
    const owner = (a) => {
      if (a[1] && a[1].v === '.') return refs.find((r) => r.alias.toLowerCase() === nameOf(a[0]).toLowerCase());
      const col = nameOf(a[0]).toLowerCase();
      return refs.find((r) => r.table && findCol(findTable(meta, r.table), col));
    };
    const targets = [...new Set(assigns.map(owner))];
    if (targets.length !== 1 || !targets[0] || !targets[0].table) throw E('DBForge can update one table per UPDATE. Put the changed columns of a single table in SET.', 'DBForge hanya bisa mengubah satu tabel per UPDATE. Isi SET dengan kolom dari satu tabel saja.');
    const target = targets[0];
    const others = refs.filter((r) => r !== target);
    const conds = refs.filter((r) => r.on).map((r) => '(' + join(fragment(r.on, ctx)) + ')');
    if (whereToks) conds.push('(' + join(fragment(whereToks, ctx)) + ')');
    const from = others.map((r) => join(fragment(r.toks, ctx))).join(', ');
    db.run(`UPDATE ${q(target.table)}${target.alias !== target.table ? ' AS ' + q(target.alias) : ''} SET ${assigns.map((a) => join(fragment(stripQualifier(a), ctx))).join(', ')} FROM ${from}${conds.length ? ' WHERE ' + conds.join(' AND ') : ''}`);
    return target.table;
  }

  function deleteStmt(db, meta, toks, ctx) {
    const from = findTop(toks, (t) => up(t) === 'FROM');
    if (from < 0) throw E('MariaDB needs DELETE FROM table_name WHERE ...', 'MariaDB butuh DELETE FROM nama_tabel WHERE ...');
    const targets = splitTop(toks.slice(1, from), (t) => t.v === ',').filter((x) => x.length);
    const where = findTop(toks, (t) => up(t) === 'WHERE', from);
    const tail = findTop(toks, (t) => ['ORDER', 'LIMIT'].includes(up(t)), from);
    const refToks = toks.slice(from + 1, [where, tail].filter((x) => x >= 0).sort((a, b) => a - b)[0] ?? toks.length);
    const whereToks = where >= 0 ? toks.slice(where + 1, tail > where ? tail : toks.length) : null;
    const tailToks = tail >= 0 ? toks.slice(tail) : [];

    if (!targets.length) {
      // Single-table DELETE FROM t WHERE ...
      if (refToks.length > 1) throw E(`DELETE FROM ${refToks[0].v} cannot have an alias or JOIN here. Write DELETE alias FROM table alias JOIN ... for a multiple-table delete.`,
        `DELETE FROM ${refToks[0].v} tidak boleh memakai alias atau JOIN di sini. Tulis DELETE alias FROM tabel alias JOIN ... untuk delete banyak tabel.`);
      const tb = needTable(meta, nameOf(refToks[0]));
      sameTableSubquery(toks, tb.name, 'DELETE');
      let w = whereToks ? ' WHERE ' + join(fragment(whereToks, ctx)) : '';
      if (tailToks.length) w = ` WHERE rowid IN (SELECT rowid FROM ${q(tb.name)}${w} ${join(fragment(tailToks, ctx))})`;
      db.run(`DELETE FROM ${q(tb.name)}${w}`);
      return [tb.name];
    }
    // Multiple-table: DELETE a FROM A a JOIN B b ON ... WHERE ...
    const refs = parseRefs(refToks);
    const done = [];
    targets.forEach((tg) => {
      const n = nameOf(tg[0]).toLowerCase();
      const r = refs.find((x) => x.alias.toLowerCase() === n) || refs.find((x) => x.table && x.table.toLowerCase() === n);
      if (!r || !r.table) throw E(`Unknown table '${nameOf(tg[0])}' in multi-table DELETE.`, `Tabel '${nameOf(tg[0])}' tidak dikenal pada DELETE banyak tabel.`);
      const tb = needTable(meta, r.table);
      const sub = `SELECT ${q(r.alias)}.rowid FROM ${join(fragment(refToks, ctx))}${whereToks ? ' WHERE ' + join(fragment(whereToks, ctx)) : ''}`;
      done.push({ tb, ids: (db.exec(sub)[0] || { values: [] }).values.map((v) => v[0]) });
    });
    done.forEach(({ tb, ids }) => { if (ids.length) db.run(`DELETE FROM ${q(tb.name)} WHERE rowid IN (${ids.join(',')})`); });
    return done.map((x) => x.tb.name);
  }

  /* ======================= running ======================= */
  function query(db, sql) {
    const st = db.prepare(sql);
    try {
      const columns = st.getColumnNames();
      const rows = [];
      while (st.step()) rows.push(st.get());
      return { columns, rows };
    } finally { st.free(); }
  }

  function allColumns(meta) {
    const s = new Set();
    Object.values(meta).forEach((t) => t.columns.forEach((c) => s.add(c.name.toLowerCase())));
    return s;
  }

  function runStatement(db, meta, toks, out, ctx) {
    const verb = up(toks[0]);
    if (verb === 'SELECT' || verb === '(' || verb === 'WITH') {
      whereAlias(toks, allColumns(meta));
      out.result = query(db, join(rewrite(toks, ctx)));
      return;
    }
    if (verb === 'CREATE') {
      let i = 1;
      let replace = false;
      if (up(toks[1]) === 'OR' && up(toks[2]) === 'REPLACE') { replace = true; i = 3; }
      while (['ALGORITHM', 'DEFINER', 'SQL'].includes(up(toks[i]))) i += up(toks[i]) === 'SQL' ? 3 : 3;
      if (up(toks[i]) !== 'VIEW') {
        if (up(toks[i]) === 'TABLE') throw E('This practice uses the existing tables. CREATE TABLE is not part of these exercises.', 'Latihan ini memakai tabel yang sudah ada. CREATE TABLE tidak termasuk latihan ini.');
        throw E('Write CREATE VIEW view_name AS SELECT ...', 'Tulis CREATE VIEW nama_view AS SELECT ...');
      }
      const name = nameOf(toks[i + 1]);
      const as = findTop(toks, (t) => up(t) === 'AS', i + 2);
      if (as < 0 || !['SELECT', '('].includes(up(toks[as + 1]))) throw E('CREATE VIEW needs AS before the SELECT.', 'CREATE VIEW butuh AS sebelum SELECT.');
      const body = toks.slice(as + 1);
      if (body.some((t, k) => ['FROM', 'JOIN'].includes(up(t)) && body[k + 1] && body[k + 1].v === '(' && up(body[k + 2]) === 'SELECT'))
        throw E("Older MariaDB versions don't allow a subquery in the FROM clause of a view. Use a subquery in WHERE/HAVING instead.",
          'MariaDB versi lama tidak mengizinkan subquery di FROM pada view. Pakai subquery di WHERE/HAVING.');
      const exists = db.exec(`SELECT 1 FROM sqlite_master WHERE type IN ('view','table') AND name = '${name.replace(/'/g, "''")}' COLLATE NOCASE`).length;
      if (exists && !replace) throw E(`Table '${name}' already exists.`, `Tabel '${name}' sudah ada.`);
      if (exists) db.run(`DROP VIEW ${q(name)}`);
      whereAlias(body, allColumns(meta));
      const cols = toks[i + 2] && toks[i + 2].v === '(' ? join(toks.slice(i + 2, as)) : '';
      db.run(`CREATE VIEW ${q(name)} ${cols} AS ${join(rewrite(body, ctx))}`);
      const res = query(db, `SELECT * FROM ${q(name)} LIMIT 0`);
      const seen = new Set();
      res.columns.forEach((c) => {
        if (seen.has(c.toLowerCase())) throw E(`Duplicate column name '${c}' in the view. Give each column a different alias.`, `Nama kolom '${c}' ganda di view. Beri alias yang berbeda.`);
        seen.add(c.toLowerCase());
      });
      out.views.push(name);
      return;
    }
    if (verb === 'DROP') {
      if (up(toks[1]) !== 'VIEW') throw E('Only DROP VIEW is allowed in these exercises.', 'Hanya DROP VIEW yang boleh di latihan ini.');
      const ifx = up(toks[2]) === 'IF';
      db.run(`DROP VIEW ${ifx ? 'IF EXISTS ' : ''}${q(nameOf(toks[ifx ? 4 : 2]))}`);
      return;
    }
    if (verb === 'ALTER') {
      if (up(toks[1]) !== 'TABLE' && !(up(toks[1]) === 'IGNORE' && up(toks[2]) === 'TABLE')) throw E('Write ALTER TABLE table_name ...', 'Tulis ALTER TABLE nama_tabel ...');
      return alterTable(db, meta, toks, ctx);
    }
    if (verb === 'UPDATE') {
      const table = updateStmt(db, meta, toks, ctx);
      const parent = Object.values(meta).some((t) => t.constraints.some((c) => c.kind === 'fk' && c.ref === table));
      return checkForeignKeys(db, meta, parent ? 'UPDATE-PARENT' : 'UPDATE');
    }
    if (verb === 'DELETE') {
      deleteStmt(db, meta, toks, ctx);
      cascadeDeletes(db, meta);
      return checkForeignKeys(db, meta, 'DELETE');
    }
    if (verb === 'INSERT') {
      db.run(join(rewrite(toks, ctx)));
      return checkForeignKeys(db, meta, 'INSERT');
    }
    throw E(`'${toks[0].v}' is not a statement used here. Start with SELECT, CREATE VIEW, ALTER TABLE, UPDATE or DELETE.`,
      `'${toks[0].v}' bukan perintah yang dipakai di sini. Mulai dengan SELECT, CREATE VIEW, ALTER TABLE, UPDATE, atau DELETE.`);
  }

  /* ======================= MariaDB functions ======================= */
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function toDate(v) {
    if (v == null) return null;
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(String(v));
    if (!m || +m[2] === 0) return null;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
  }
  const ymd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const today = () => ymd(new Date());
  function fmtDate(v, f) {
    const d = toDate(v);
    if (!d || f == null) return null;
    const map = {
      d: pad(d.getUTCDate()), e: d.getUTCDate(), m: pad(d.getUTCMonth() + 1), c: d.getUTCMonth() + 1, Y: d.getUTCFullYear(), y: String(d.getUTCFullYear()).slice(2),
      M: MONTHS[d.getUTCMonth()], b: MONTHS[d.getUTCMonth()].slice(0, 3), W: DAYS[d.getUTCDay()], a: DAYS[d.getUTCDay()].slice(0, 3),
      H: pad(d.getUTCHours()), h: pad(d.getUTCHours() % 12 || 12), i: pad(d.getUTCMinutes()), s: pad(d.getUTCSeconds()), S: pad(d.getUTCSeconds()),
      p: d.getUTCHours() < 12 ? 'AM' : 'PM', j: pad(Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1, 3), w: d.getUTCDay(), '%': '%'
    };
    return String(f).replace(/%(.)/g, (m, k) => (map[k] != null ? map[k] : k));
  }
  function diff(unit, a, b) {
    const x = toDate(a), y = toDate(b);
    if (!x || !y) return null;
    const u = String(unit).toUpperCase();
    if (u === 'YEAR' || u === 'MONTH' || u === 'QUARTER') {
      let months = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
      const rest = (d) => d.getUTCDate() * 864e5 + (d - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
      if (months > 0 && rest(y) < rest(x)) months--;
      if (months < 0 && rest(y) > rest(x)) months++;
      return u === 'YEAR' ? Math.trunc(months / 12) : u === 'QUARTER' ? Math.trunc(months / 3) : months;
    }
    const ms = { WEEK: 6048e5, DAY: 864e5, HOUR: 36e5, MINUTE: 6e4, SECOND: 1e3 }[u];
    if (!ms) throw new Error('unsupported unit ' + unit);
    return Math.trunc((y - x) / ms);
  }
  function addDate(v, n, unit) {
    const d = toDate(v);
    if (!d || n == null) return null;
    const u = String(unit).toUpperCase();
    if (u === 'YEAR') d.setUTCFullYear(d.getUTCFullYear() + n);
    else if (u === 'MONTH') d.setUTCMonth(d.getUTCMonth() + n);
    else if (u === 'WEEK') d.setUTCDate(d.getUTCDate() + 7 * n);
    else d.setUTCDate(d.getUTCDate() + n);
    return ymd(d);
  }
  // Wrap f so any NULL argument gives NULL, keeping f's argument count.
  const nul = (f) => {
    const w = (...a) => (a.some((x) => x == null) ? null : f(...a));
    Object.defineProperty(w, 'length', { value: f.length });
    return w;
  };

  function registerFunctions(db) {
    const fn = (name, impl, arities) => (arities || [impl.length]).forEach((n) => {
      const f = (...a) => impl(...a);
      Object.defineProperty(f, 'length', { value: n });
      db.create_function(name, f);
    });
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    fn('MDB_CONCAT', (...a) => (a.some((x) => x == null) ? null : a.map((x) => (typeof x === 'number' && !Number.isInteger(x) ? +x.toFixed(4) : x)).join('')), range(1, 12));
    fn('GREATEST', (...a) => (a.some((x) => x == null) ? null : a.reduce((m, x) => (x > m ? x : m))), range(2, 8));
    fn('LEAST', (...a) => (a.some((x) => x == null) ? null : a.reduce((m, x) => (x < m ? x : m))), range(2, 8));
    fn('LOCATE', (sub, s, p) => (sub == null || s == null ? null : String(s).toLowerCase().indexOf(String(sub).toLowerCase(), (p || 1) - 1) + 1), [2, 3]);
    fn('STR_LEFT', nul((s, n) => String(s).slice(0, Math.max(0, n))));
    fn('STR_RIGHT', nul((s, n) => (n <= 0 ? '' : String(s).slice(-n))));
    fn('MDB_ISNULL', (x) => (x == null ? 1 : 0));
    fn('CHAR_LENGTH', nul((s) => [...String(s)].length));
    fn('SUBSTRING_INDEX', nul((s, d, n) => {
      const parts = String(s).split(String(d));
      return n > 0 ? parts.slice(0, n).join(d) : n < 0 ? parts.slice(n).join(d) : '';
    }));
    fn('LPAD', nul((s, n, p) => { s = String(s); return s.length >= n ? s.slice(0, n) : (String(p).repeat(n) + s).slice(-n); }));
    fn('RPAD', nul((s, n, p) => { s = String(s); return s.length >= n ? s.slice(0, n) : (s + String(p).repeat(n)).slice(0, n); }));
    fn('REVERSE', nul((s) => [...String(s)].reverse().join('')));
    fn('REPEAT', nul((s, n) => String(s).repeat(Math.max(0, n))));
    fn('FORMAT', nul((x, d) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })));
    fn('FLOOR', nul((x) => Math.floor(x)));
    fn('CEIL', nul((x) => Math.ceil(x)));
    fn('TRUNCATE', nul((x, d) => Math.trunc(x * 10 ** d) / 10 ** d));
    fn('MOD', nul((a, b) => (b === 0 ? null : a % b)));
    fn('POWER', nul((a, b) => a ** b));
    fn('SQRT', nul((a) => (a < 0 ? null : Math.sqrt(a))));
    fn('YEAR', (v) => { const d = toDate(v); return d && d.getUTCFullYear(); });
    fn('MONTH', (v) => { const d = toDate(v); return d && d.getUTCMonth() + 1; });
    fn('DAY', (v) => { const d = toDate(v); return d && d.getUTCDate(); });
    fn('QUARTER', (v) => { const d = toDate(v); return d && Math.floor(d.getUTCMonth() / 3) + 1; });
    fn('DAYNAME', (v) => { const d = toDate(v); return d && DAYS[d.getUTCDay()]; });
    fn('MONTHNAME', (v) => { const d = toDate(v); return d && MONTHS[d.getUTCMonth()]; });
    fn('DAYOFWEEK', (v) => { const d = toDate(v); return d && d.getUTCDay() + 1; });
    fn('WEEKDAY', (v) => { const d = toDate(v); return d && (d.getUTCDay() + 6) % 7; });
    fn('CURDATE', () => today());
    fn('NOW', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
    fn('DATEDIFF', (a, b) => { const x = toDate(a), y = toDate(b); return x && y ? Math.round((Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()) - Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate())) / 864e5) : null; });
    fn('TIMESTAMPDIFF', (u, a, b) => diff(u, a, b));
    fn('MDB_DATE_ADD', (v, n, u) => addDate(v, n, u));
    fn('DATE_FORMAT', (v, f) => fmtDate(v, f));
    fn('MDB_EXTRACT', (u, v) => { const d = toDate(v); if (!d) return null; return { YEAR: d.getUTCFullYear(), MONTH: d.getUTCMonth() + 1, DAY: d.getUTCDate(), QUARTER: Math.floor(d.getUTCMonth() / 3) + 1 }[u]; });
  }

  function freshDb() {
    const db = new SQL.Database();
    const meta = initialMeta();
    Object.values(meta).forEach((tb) => {
      const data = TABLES()[tb.name];
      rebuildEmpty(db, tb);
      const st = db.prepare(`INSERT INTO ${q(tb.name)} VALUES (${tb.columns.map(() => '?').join(',')})`);
      data.rows.forEach((r) => st.run(r));
      st.free();
    });
    registerFunctions(db);
    db._meta = meta;
    return db;
  }
  function rebuildEmpty(db, tb) {
    const pk = tb.constraints.find((c) => c.kind === 'pk');
    const defs = tb.columns.map((c) => q(c.name) + ' ' + (isNumeric(c.type) ? 'INTEGER' : 'TEXT') + (isText(c.type) ? ' COLLATE NOCASE' : '') + (c.notnull ? ' NOT NULL' : ''));
    if (pk) defs.push('PRIMARY KEY (' + pk.cols.map(q).join(', ') + ')');
    db.run(`CREATE TABLE ${q(tb.name)} (${defs.join(', ')})`);
  }

  const WARN = {
    combined: ['Older MariaDB versions do not run ADD column and ADD CONSTRAINT together in one ALTER TABLE. Split them into two ALTER TABLE statements.',
      'MariaDB versi lama tidak menjalankan ADD kolom dan ADD CONSTRAINT bersamaan dalam satu ALTER TABLE. Pisahkan menjadi dua perintah ALTER TABLE.'],
    plus: ['In MariaDB, + only adds numbers (\'a\' + \'b\' is 0). Join text with CONCAT().', 'Di MariaDB, + hanya menjumlahkan angka (\'a\' + \'b\' hasilnya 0). Gabungkan teks dengan CONCAT().'],
    pipes: ['In MariaDB, || means OR, not joining text. Use CONCAT().', 'Di MariaDB, || berarti OR, bukan menggabungkan teks. Gunakan CONCAT().'],
    inlineRef: ['MariaDB ignores REFERENCES written inside a column definition. Add the foreign key with ADD CONSTRAINT name FOREIGN KEY (...) REFERENCES ...',
      'MariaDB mengabaikan REFERENCES yang ditulis di definisi kolom. Tambahkan foreign key dengan ADD CONSTRAINT nama FOREIGN KEY (...) REFERENCES ...']
  };

  // Runs a script on a fresh database. Caller must close out.db.
  function run(sql) {
    const db = freshDb();
    const out = { db, meta: db._meta, result: null, views: [], verbs: [], words: [], warnings: [] };
    const ctx = { warn: (k) => { if (!out.warnings.includes(k)) out.warnings.push(k); } };
    try {
      const list = statements(tokenize(sql));
      if (!list.length) throw E('Write a query first.', 'Tulis query terlebih dahulu.');
      list.forEach((toks) => {
        out.verbs.push(up(toks[0]));
        out.words.push(...toks.map((t) => (t.t === 'word' ? t.v.toUpperCase() : t.t === 'op' ? t.v : '')).filter(Boolean));
        try { runStatement(db, db._meta, toks, out, ctx); }
        catch (e) {
          if (e instanceof SqlError) throw e;
          throw translate(e);
        }
      });
      return out;
    } catch (e) {
      db.close();
      throw e;
    }
  }

  // Turn SQLite messages into MariaDB-style messages.
  function translate(e) {
    const m = e.message || String(e);
    let r;
    if ((r = /no such column: (.+)/.exec(m))) return E(`Unknown column '${r[1]}'.`, `Kolom '${r[1]}' tidak dikenal.`);
    if ((r = /no such table: (.+)/.exec(m))) return E(`Table '${r[1].replace(/^main\./, '')}' doesn't exist.`, `Tabel '${r[1].replace(/^main\./, '')}' tidak ada.`);
    if ((r = /no such function: (.+)/.exec(m))) return E(`FUNCTION ${r[1]} does not exist in MariaDB (or is not supported in DBForge).`, `FUNCTION ${r[1]} tidak ada di MariaDB (atau belum didukung DBForge).`);
    if ((r = /near "(.+?)": syntax error/.exec(m))) return E(`You have an error in your SQL syntax near '${r[1]}'.`, `Ada kesalahan sintaks SQL di dekat '${r[1]}'.`);
    if (/incomplete input/.test(m)) return E('The query ends too early. Check for a missing bracket or condition.', 'Query berakhir terlalu cepat. Periksa kurung atau kondisi yang kurang.');
    if ((r = /ambiguous column name: (.+)/.exec(m))) return E(`Column '${r[1]}' is ambiguous: it exists in more than one table. Prefix it, e.g. t.${r[1]}.`, `Kolom '${r[1]}' ambigu: ada di lebih dari satu tabel. Tambahkan awalan, contoh t.${r[1]}.`);
    if (/UNIQUE constraint failed/.test(m)) return E('Duplicate entry for the PRIMARY KEY.', 'Data duplikat pada PRIMARY KEY.');
    if (/NOT NULL constraint failed: (.+)/.test(m)) return E(`Column '${m.split(': ').pop()}' cannot be NULL.`, `Kolom '${m.split(': ').pop()}' tidak boleh NULL.`);
    if (/SELECTs to the left and right of UNION do not have the same number of result columns/.test(m)) return E('The used SELECT statements have a different number of columns.', 'SELECT yang digabung memiliki jumlah kolom yang berbeda.');
    if (/misuse of aggregate/.test(m)) return E('Invalid use of group function: aggregates like SUM/COUNT belong in SELECT or HAVING, not WHERE.', 'Penggunaan fungsi grup tidak valid: SUM/COUNT dipakai di SELECT atau HAVING, bukan WHERE.');
    if (/wrong number of arguments to function (\w+)/.test(m)) { const f = /function (\w+)/.exec(m)[1].replace(/^(MDB_|STR_)/, ''); return E(`Incorrect parameter count in the call to ${f}.`, `Jumlah parameter salah saat memanggil ${f}.`); }
    return E(m, m);
  }

  /* ---- CHECK equivalence: same verdict on many probe values ---- */
  function sameCheck(table, exprA, exprB) {
    if (exprA.replace(/\s+/g, '').toLowerCase() === exprB.replace(/\s+/g, '').toLowerCase()) return true;
    const db = new SQL.Database();
    try {
      registerFunctions(db);
      const cols = table.columns;
      db.run(`CREATE TABLE ${q(table.name)} (${cols.map((c) => q(c.name) + (isText(c.type) ? ' TEXT COLLATE NOCASE' : '')).join(', ')})`);
      const base = (TABLES()[table.name] && TABLES()[table.name].rows[0]) || [];
      const origCols = TABLES()[table.name] ? TABLES()[table.name].columns.map((c) => c[0].toLowerCase()) : [];
      const row0 = cols.map((c) => { const k = origCols.indexOf(c.name.toLowerCase()); return k >= 0 ? base[k] : null; });
      const values = new Set([0, 1, -1, '', 'a', 'abc', 'test@mail.com', 'Male', 'Female', '2000-01-01', '2030-01-01']);
      const text = exprA + ' ' + exprB;
      (text.match(/-?\d+(\.\d+)?/g) || []).forEach((n) => { const x = +n; [x - 1, x, x + 1, x + 0.5, -x].forEach((v) => values.add(v)); if (x >= 0 && x <= 60) ['a'.repeat(Math.max(0, x - 1)), 'a'.repeat(x), 'a'.repeat(x + 1)].forEach((v) => values.add(v)); });
      (text.match(/'((?:[^']|'')*)'/g) || []).forEach((s) => {
        const v = s.slice(1, -1).replace(/''/g, "'");
        [v, v.toUpperCase(), v.toLowerCase(), v + 'z', 'z' + v, v.replace(/%/g, 'ab').replace(/_/g, 'x'), v.replace(/%/g, '').replace(/_/g, 'x'), v.replace(/%/g, 'ab').replace(/_/g, 'xy')].forEach((x) => values.add(x));
      });
      const ins = db.prepare(`INSERT INTO ${q(table.name)} VALUES (${cols.map(() => '?').join(',')})`);
      ins.run(row0);
      cols.forEach((_, k) => values.forEach((v) => { const r = row0.slice(); r[k] = v; ins.run(r); }));
      ins.free();
      const verdict = (expr) => {
        const sql = join(fragment(tokenize(expr), { warn() {} }));
        return JSON.stringify(query(db, `SELECT CASE WHEN (${sql}) THEN 1 WHEN NOT (${sql}) THEN 0 ELSE 1 END FROM ${q(table.name)}`).rows);
      };
      return verdict(exprA) === verdict(exprB);
    } catch (e) {
      return false;
    } finally {
      db.close();
    }
  }

  // A plain copy of the structure, for grading and display.
  const schema = (meta) => JSON.parse(JSON.stringify(meta));

  DBF.engine = {
    SqlError, run, query, schema, sameCheck, normType, WARN, initialMeta, using,
    init: (initSqlJs) => initSqlJs().then((s) => { SQL = s; })
  };
})(typeof window !== 'undefined' ? window : globalThis);
