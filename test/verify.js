// Checks every question: reference scores 100, typical mistakes score less,
// results are not empty, each stage has the right topic mix, no question uses HAVING.
// Run: node test/verify.js
const path = require('path');
const root = path.join(__dirname, '..');
for (const f of ['data', 'engine', 'grader', 'questions/stage1', 'questions/stage2', 'questions/stage3', 'questions/stage4', 'questions/stage5', 'lessons'])
  require(path.join(root, 'js', f + '.js'));
const initSqlJs = require(path.join(root, 'vendor', 'sql-wasm-inline.js'));
const { engine, grade, stages } = globalThis.DBF;

const MIX = { select: 4, union: 4, order: 2, alter: 2, view: 4, update: 2, delete: 2 };
let failures = 0, checks = 0;
const fail = (where, what) => { failures++; console.log('FAIL', where, '-', what); };
const flat = (s) => s.replace(/\s+/g, ' ').replace(/;\s*$/, '').trim();

// Removes the outer WHERE clause (up to GROUP BY / ORDER BY / UNION), ignoring ones inside brackets.
function stripWhere(s) {
  let depth = 0, start = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (depth === 0) {
      if (start < 0 && s.startsWith(' WHERE ', i)) start = i;
      else if (start >= 0 && [' GROUP BY ', ' ORDER BY ', ' HAVING ', ' LIMIT ', ';'].some((k) => s.startsWith(k, i))) return s.slice(0, start) + s.slice(i);
    }
  }
  return start < 0 ? s : s.slice(0, start);
}

// Typical wrong answers derived from the reference query.
function mistakes(q) {
  const s = flat(q.sql), out = [];
  const add = (label, sql) => { if (sql !== s) out.push([label, sql]); };
  if (/ UNION ALL /.test(s)) add('UNION instead of UNION ALL', s.replace(/ UNION ALL /g, ' UNION '));
  else if (/ UNION /.test(s)) add('UNION ALL instead of UNION', s.replace(/ UNION /g, ' UNION ALL '));
  if (q.ordered) add('no ORDER BY', s.replace(/ ORDER BY [^;]*?(?= LIMIT|$)/, ''));
  if (!/UNION/.test(s) && !/;/.test(s)) add('no WHERE', stripWhere(s));
  if (q.topic === 'view') add('wrong view name', s.replace(/CREATE VIEW (\w+)/, 'CREATE VIEW $1_x'));
  if (['select', 'union', 'order'].includes(q.topic)) add('SELECT *', `SELECT * FROM ${q.tables[0]}`);
  if (q.topic === 'alter') add('wrong type', s.replace(/\b(INT|CHAR\(5\)|VARCHAR\(\d+\))/, (t) => (t === 'INT' ? 'VARCHAR(10)' : 'INT')));
  if (q.topic === 'delete') add('SQL Server DELETE', s.replace(/^DELETE FROM /, 'DELETE '));
  add('syntax error', s.replace(/^(\w+)/, '$1X'));
  return out;
}

