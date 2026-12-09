// Stage 4 · Steel: subqueries, derived tables (alias subquery), multi-table UPDATE/DELETE.
// Includes lab practice questions (CustomerWalletView, +500 update, delete by address).
DBF.stages.push({
  key: 'steel',
  name: ['Steel Forge', 'Tempa Baja'],
  blurb: ['Fold the layers: subqueries, alias subqueries, multi-table changes.', 'Lipat lapisannya: subquery, alias subquery, perubahan banyak tabel.'],
  questions: [
    {
      topic: 'select', tables: ['MsWallet'], keys: ['AVG'],
      task: ['Display WalletID, WalletColor, and WalletPrice for every wallet whose WalletPrice is more than the average WalletPrice of all wallets.',
        'Tampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang WalletPrice-nya lebih dari rata-rata WalletPrice semua dompet.'],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet);`,
      hints: [['You cannot write WHERE WalletPrice > AVG(WalletPrice). Compute the average in a subquery.', 'Tidak bisa menulis WHERE WalletPrice > AVG(WalletPrice). Hitung rata-ratanya di subquery.'],
        ['WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)', 'WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)']],
      explain: ['The subquery runs first and returns one number (about 249583). WA001 at 250000 is just above it.', 'Subquery dijalankan dulu dan menghasilkan satu angka (sekitar 249583). WA001 seharga 250000 sedikit di atasnya.']
    },
    {
      topic: 'select', tables: ['MsCustomer', 'TransactionHeader'], keys: ['COUNT', 'MAX', 'JOIN', 'GROUP BY', 'HAVING'],
      task: ['Display CustomerName and Total Transaction (obtained from the number of transactions) for the customer who has made the most transactions.',
        'Tampilkan CustomerName dan Total Transaction (didapat dari jumlah transaksi) untuk customer yang paling banyak melakukan transaksi.'],
      sql: `SELECT CustomerName, COUNT(TransactionID) AS \`Total Transaction\`
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
GROUP BY mc.CustomerID, CustomerName
HAVING COUNT(TransactionID) = (
  SELECT MAX(x.Total)
  FROM (SELECT COUNT(TransactionID) AS Total FROM TransactionHeader GROUP BY CustomerID) AS x
);`,
      hints: [['First count per customer in an alias subquery (a derived table), then take MAX of it.', 'Hitung dulu per customer di alias subquery (tabel turunan), lalu ambil MAX-nya.'],
        ['HAVING COUNT(TransactionID) = (SELECT MAX(x.Total) FROM (SELECT COUNT(TransactionID) AS Total FROM TransactionHeader GROUP BY CustomerID) AS x)', 'HAVING COUNT(TransactionID) = (SELECT MAX(x.Total) FROM (SELECT COUNT(TransactionID) AS Total FROM TransactionHeader GROUP BY CustomerID) AS x)']],
      explain: ['MAX(COUNT(...)) is not allowed directly. Every derived table in MariaDB needs an alias (AS x).', 'MAX(COUNT(...)) tidak boleh langsung. Setiap tabel turunan di MariaDB butuh alias (AS x).']
    },
    {
      topic: 'select', tables: ['MsWallet', 'TransactionDetail', 'TransactionHeader', 'MsCustomer'], keys: ['IN', 'JOIN'],
      task: ["Display WalletID, WalletColor, and WalletPrice for every wallet that has been bought by a customer whose CustomerGender is 'Female'.",
        "Tampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang pernah dibeli oleh customer dengan CustomerGender 'Female'."],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletID IN (
  SELECT td.WalletID
  FROM TransactionDetail td
  JOIN TransactionHeader th ON td.TransactionID = th.TransactionID
  JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID
  WHERE CustomerGender = 'Female'
);`,
      hints: [['The subquery joins TransactionDetail → TransactionHeader → MsCustomer.', 'Subquery-nya men-JOIN TransactionDetail → TransactionHeader → MsCustomer.'],
        ["WHERE WalletID IN (SELECT td.WalletID FROM ... WHERE CustomerGender = 'Female')", "WHERE WalletID IN (SELECT td.WalletID FROM ... WHERE CustomerGender = 'Female')"]],
      explain: ['IN lists each wallet once. A plain JOIN would repeat WA008, bought three times, unless you add DISTINCT.', 'IN menampilkan setiap dompet sekali. JOIN biasa akan mengulang WA008 yang dibeli tiga kali, kecuali memakai DISTINCT.']
    },
    {
      topic: 'select', tables: ['TransactionDetail', 'MsWallet'], keys: ['SUM', 'AVG', 'JOIN', 'GROUP BY', 'HAVING'],
      task: ['Display TransactionID, Total Item (obtained from the sum of Quantity), and Total Price (obtained from the sum of Quantity multiplied by WalletPrice) for every transaction whose Total Price is more than the average Total Price of all transactions.',
        'Tampilkan TransactionID, Total Item (didapat dari jumlah Quantity), dan Total Price (didapat dari jumlah Quantity dikali WalletPrice) untuk setiap transaksi yang Total Price-nya lebih dari rata-rata Total Price semua transaksi.'],
      sql: `SELECT TransactionID, SUM(Quantity) AS \`Total Item\`, SUM(Quantity * WalletPrice) AS \`Total Price\`
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY TransactionID
HAVING SUM(Quantity * WalletPrice) > (
  SELECT AVG(x.Total)
  FROM (
    SELECT SUM(Quantity * WalletPrice) AS Total
    FROM TransactionDetail td2
    JOIN MsWallet mw2 ON td2.WalletID = mw2.WalletID
    GROUP BY td2.TransactionID
  ) AS x
);`,
      hints: [['The average of transaction totals needs an alias subquery: totals per transaction, then AVG.', 'Rata-rata total transaksi butuh alias subquery: total per transaksi, lalu AVG.'],
        ['HAVING SUM(Quantity * WalletPrice) > (SELECT AVG(x.Total) FROM (SELECT SUM(...) AS Total ... GROUP BY ...) AS x)', 'HAVING SUM(Quantity * WalletPrice) > (SELECT AVG(x.Total) FROM (SELECT SUM(...) AS Total ... GROUP BY ...) AS x)']],
      explain: ['AVG(SUM(...)) is not allowed, so the per-transaction totals are built first as table x. The average is 737500.',
        'AVG(SUM(...)) tidak boleh, jadi total per transaksi dibuat dulu sebagai tabel x. Rata-ratanya 737500.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff', 'TransactionHeader'], keys: ['COUNT', 'JOIN', 'GROUP BY', 'HAVING', 'UNION'],
      task: ['Display Name (obtained from CustomerName) and Total (obtained from the number of transactions made) for every customer who has made at least 2 transactions. Then, combine it with Name (obtained from StaffName) and Total (obtained from the number of transactions handled) for every staff who has handled at least 2 transactions.',
        'Tampilkan Name (didapat dari CustomerName) dan Total (didapat dari jumlah transaksi yang dibuat) untuk setiap customer yang sudah melakukan minimal 2 transaksi. Lalu, gabungkan dengan Name (didapat dari StaffName) dan Total (didapat dari jumlah transaksi yang ditangani) untuk setiap staff yang sudah menangani minimal 2 transaksi.'],
      sql: `SELECT CustomerName AS Name, COUNT(TransactionID) AS Total
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
GROUP BY mc.CustomerID, CustomerName
HAVING COUNT(TransactionID) >= 2
UNION
SELECT StaffName, COUNT(TransactionID)
FROM MsStaff ms
JOIN TransactionHeader th ON ms.StaffID = th.StaffID
GROUP BY ms.StaffID, StaffName
HAVING COUNT(TransactionID) >= 2;`,
      hints: [['Each half is a full grouped query with its own JOIN, GROUP BY and HAVING.', 'Setiap bagian adalah query lengkap dengan JOIN, GROUP BY, dan HAVING sendiri.'], ['... HAVING COUNT(TransactionID) >= 2 UNION SELECT StaffName, COUNT(TransactionID) ...', '... HAVING COUNT(TransactionID) >= 2 UNION SELECT StaffName, COUNT(TransactionID) ...']],
      explain: ['GROUP BY and HAVING belong to their own SELECT; UNION joins the two finished results.', 'GROUP BY dan HAVING milik SELECT masing-masing; UNION menggabungkan dua hasil yang sudah jadi.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['LOWER', 'CONCAT', 'SUBSTRING_INDEX', 'UNION'],
      task: ["Display Username (obtained from the first name of CustomerName in lowercase followed by '@mail.com', e.g. 'ayu@mail.com') for every female customer. Then, combine it with Username (obtained from the first name of StaffName in lowercase followed by '@staff.com') for every male staff.",
        "Tampilkan Username (didapat dari nama depan CustomerName dalam huruf kecil diikuti '@mail.com', contoh 'ayu@mail.com') untuk setiap customer perempuan. Lalu, gabungkan dengan Username (didapat dari nama depan StaffName dalam huruf kecil diikuti '@staff.com') untuk setiap staff laki-laki."],
      sql: `SELECT CONCAT(LOWER(SUBSTRING_INDEX(CustomerName, ' ', 1)), '@mail.com') AS Username
FROM MsCustomer
WHERE CustomerGender = 'Female'
UNION
SELECT CONCAT(LOWER(SUBSTRING_INDEX(StaffName, ' ', 1)), '@staff.com')
FROM MsStaff
WHERE StaffGender = 'Male';`,
      hints: [["SUBSTRING_INDEX(text, ' ', 1) returns everything before the first space.", "SUBSTRING_INDEX(teks, ' ', 1) mengembalikan semua sebelum spasi pertama."],
        ["CONCAT(LOWER(SUBSTRING_INDEX(CustomerName, ' ', 1)), '@mail.com')", "CONCAT(LOWER(SUBSTRING_INDEX(CustomerName, ' ', 1)), '@mail.com')"]],
      explain: ["LEFT(CustomerName, LOCATE(' ', CustomerName) - 1) also gives the first name.", "LEFT(CustomerName, LOCATE(' ', CustomerName) - 1) juga menghasilkan nama depan."]
    },
    {
      topic: 'union', tables: ['TransactionHeader'], keys: ['MONTHNAME', 'COUNT', 'GROUP BY', 'HAVING', 'UNION'],
      task: ["Display Month (obtained from the month name of TransactionDate) and Total Transaction (obtained from the number of transactions) for every month from January to June that has more than 1 transaction. Then, combine it with Month (obtained from the text 'All Year') and Total Transaction (obtained from the number of all transactions).",
        "Tampilkan Month (didapat dari nama bulan TransactionDate) dan Total Transaction (didapat dari jumlah transaksi) untuk setiap bulan dari Januari sampai Juni yang memiliki lebih dari 1 transaksi. Lalu, gabungkan dengan Month (didapat dari teks 'All Year') dan Total Transaction (didapat dari jumlah semua transaksi)."],
      sql: `SELECT MONTHNAME(TransactionDate) AS Month, COUNT(TransactionID) AS \`Total Transaction\`
FROM TransactionHeader
WHERE MONTH(TransactionDate) BETWEEN 1 AND 6
GROUP BY MONTH(TransactionDate), MONTHNAME(TransactionDate)
HAVING COUNT(TransactionID) > 1
UNION
SELECT 'All Year', COUNT(TransactionID)
FROM TransactionHeader;`,
      hints: [["MONTHNAME(date) gives 'January', 'February', ...", "MONTHNAME(tanggal) menghasilkan 'January', 'February', ..."], ['Filter months with WHERE, groups with HAVING; the last row is a SELECT with a fixed text.', 'Saring bulan dengan WHERE, grup dengan HAVING; baris terakhir adalah SELECT dengan teks tetap.']],
      explain: ['May has only 1 transaction, so it is left out. A SELECT with COUNT and no GROUP BY returns exactly one row.', 'Mei hanya punya 1 transaksi, jadi tidak ikut. SELECT dengan COUNT tanpa GROUP BY menghasilkan tepat satu baris.']
    },
    {
      topic: 'union', tables: ['MsWallet', 'TransactionDetail'], keys: ['NOT IN', 'MAX', 'MIN', 'UNION'],
      task: ["Display WalletID and Info (obtained from the text 'Never Sold') for every wallet that has never been sold. Then, combine it with WalletID and Info (obtained from the text 'Most Expensive') for the wallet with the highest WalletPrice. Then, combine it with WalletID and Info (obtained from the text 'Cheapest') for the wallet with the lowest WalletPrice.",
        "Tampilkan WalletID dan Info (didapat dari teks 'Never Sold') untuk setiap dompet yang belum pernah terjual. Lalu, gabungkan dengan WalletID dan Info (didapat dari teks 'Most Expensive') untuk dompet dengan WalletPrice tertinggi. Lalu, gabungkan dengan WalletID dan Info (didapat dari teks 'Cheapest') untuk dompet dengan WalletPrice terendah."],
      sql: `SELECT WalletID, 'Never Sold' AS Info
FROM MsWallet
WHERE WalletID NOT IN (SELECT WalletID FROM TransactionDetail)
UNION
SELECT WalletID, 'Most Expensive'
FROM MsWallet
WHERE WalletPrice = (SELECT MAX(WalletPrice) FROM MsWallet)
UNION
SELECT WalletID, 'Cheapest'
FROM MsWallet
WHERE WalletPrice = (SELECT MIN(WalletPrice) FROM MsWallet);`,
      hints: [['Three SELECTs joined by two UNIONs.', 'Tiga SELECT digabung dengan dua UNION.'], ['NOT IN for never sold, MAX and MIN subqueries for the prices.', 'NOT IN untuk yang belum terjual, subquery MAX dan MIN untuk harganya.']],
      explain: ['WA010 appears twice because its Info differs. UNION can chain any number of SELECTs.', 'WA010 muncul dua kali karena Info-nya berbeda. UNION bisa merangkai berapa pun SELECT.']
    },
    {
      topic: 'order', tables: ['MsCustomer', 'TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['SUM', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT'], ordered: true,
      task: ['Display CustomerName and Total Spending (obtained from the sum of Quantity multiplied by WalletPrice) for the 5 customers with the highest Total Spending. Then, sort it based on Total Spending from the highest.',
        'Tampilkan CustomerName dan Total Spending (didapat dari jumlah Quantity dikali WalletPrice) untuk 5 customer dengan Total Spending tertinggi. Lalu, urutkan berdasarkan Total Spending dari yang tertinggi.'],
      sql: `SELECT CustomerName, SUM(Quantity * WalletPrice) AS \`Total Spending\`
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY mc.CustomerID, CustomerName
ORDER BY \`Total Spending\` DESC
LIMIT 5;`,
      hints: [['Join four tables, GROUP BY the customer, then ORDER BY ... DESC LIMIT 5.', 'JOIN empat tabel, GROUP BY customer, lalu ORDER BY ... DESC LIMIT 5.'], ['ORDER BY `Total Spending` DESC LIMIT 5', 'ORDER BY `Total Spending` DESC LIMIT 5']],
      explain: ['ORDER BY can use the alias, written with backticks because it has a space.', 'ORDER BY boleh memakai alias, ditulis dengan backtick karena ada spasi.']
    },
    {
      topic: 'order', tables: ['MsWallet', 'TransactionDetail'], keys: ['SUM', 'JOIN', 'GROUP BY', 'ORDER BY'], ordered: true,
      task: ['Display WalletColor and Total Sold (obtained from the total Quantity) for every wallet color that has been sold. Then, sort it based on Total Sold from the lowest, then by WalletColor alphabetically.',
        'Tampilkan WalletColor dan Total Sold (didapat dari total Quantity) untuk setiap warna dompet yang pernah terjual. Lalu, urutkan berdasarkan Total Sold dari yang terendah, lalu WalletColor sesuai abjad.'],
      sql: `SELECT WalletColor, SUM(Quantity) AS \`Total Sold\`
FROM MsWallet mw
JOIN TransactionDetail td ON mw.WalletID = td.WalletID
GROUP BY WalletColor
ORDER BY \`Total Sold\` ASC, WalletColor ASC;`,
      hints: [['GROUP BY WalletColor and SUM the quantity.', 'GROUP BY WalletColor dan SUM quantity-nya.'], ['ORDER BY `Total Sold` ASC, WalletColor ASC', 'ORDER BY `Total Sold` ASC, WalletColor ASC']],
      explain: ['Green and Navy both sold 1, Red and White both sold 4; the second sort column puts them in a fixed order.', 'Green dan Navy sama-sama 1, Red dan White sama-sama 4; kolom urutan kedua membuat urutannya tetap.']
    },
    {
      topic: 'alter', tables: ['MsStaff'], keys: ['ALTER TABLE', 'CONSTRAINT', 'CHECK', 'LIKE', 'IN'],
      task: ["Add a constraint named 'CheckStaffPhone' on the MsStaff table to validate that StaffPhone must start with '08', and add a constraint named 'CheckStaffGender' to validate that StaffGender must be 'Male' or 'Female'.",
        "Tambahkan constraint bernama 'CheckStaffPhone' pada tabel MsStaff untuk memvalidasi bahwa StaffPhone harus diawali '08', dan tambahkan constraint bernama 'CheckStaffGender' untuk memvalidasi bahwa StaffGender harus 'Male' atau 'Female'."],
      sql: `ALTER TABLE MsStaff ADD CONSTRAINT CheckStaffPhone CHECK (StaffPhone LIKE '08%');
ALTER TABLE MsStaff ADD CONSTRAINT CheckStaffGender CHECK (StaffGender IN ('Male', 'Female'));`,
      hints: [["StaffPhone LIKE '08%' for the phone, StaffGender IN ('Male', 'Female') for the gender.", "StaffPhone LIKE '08%' untuk telepon, StaffGender IN ('Male', 'Female') untuk gender."],
        ['Each constraint needs its own name after CONSTRAINT.', 'Setiap constraint butuh nama sendiri setelah CONSTRAINT.']],
      explain: ["Two constraints may be added in one statement (ADD CONSTRAINT ..., ADD CONSTRAINT ...) or in two; only mixing a new column with its constraint must be split.",
        'Dua constraint boleh ditambah dalam satu perintah (ADD CONSTRAINT ..., ADD CONSTRAINT ...) atau dua; yang wajib dipisah hanya kolom baru dengan constraint-nya.']
    },
    {
      topic: 'alter', tables: ['MsStaff'], keys: ['ALTER TABLE', 'DROP', 'MODIFY'],
      task: ['Remove the StaffAddress column from the MsStaff table, then change the data type of StaffName to VARCHAR(100).',
        'Hapus kolom StaffAddress dari tabel MsStaff, lalu ubah tipe data StaffName menjadi VARCHAR(100).'],
      sql: `ALTER TABLE MsStaff DROP COLUMN StaffAddress;
ALTER TABLE MsStaff MODIFY StaffName VARCHAR(100) NOT NULL;`,
      hints: [['DROP COLUMN name removes a column; MODIFY name type changes it.', 'DROP COLUMN nama menghapus kolom; MODIFY nama tipe mengubahnya.'],
        ['StaffName is NOT NULL, and MODIFY replaces the whole definition, so write NOT NULL again.', 'StaffName bersifat NOT NULL, dan MODIFY mengganti seluruh definisi, jadi tulis NOT NULL lagi.']],
      explain: ['MODIFY StaffName VARCHAR(100) without NOT NULL would quietly make the column nullable.', 'MODIFY StaffName VARCHAR(100) tanpa NOT NULL diam-diam membuat kolom boleh NULL.']
    },
    {
      topic: 'view', tables: ['MsCustomer', 'TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['CREATE VIEW', 'DISTINCT', 'SELECT', 'QUARTER'],
      task: ["Create a view named 'CustomerWalletView' to display CustomerName, WalletColor, and WalletPrice for every customer who has done a transaction and was born in the second quarter of the year.",
        "Buat view bernama 'CustomerWalletView' untuk menampilkan CustomerName, WalletColor, dan WalletPrice untuk setiap customer yang sudah melakukan transaksi dan lahir pada kuartal kedua tahun tersebut."],
      sql: `CREATE VIEW CustomerWalletView AS
SELECT DISTINCT CustomerName, WalletColor, WalletPrice
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE QUARTER(CustomerDOB) = 2;`,
      hints: [['QUARTER(date) returns 1-4; the second quarter is April-June.', 'QUARTER(tanggal) menghasilkan 1-4; kuartal kedua adalah April-Juni.'],
        ['The same customer can buy the same wallet twice; DISTINCT removes the repeated rows.', 'Customer yang sama bisa membeli dompet yang sama dua kali; DISTINCT membuang baris yang berulang.']],
      explain: ['Ayu bought WA008 in two transactions, so without DISTINCT the row (Ayu Kartika, Black, 480000) appears twice.',
        'Ayu membeli WA008 di dua transaksi, jadi tanpa DISTINCT baris (Ayu Kartika, Black, 480000) muncul dua kali.']
    },
    {
      topic: 'view', tables: ['MsStaff', 'TransactionHeader', 'TransactionDetail'], keys: ['CREATE VIEW', 'COUNT', 'DISTINCT', 'SUM', 'JOIN', 'GROUP BY'],
      task: ["Create a view named 'ViewStaffPerformance' to display StaffID, StaffName, Total Transaction (obtained from the number of different transactions), and Total Wallet Sold (obtained from the sum of Quantity) for every staff.",
        "Buat view bernama 'ViewStaffPerformance' untuk menampilkan StaffID, StaffName, Total Transaction (didapat dari jumlah transaksi yang berbeda), dan Total Wallet Sold (didapat dari jumlah Quantity) untuk setiap staff."],
      sql: `CREATE VIEW ViewStaffPerformance AS
SELECT ms.StaffID, StaffName, COUNT(DISTINCT th.TransactionID) AS \`Total Transaction\`, SUM(Quantity) AS \`Total Wallet Sold\`
FROM MsStaff ms
JOIN TransactionHeader th ON ms.StaffID = th.StaffID
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
GROUP BY ms.StaffID, StaffName;`,
      hints: [['Joining the details repeats a transaction once per wallet, so count with DISTINCT.', 'JOIN ke detail mengulang transaksi sekali per dompet, jadi hitung dengan DISTINCT.'],
        ['COUNT(DISTINCT th.TransactionID) AS `Total Transaction`', 'COUNT(DISTINCT th.TransactionID) AS `Total Transaction`']],
      explain: ['Andi has 3 transactions but 5 detail rows; COUNT(*) would say 5.', 'Andi punya 3 transaksi tetapi 5 baris detail; COUNT(*) akan menghasilkan 5.']
    },
    {
      topic: 'view', tables: ['TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['CREATE VIEW', 'MONTH', 'SUM', 'JOIN', 'GROUP BY', 'HAVING'],
      task: ["Create a view named 'ViewMonthlyIncome' to display Month (obtained from the month number of TransactionDate) and Income (obtained from the sum of Quantity multiplied by WalletPrice) for every month whose Income is more than 1500000.",
        "Buat view bernama 'ViewMonthlyIncome' untuk menampilkan Month (didapat dari nomor bulan TransactionDate) dan Income (didapat dari jumlah Quantity dikali WalletPrice) untuk setiap bulan yang Income-nya lebih dari 1500000."],
      sql: `CREATE VIEW ViewMonthlyIncome AS
SELECT MONTH(TransactionDate) AS Month, SUM(Quantity * WalletPrice) AS Income
FROM TransactionHeader th
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY MONTH(TransactionDate)
HAVING SUM(Quantity * WalletPrice) > 1500000;`,
      hints: [['GROUP BY MONTH(TransactionDate).', 'GROUP BY MONTH(TransactionDate).'], ['HAVING SUM(Quantity * WalletPrice) > 1500000', 'HAVING SUM(Quantity * WalletPrice) > 1500000']],
      explain: ['January, March and July pass; May (1450000) does not.', 'Januari, Maret, dan Juli lolos; Mei (1450000) tidak.']
    },
    {
      topic: 'view', tables: ['MsWallet'], keys: ['CREATE VIEW', 'AVG'],
      task: ["Create a view named 'ViewAboveColorAverage' to display WalletID, WalletColor, and WalletPrice for every wallet whose WalletPrice is more than the average WalletPrice of wallets with the same color.",
        "Buat view bernama 'ViewAboveColorAverage' untuk menampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang WalletPrice-nya lebih dari rata-rata WalletPrice dompet dengan warna yang sama."],
      sql: `CREATE VIEW ViewAboveColorAverage AS
SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet mw
WHERE WalletPrice > (SELECT AVG(mw2.WalletPrice) FROM MsWallet mw2 WHERE mw2.WalletColor = mw.WalletColor);`,
      hints: [['The subquery must use the color of the current row: a correlated subquery.', 'Subquery harus memakai warna dari baris yang sedang dicek: subquery berkorelasi.'],
        ['... WHERE WalletPrice > (SELECT AVG(mw2.WalletPrice) FROM MsWallet mw2 WHERE mw2.WalletColor = mw.WalletColor)', '... WHERE WalletPrice > (SELECT AVG(mw2.WalletPrice) FROM MsWallet mw2 WHERE mw2.WalletColor = mw.WalletColor)']],
      explain: ['Two aliases (mw, mw2) tell the two copies of MsWallet apart. A subquery in WHERE is allowed in a view; a subquery in FROM is not (older MariaDB).',
        'Dua alias (mw, mw2) membedakan dua salinan MsWallet. Subquery di WHERE boleh di view; subquery di FROM tidak boleh (MariaDB versi lama).']
    },
    {
      topic: 'update', tables: ['MsWallet', 'TransactionDetail'], keys: ['UPDATE'],
      task: ['Update wallet data from MsWallet by increasing its price by adding 500 for every wallet that has been bought by a customer with a quantity equal to 5.',
        'Ubah data dompet di MsWallet dengan menaikkan harganya sebesar 500 untuk setiap dompet yang pernah dibeli customer dengan jumlah (quantity) sama dengan 5.'],
      sql: `UPDATE MsWallet
SET WalletPrice = WalletPrice + 500
WHERE WalletID IN (SELECT WalletID FROM TransactionDetail WHERE Quantity = 5);`,
      hints: [['Quantity is in TransactionDetail; the price is in MsWallet.', 'Quantity ada di TransactionDetail; harga ada di MsWallet.'],
        ['WHERE WalletID IN (SELECT WalletID FROM TransactionDetail WHERE Quantity = 5) — or UPDATE MsWallet mw JOIN TransactionDetail td ON ... SET ...', 'WHERE WalletID IN (SELECT WalletID FROM TransactionDetail WHERE Quantity = 5) — atau UPDATE MsWallet mw JOIN TransactionDetail td ON ... SET ...']],
      explain: ['WA003 and WA009 were each bought 5 at a time. Each wallet is updated once even if it matched more than once.', 'WA003 dan WA009 masing-masing pernah dibeli 5 sekaligus. Setiap dompet diubah sekali walaupun cocok lebih dari sekali.']
    },
    {
      topic: 'update', tables: ['MsWallet', 'TransactionDetail'], keys: ['UPDATE', 'IN', 'HAVING', 'AVG'],
      task: ['Update wallet data from MsWallet by decreasing its price by 10% for every wallet whose total Quantity sold is more than the average total Quantity sold per wallet.',
        'Ubah data dompet di MsWallet dengan menurunkan harganya sebesar 10% untuk setiap dompet yang total Quantity terjualnya lebih dari rata-rata total Quantity terjual per dompet.'],
      sql: `UPDATE MsWallet
SET WalletPrice = WalletPrice * 0.9
WHERE WalletID IN (
  SELECT WalletID
  FROM TransactionDetail
  GROUP BY WalletID
  HAVING SUM(Quantity) > (
    SELECT AVG(x.Total)
    FROM (SELECT SUM(Quantity) AS Total FROM TransactionDetail GROUP BY WalletID) AS x
  )
);`,
      hints: [['Totals per wallet: GROUP BY WalletID. Their average needs an alias subquery.', 'Total per dompet: GROUP BY WalletID. Rata-ratanya butuh alias subquery.'],
        ['HAVING SUM(Quantity) > (SELECT AVG(x.Total) FROM (SELECT SUM(Quantity) AS Total FROM TransactionDetail GROUP BY WalletID) AS x)', 'HAVING SUM(Quantity) > (SELECT AVG(x.Total) FROM (SELECT SUM(Quantity) AS Total FROM TransactionDetail GROUP BY WalletID) AS x)']],
      explain: ['The average of the per-wallet totals is about 3.9, so wallets with 4 or more pieces sold get the discount.', 'Rata-rata total per dompet sekitar 3.9, jadi dompet yang terjual 4 buah atau lebih mendapat potongan.']
    },
    {
      topic: 'delete', tables: ['TransactionHeader', 'TransactionDetail', 'MsCustomer'], keys: ['DELETE', 'LIKE'],
      task: ["Delete transaction data from TransactionHeader for every customer whose CustomerAddress contains 'point'.",
        "Hapus data transaksi dari TransactionHeader untuk setiap customer yang CustomerAddress-nya mengandung 'point'."],
      sql: `DELETE FROM TransactionHeader
WHERE CustomerID IN (SELECT CustomerID FROM MsCustomer WHERE CustomerAddress LIKE '%point%');`,
      hints: [['CustomerAddress is in MsCustomer; find the CustomerIDs with a subquery.', 'CustomerAddress ada di MsCustomer; cari CustomerID-nya dengan subquery.'],
        ["WHERE CustomerID IN (SELECT CustomerID FROM MsCustomer WHERE CustomerAddress LIKE '%point%') — or DELETE th FROM TransactionHeader th JOIN MsCustomer mc ON ...", "WHERE CustomerID IN (SELECT CustomerID FROM MsCustomer WHERE CustomerAddress LIKE '%point%') — atau DELETE th FROM TransactionHeader th JOIN MsCustomer mc ON ..."]],
      explain: ['The foreign key from TransactionDetail uses ON DELETE CASCADE, so the details of these transactions are deleted too.',
        'Foreign key dari TransactionDetail memakai ON DELETE CASCADE, jadi detail dari transaksi tersebut ikut terhapus.']
    },
    {
      topic: 'delete', tables: ['TransactionDetail', 'TransactionHeader', 'MsStaff'], keys: ['DELETE', 'JOIN'],
      task: ["Delete transaction detail data from TransactionDetail for every transaction handled by the staff named 'Hana Putri'.",
        "Hapus data detail transaksi dari TransactionDetail untuk setiap transaksi yang ditangani staff bernama 'Hana Putri'."],
      sql: `DELETE td
FROM TransactionDetail td
JOIN TransactionHeader th ON td.TransactionID = th.TransactionID
JOIN MsStaff ms ON th.StaffID = ms.StaffID
WHERE StaffName = 'Hana Putri';`,
      hints: [['MariaDB multi-table delete: DELETE alias FROM table alias JOIN ... WHERE ...', 'Delete banyak tabel di MariaDB: DELETE alias FROM tabel alias JOIN ... WHERE ...'],
        ['DELETE td FROM TransactionDetail td JOIN TransactionHeader th ON ... JOIN MsStaff ms ON ... WHERE ...', 'DELETE td FROM TransactionDetail td JOIN TransactionHeader th ON ... JOIN MsStaff ms ON ... WHERE ...']],
      explain: ['The alias after DELETE says which table loses rows; the other tables are only used to find them.', 'Alias setelah DELETE menentukan tabel mana yang barisnya dihapus; tabel lain hanya untuk mencarinya.']
    }
  ]
});