engine.init(initSqlJs).then(() => {
  if (stages.length !== 5) fail('stages', `expected 5, found ${stages.length}`);
  stages.forEach((st, si) => {
    const counts = {};
    st.questions.forEach((q) => (counts[q.topic] = (counts[q.topic] || 0) + 1));
    if (st.questions.length !== 20) fail(st.key, `has ${st.questions.length} questions`);
    for (const t in MIX) if (counts[t] !== MIX[t]) fail(st.key, `topic ${t}: ${counts[t] || 0} instead of ${MIX[t]}`);
    if (st.questions.some((q) => /HAVING/i.test(JSON.stringify(q)))) fail(st.key, 'HAVING is not in the exam');

    st.questions.forEach((q, qi) => {
      const where = `${st.key} #${qi + 1} (${q.topic})`;
      checks++;
      for (const f of ['task', 'explain']) if (!q[f] || q[f].length !== 2 || !q[f][0] || !q[f][1]) fail(where, `missing ${f} text`);
      if (!q.hints || q.hints.length < 2 || q.hints.some((h) => h.length !== 2)) fail(where, 'needs 2+ hints in EN and ID');
      if (!q.keys || !q.keys.length) fail(where, 'needs a keyword list');
      q.tables.forEach((t) => { if (!globalThis.DBF.tables[t]) fail(where, `unknown table ${t}`); });

      let r;
      try { r = grade(q, q.sql); } catch (e) { return fail(where, 'reference crashed: ' + (e.en || e.message)); }
      if (r.score !== 100) return fail(where, `reference scores ${r.score}: ${r.notes.map((n) => n.en).join(' | ')}`);

      const ref = engine.run(q.sql);
      try {
        if (['select', 'union', 'order'].includes(q.topic) && !ref.result.rows.length) fail(where, 'empty result');
        if (q.topic === 'view' && !engine.query(ref.db, `SELECT * FROM \`${ref.views[0]}\``).rows.length) fail(where, 'empty view');
        if (q.ordered === true && ref.result) {
          const rows = ref.result.rows.map((x) => JSON.stringify(x));
          if (new Set(rows).size !== rows.length) fail(where, 'duplicate rows make the order ambiguous');
        }
      } finally { ref.db.close(); }
      if (['update', 'delete', 'alter'].includes(q.topic) && grade(q, 'SELECT 1').score >= 100) fail(where, 'reference changes nothing');

      mistakes(q).forEach(([label, sql]) => {
        let s;
        try { s = grade(q, sql).score; } catch (e) { return fail(where, `grader crashed on "${label}": ${e.message}`); }
        if (s >= 100) fail(where, `mistake "${label}" still scores 100: ${sql}`);
      });
    });
    console.log(`stage ${si + 1} ${st.key}: checked`);
  });

  // Other correct ways to answer must also score 100. [stage, question, sql]
  const alternatives = [
    [1, 1, "select staffname, staffgender, staffphone from msstaff where staffgender = \"Female\""],
    [1, 2, "SELECT CustomerName, CustomerGender, CustomerAddress FROM MsCustomer WHERE CustomerID = 'CU002' OR CustomerID = 'CU005' OR CustomerID = 'CU009'"],
    [1, 3, "SELECT th.TransactionID, ms.StaffName, th.TransactionDate FROM TransactionHeader th, MsStaff ms WHERE th.StaffID = ms.StaffID AND ms.StaffGender = 'Female'"],
    [1, 5, "SELECT CustomerName AS `Name`, CustomerPhone AS `Phone` FROM MsCustomer WHERE CustomerGender = 'Female' UNION SELECT StaffName, StaffPhone FROM MsStaff WHERE StaffGender = 'Female';"],
    [1, 11, 'ALTER TABLE MsStaff ADD COLUMN StaffEmail VARCHAR(50) NULL;'],
    [1, 12, 'ALTER TABLE MsWallet ADD CONSTRAINT CheckWalletPrice CHECK (0 < WalletPrice);'],
    [1, 18, 'UPDATE MsWallet SET WalletPrice = WalletPrice + 25000 WHERE WalletPrice <= 99999'],
    [2, 2, "SELECT StaffName, YEAR(StaffDOB) AS 'Birth Year' FROM MsStaff WHERE StaffDOB BETWEEN '1990-01-01' AND '1995-12-31'"],
    [2, 12, 'ALTER TABLE MsCustomer ADD CustomerPoint INT; ALTER TABLE MsCustomer ADD CONSTRAINT CheckCustomerPoint CHECK (CustomerPoint >= 0 AND CustomerPoint <= 1000);'],
    [2, 14, 'CREATE VIEW ViewStaffInitial AS SELECT SUBSTRING(StaffName, 1, 1) AS Initial, StaffName, StaffPhone FROM MsStaff WHERE StaffName LIKE "%an%"'],
    [3, 1, "SELECT CONCAT('Ms. ', CustomerName) AS CustomerName, CustomerAddress, CustomerPhone FROM MsCustomer WHERE CustomerGender LIKE 'Female' AND CustomerDOB < '1995-01-01';"],
    [3, 5, "(SELECT REPLACE(CustomerID, 'CU', 'CUSTOMER') AS ID, CustomerName AS Name, CustomerGender AS Gender FROM MsCustomer WHERE CustomerAddress LIKE '%p%') UNION (SELECT REPLACE(StaffID, 'ST', 'STAFF'), StaffName, StaffGender FROM MsStaff WHERE StaffAddress LIKE '%d%');"],
    [3, 9, "SELECT LOWER(th.TransactionID) AS TransactionID, mw.WalletColor, mw.WalletPrice FROM TransactionHeader th JOIN TransactionDetail td ON th.TransactionID = td.TransactionID JOIN MsWallet mw ON mw.WalletID = td.WalletID WHERE th.TransactionID IN ('TR003', 'TR006', 'TR009') ORDER BY td.Quantity"],
    [3, 11, "ALTER TABLE MsCustomer ADD COLUMN CustomerEmail VARCHAR(50);\nALTER TABLE MsCustomer ADD CONSTRAINT checkCustomerEmail CHECK (RIGHT(CustomerEmail, 4) = '.com');"],
    [3, 14, "CREATE VIEW ViewCustomerContact AS SELECT CONCAT(CustomerName, ' (', CustomerID, ')') AS Customer, COALESCE(CustomerPhone, 'No Phone') AS Phone FROM MsCustomer"],
    [3, 17, "UPDATE MsWallet SET WalletPrice = WalletPrice * 0.85 WHERE WalletID IN (SELECT td.WalletID FROM TransactionDetail td JOIN TransactionHeader th ON td.TransactionID = th.TransactionID JOIN MsStaff ms ON ms.StaffID = th.StaffID WHERE ms.StaffName = 'Citra Lestari')"],
    [3, 19, "DELETE td FROM TransactionDetail td JOIN MsWallet mw ON td.WalletID = mw.WalletID WHERE mw.WalletColor = 'Black'"],
    [4, 3, "SELECT DISTINCT mw.WalletID, WalletColor, WalletPrice FROM MsWallet mw JOIN TransactionDetail td ON mw.WalletID = td.WalletID JOIN TransactionHeader th ON td.TransactionID = th.TransactionID JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID WHERE CustomerGender = 'Female'"],
    [4, 13, "CREATE VIEW CustomerWalletView AS SELECT DISTINCT CustomerName, WalletColor, WalletPrice FROM MsCustomer mc JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID JOIN TransactionDetail td ON td.TransactionID = th.TransactionID JOIN MsWallet mw ON mw.WalletID = td.WalletID WHERE MONTH(CustomerDOB) BETWEEN 4 AND 6 AND QUARTER(CustomerDOB) = 2"],
    [4, 17, 'UPDATE MsWallet mw JOIN TransactionDetail td ON mw.WalletID = td.WalletID SET mw.WalletPrice = mw.WalletPrice + 500 WHERE td.Quantity = 5;'],
    [4, 19, "DELETE th FROM TransactionHeader th JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID WHERE mc.CustomerAddress LIKE '%point%';"],
    [5, 3, 'SELECT CustomerName, (SELECT COUNT(*) FROM TransactionHeader th WHERE th.CustomerID = mc.CustomerID) AS `Total Transaction` FROM MsCustomer mc LEFT JOIN TransactionHeader x ON 1 = 0'],
    [5, 11, "ALTER TABLE TransactionHeader ADD PaymentType VARCHAR(20); ALTER TABLE TransactionHeader ADD CONSTRAINT CheckPaymentType CHECK (PaymentType = 'Cash' OR PaymentType = 'Debit' OR PaymentType = 'Credit');"],
    [5, 12, 'ALTER TABLE MsCustomer ADD FavoriteWalletID CHAR(5); ALTER TABLE MsCustomer ADD CONSTRAINT FK_Customer_Wallet FOREIGN KEY (FavoriteWalletID) REFERENCES MsWallet(WalletID) ON UPDATE CASCADE ON DELETE CASCADE;'],
    [5, 17, "UPDATE MsWallet SET WalletPrice = IF(WalletColor = 'Black', WalletPrice * 1.2, WalletPrice * 1.1) WHERE WalletColor IN ('Black', 'Brown')"],
    [5, 18, "UPDATE TransactionHeader th JOIN MsStaff ms ON th.StaffID = ms.StaffID SET th.TransactionDate = DATE_ADD(th.TransactionDate, INTERVAL 1 DAY) WHERE ms.StaffDOB >= '1996-01-01'"]
  ];
  alternatives.forEach(([s, n, sql]) => {
    checks++;
    let r;
    try { r = grade(stages[s - 1].questions[n - 1], sql); } catch (e) { return fail(`alternative ${s}.${n}`, 'crashed: ' + e.message); }
    // Skipping a keyword from the task's (...) list costs a few requirement points, like in the lab; nothing else may differ.
    const onlyKeywords = r.notes.every((x) => /^The task asks you to use/.test(x.en));
    if (r.score !== 100 && !(onlyKeywords && r.score >= 90)) fail(`alternative ${s}.${n}`, `scores ${r.score}: ${r.notes.map((x) => x.en).join(' | ')}`);
  });

  // Lab-specific behaviour that must give partial credit with a note.
  checks++;
  const combined = grade(stages[2].questions[10], "ALTER TABLE MsCustomer ADD CustomerEmail VARCHAR(50), ADD CONSTRAINT checkCustomerEmail CHECK (CustomerEmail LIKE '%.com');");
  if (combined.score >= 100 || !combined.notes.some((n) => /two ALTER TABLE/.test(n.en))) fail('lab rule', `combined ADD + ADD CONSTRAINT scored ${combined.score} without the split note`);

  // Engine: MariaDB syntax that must work or must be rejected.
  const works = [
    'SELECT WalletID FROM MsWallet ORDER BY WalletPrice DESC LIMIT 2',
    "SELECT CONCAT(StaffName, ' - ', StaffID) AS Info, LEFT(StaffName, 3), DATE_FORMAT(StaffDOB, '%d %M %Y'), DAYNAME(StaffDOB) FROM MsStaff",
    "SELECT IFNULL(CustomerPhone, '-'), IF(CustomerGender = 'Male', 'M', 'F'), CAST(CustomerDOB AS CHAR), TIMESTAMPDIFF(YEAR, CustomerDOB, CURDATE()) FROM MsCustomer",
    "SELECT `Total Price` FROM (SELECT SUM(Quantity) AS `Total Price` FROM TransactionDetail) AS x",
    'ALTER TABLE MsWallet ADD (WalletBrand VARCHAR(30), WalletStock INT DEFAULT 0); ALTER TABLE MsWallet DROP COLUMN WalletBrand;',
    'ALTER TABLE MsStaff MODIFY COLUMN StaffPhone VARCHAR(20); ALTER TABLE MsStaff CHANGE COLUMN StaffPhone StaffPhoneNumber VARCHAR(20);',
    "CREATE VIEW v AS SELECT WalletID FROM MsWallet ORDER BY WalletPrice; SELECT * FROM v;",
    "DELETE FROM TransactionHeader WHERE TransactionID = 'TR001'"
  ];
  const rejected = ['SELECT TOP 3 * FROM MsWallet', 'ALTER TABLE MsWallet ALTER COLUMN WalletPrice BIGINT', "DELETE MsCustomer WHERE CustomerID = 'CU010'",
    'SELECT * FROM (SELECT WalletID FROM MsWallet)', 'SELECT WalletPrice * 2 AS Doubled FROM MsWallet WHERE Doubled > 100',
    'ALTER TABLE MsStaff RENAME COLUMN StaffPhone TO StaffPhoneNumber', "DELETE FROM MsWallet WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)",
    "SELECT WalletID FROM MsWallet SELECT 1", 'SELECT [WalletID] FROM MsWallet', 'ALTER TABLE MsStaff ADD StaffNote VARCHAR',
    'ALTER TABLE MsCustomer ADD FavoriteWalletID INT; ALTER TABLE MsCustomer ADD CONSTRAINT fk FOREIGN KEY (FavoriteWalletID) REFERENCES MsWallet(WalletID);'];
  works.forEach((s) => { checks++; try { engine.run(s).db.close(); } catch (e) { fail('engine', `should work: ${s} -> ${e.en}`); } });
  rejected.forEach((s) => { checks++; try { engine.run(s).db.close(); fail('engine', `should be rejected: ${s}`); } catch (e) { /* expected */ } });

  // Study material: every example runs, every exercise answer scores 100, no HAVING.
  const { lessons, lessonQuestion } = globalThis.DBF;
  lessons.forEach((l) => {
    if (/HAVING/i.test(JSON.stringify(l))) fail(l.id, 'HAVING is not in the exam');
    l.examples.forEach((e, i) => {
      checks++;
      try {
        const r = grade(lessonQuestion(l, e.sql), e.sql);
        if (r.score !== 100 || !r.expected || !r.expected.rows.length) fail(`lesson ${l.id} example ${i + 1}`, `score ${r.score}, ${r.notes.map((n) => n.en).join(' | ')}`);
      } catch (err) { fail(`lesson ${l.id} example ${i + 1}`, err.en || err.message); }
    });
    checks++;
    const q = lessonQuestion(l);
    try {
      const r = grade(q, q.sql);
      if (r.score !== 100) fail(`lesson ${l.id} exercise`, `score ${r.score}: ${r.notes.map((n) => n.en).join(' | ')}`);
    } catch (err) { fail(`lesson ${l.id} exercise`, err.en || err.message); }
  });
  console.log(`lessons: ${lessons.length} checked`);

  // Cascade: deleting a header removes its details.
  checks++;
  const c = engine.run("DELETE FROM TransactionHeader WHERE TransactionID = 'TR001'");
  const left = engine.query(c.db, "SELECT COUNT(*) FROM TransactionDetail WHERE TransactionID = 'TR001'").rows[0][0];
  c.db.close();
  if (left !== 0) fail('engine', 'ON DELETE CASCADE did not remove the details');

  console.log(failures ? `\n${failures} problem(s) found in ${checks} checks.` : `\nAll ${checks} checks passed.`);
  process.exit(failures ? 1 : 0);
});
