// Stage 2 · Bronze: LIKE, BETWEEN, NULL, YEAR, multi-table JOIN, GROUP BY, LIMIT, MODIFY.
DBF.stages.push({
  key: 'bronze',
  name: ['Bronze Forge', 'Tempa Perunggu'],
  blurb: ['Mix the alloy: LIKE, BETWEEN, NULL, GROUP BY, LIMIT.', 'Campur paduannya: LIKE, BETWEEN, NULL, GROUP BY, LIMIT.'],
  questions: [
    {
      topic: 'select', tables: ['MsCustomer'], keys: ['IS NULL'],
      task: ['Display CustomerName and CustomerAddress for every customer whose CustomerPhone is empty.',
        'Tampilkan CustomerName dan CustomerAddress untuk setiap customer yang CustomerPhone-nya kosong.'],
      sql: `SELECT CustomerName, CustomerAddress
FROM MsCustomer
WHERE CustomerPhone IS NULL;`,
      hints: [['An empty value is NULL. = NULL never matches.', 'Nilai kosong adalah NULL. = NULL tidak pernah cocok.'], ['WHERE CustomerPhone IS NULL', 'WHERE CustomerPhone IS NULL']],
      explain: ['NULL means "unknown", so CustomerPhone = NULL is never true. Use IS NULL or IS NOT NULL.',
        'NULL berarti "tidak diketahui", jadi CustomerPhone = NULL tidak pernah benar. Gunakan IS NULL atau IS NOT NULL.']
    },
    {
      topic: 'select', tables: ['MsStaff'], keys: ['YEAR', 'BETWEEN'],
      task: ['Display StaffName and Birth Year (obtained from the year of StaffDOB) for every staff who was born between 1990 and 1995.',
        'Tampilkan StaffName dan Birth Year (didapat dari tahun StaffDOB) untuk setiap staff yang lahir antara tahun 1990 dan 1995.'],
      sql: `SELECT StaffName, YEAR(StaffDOB) AS \`Birth Year\`
FROM MsStaff
WHERE YEAR(StaffDOB) BETWEEN 1990 AND 1995;`,
      hints: [['YEAR(date) returns the year as a number. BETWEEN includes both ends.', 'YEAR(tanggal) menghasilkan tahun berupa angka. BETWEEN termasuk kedua ujungnya.'],
        ['A name with a space needs backticks: AS `Birth Year`. In WHERE, repeat YEAR(StaffDOB).', 'Nama dengan spasi butuh backtick: AS `Birth Year`. Di WHERE, tulis ulang YEAR(StaffDOB).']],
      explain: ['WHERE runs before SELECT gives the alias, so WHERE `Birth Year` BETWEEN ... fails with "Unknown column".',
        'WHERE dijalankan sebelum SELECT memberi alias, jadi WHERE `Birth Year` BETWEEN ... gagal dengan "Unknown column".']
    },
    {
      topic: 'select', tables: ['TransactionHeader', 'MsCustomer', 'TransactionDetail', 'MsWallet'], keys: ['JOIN'],
      task: ['Display TransactionID, CustomerName, WalletColor, and Quantity for every transaction detail whose Quantity is more than 2.',
        'Tampilkan TransactionID, CustomerName, WalletColor, dan Quantity untuk setiap detail transaksi yang Quantity-nya lebih dari 2.'],
      sql: `SELECT th.TransactionID, CustomerName, WalletColor, Quantity
FROM TransactionHeader th
JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE Quantity > 2;`,
      hints: [['Four tables: TransactionHeader → MsCustomer, TransactionHeader → TransactionDetail → MsWallet.', 'Empat tabel: TransactionHeader → MsCustomer, TransactionHeader → TransactionDetail → MsWallet.'],
        ['TransactionID exists in two tables, so write th.TransactionID.', 'TransactionID ada di dua tabel, jadi tulis th.TransactionID.']],
      explain: ['Each JOIN adds one table with its own ON. A column found in two joined tables must be prefixed, otherwise it is "ambiguous".',
        'Setiap JOIN menambah satu tabel dengan ON-nya sendiri. Kolom yang ada di dua tabel harus diberi awalan, jika tidak akan "ambiguous".']
    },
    {
      topic: 'select', tables: ['TransactionDetail'], keys: ['SUM', 'GROUP BY'],
      task: ['Display WalletID and Total Sold (obtained from the total Quantity) for every wallet that has been sold.',
        'Tampilkan WalletID dan Total Sold (didapat dari total Quantity) untuk setiap dompet yang pernah terjual.'],
      sql: `SELECT WalletID, SUM(Quantity) AS \`Total Sold\`
FROM TransactionDetail
GROUP BY WalletID;`,
      hints: [['GROUP BY WalletID makes one row per wallet; SUM adds the quantities in each group.', 'GROUP BY WalletID membuat satu baris per dompet; SUM menjumlahkan quantity di setiap grup.'],
        ['SELECT WalletID, SUM(Quantity) AS `Total Sold` FROM TransactionDetail GROUP BY WalletID;', 'SELECT WalletID, SUM(Quantity) AS `Total Sold` FROM TransactionDetail GROUP BY WalletID;']],
      explain: ['Only wallets that appear in TransactionDetail form a group, so a wallet never sold (WA010) is not listed.',
        'Hanya dompet yang ada di TransactionDetail yang membentuk grup, jadi dompet yang belum terjual (WA010) tidak tampil.']
    },
    {
      topic: 'union', tables: ['MsWallet'], keys: ['LIKE', 'BETWEEN', 'UNION'],
      task: ["Display ID (obtained from WalletID), Color (obtained from WalletColor), and Price (obtained from WalletPrice) for every wallet whose WalletColor starts with 'B'. Then, combine it with ID, Color, and Price for every wallet whose WalletPrice is between 100000 and 150000.",
        "Tampilkan ID (didapat dari WalletID), Color (didapat dari WalletColor), dan Price (didapat dari WalletPrice) untuk setiap dompet yang WalletColor-nya diawali 'B'. Lalu, gabungkan dengan ID, Color, dan Price untuk setiap dompet yang WalletPrice-nya antara 100000 dan 150000."],
      sql: `SELECT WalletID AS ID, WalletColor AS Color, WalletPrice AS Price
FROM MsWallet
WHERE WalletColor LIKE 'B%'
UNION
SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletPrice BETWEEN 100000 AND 150000;`,
      hints: [["\"Starts with 'B'\" is LIKE 'B%'.", "\"Diawali 'B'\" adalah LIKE 'B%'."], ['BETWEEN 100000 AND 150000 includes both ends.', 'BETWEEN 100000 AND 150000 termasuk kedua ujungnya.']],
      explain: ["% matches any text. 'B%' means the color begins with B (Black, Brown). WA003 matches both halves but shows once.",
        "% cocok dengan teks apa pun. 'B%' berarti warnanya diawali B (Black, Brown). WA003 cocok di kedua bagian tetapi muncul sekali."]
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['IS NOT NULL', 'UNION'],
      task: ["Display Name (obtained from CustomerName) and Phone (obtained from CustomerPhone) for every customer whose CustomerPhone is not empty and whose CustomerGender is 'Male'. Then, combine it with Name (obtained from StaffName) and Phone (obtained from StaffPhone) for every staff who was born before 1992.",
        "Tampilkan Name (didapat dari CustomerName) dan Phone (didapat dari CustomerPhone) untuk setiap customer yang CustomerPhone-nya tidak kosong dan CustomerGender-nya 'Male'. Lalu, gabungkan dengan Name (didapat dari StaffName) dan Phone (didapat dari StaffPhone) untuk setiap staff yang lahir sebelum tahun 1992."],
      sql: `SELECT CustomerName AS Name, CustomerPhone AS Phone
FROM MsCustomer
WHERE CustomerPhone IS NOT NULL AND CustomerGender = 'Male'
UNION
SELECT StaffName, StaffPhone
FROM MsStaff
WHERE YEAR(StaffDOB) < 1992;`,
      hints: [['"Not empty" is IS NOT NULL. Join two conditions with AND.', '"Tidak kosong" adalah IS NOT NULL. Gabungkan dua kondisi dengan AND.'],
        ["Born before 1992: YEAR(StaffDOB) < 1992 (or StaffDOB < '1992-01-01').", "Lahir sebelum 1992: YEAR(StaffDOB) < 1992 (atau StaffDOB < '1992-01-01')."]],
      explain: ['Each SELECT in a UNION has its own WHERE; conditions do not carry over.', 'Setiap SELECT dalam UNION punya WHERE sendiri; kondisinya tidak terbawa.']
    },
    {
      topic: 'union', tables: ['TransactionDetail', 'MsWallet'], keys: ['JOIN', 'UNION ALL'],
      task: ["Display WalletColor for every wallet bought in transaction 'TR001'. Then, combine it with WalletColor for every wallet bought in transaction 'TR012', keeping the duplicate rows.",
        "Tampilkan WalletColor untuk setiap dompet yang dibeli pada transaksi 'TR001'. Lalu, gabungkan dengan WalletColor untuk setiap dompet yang dibeli pada transaksi 'TR012', dengan tetap menampilkan baris duplikat."],
      sql: `SELECT WalletColor
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE TransactionID = 'TR001'
UNION ALL
SELECT WalletColor
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE TransactionID = 'TR012';`,
      hints: [['Each half joins TransactionDetail with MsWallet.', 'Setiap bagian men-JOIN TransactionDetail dengan MsWallet.'], ['Keeping duplicates means UNION ALL.', 'Tetap menampilkan duplikat berarti UNION ALL.']],
      explain: ["'Black' appears three times with UNION ALL. With UNION it would appear once.", "'Black' muncul tiga kali dengan UNION ALL. Dengan UNION hanya sekali."]
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['LIKE', 'UNION'],
      task: ["Display Name (obtained from CustomerName) for every customer whose CustomerName ends with 'a'. Then, combine it with Name (obtained from StaffName) for every staff whose StaffName ends with 'a'.",
        "Tampilkan Name (didapat dari CustomerName) untuk setiap customer yang CustomerName-nya diakhiri 'a'. Lalu, gabungkan dengan Name (didapat dari StaffName) untuk setiap staff yang StaffName-nya diakhiri 'a'."],
      sql: `SELECT CustomerName AS Name
FROM MsCustomer
WHERE CustomerName LIKE '%a'
UNION
SELECT StaffName
FROM MsStaff
WHERE StaffName LIKE '%a';`,
      hints: [["\"Ends with 'a'\" puts the % first: LIKE '%a'.", "\"Diakhiri 'a'\" menaruh % di depan: LIKE '%a'."], ["SELECT CustomerName AS Name FROM MsCustomer WHERE CustomerName LIKE '%a' UNION ...", "SELECT CustomerName AS Name FROM MsCustomer WHERE CustomerName LIKE '%a' UNION ..."]],
      explain: ["'a%' = starts with a, '%a' = ends with a, '%a%' = contains a.", "'a%' = diawali a, '%a' = diakhiri a, '%a%' = mengandung a."]
    },
    {
      topic: 'order', tables: ['MsStaff'], keys: ['ORDER BY'], ordered: true,
      task: ['Display StaffName, StaffGender, and StaffDOB for every staff. Then, sort it based on StaffGender alphabetically, then by StaffDOB from the youngest staff.',
        'Tampilkan StaffName, StaffGender, dan StaffDOB untuk setiap staff. Lalu, urutkan berdasarkan StaffGender sesuai abjad, lalu StaffDOB dari staff yang paling muda.'],
      sql: `SELECT StaffName, StaffGender, StaffDOB
FROM MsStaff
ORDER BY StaffGender ASC, StaffDOB DESC;`,
      hints: [['ORDER BY can take several columns separated by commas.', 'ORDER BY bisa berisi beberapa kolom dipisah koma.'],
        ['The youngest has the latest date, so StaffDOB DESC.', 'Yang paling muda punya tanggal paling baru, jadi StaffDOB DESC.']],
      explain: ['The second column only decides the order when the first one is equal. DESC applies only to the column right before it.',
        'Kolom kedua hanya menentukan urutan jika kolom pertama sama. DESC hanya berlaku untuk kolom tepat di depannya.']
    },
    {
      topic: 'order', tables: ['MsWallet'], keys: ['ORDER BY', 'LIMIT'], ordered: true,
      task: ['Display WalletID, WalletColor, and WalletPrice of the 3 wallets with the highest WalletPrice.', 'Tampilkan WalletID, WalletColor, dan WalletPrice dari 3 dompet dengan WalletPrice tertinggi.'],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
ORDER BY WalletPrice DESC
LIMIT 3;`,
      hints: [['Sort from the highest, then keep only the first rows.', 'Urutkan dari tertinggi, lalu ambil baris pertamanya saja.'], ['MariaDB writes LIMIT n at the very end (not TOP).', 'MariaDB menulis LIMIT n di paling akhir (bukan TOP).']],
      explain: ['LIMIT runs after ORDER BY, so it keeps the top rows of the sorted result.', 'LIMIT dijalankan setelah ORDER BY, jadi yang diambil adalah baris teratas dari hasil yang sudah urut.']
    },
    {
      topic: 'alter', tables: ['MsCustomer'], keys: ['ALTER TABLE', 'MODIFY'],
      task: ['Change the data type of CustomerPhone on the MsCustomer table to VARCHAR(20).', 'Ubah tipe data CustomerPhone pada tabel MsCustomer menjadi VARCHAR(20).'],
      sql: 'ALTER TABLE MsCustomer MODIFY CustomerPhone VARCHAR(20);',
      hints: [['MariaDB changes a column type with MODIFY.', 'MariaDB mengubah tipe kolom dengan MODIFY.'], ['ALTER TABLE MsCustomer MODIFY CustomerPhone VARCHAR(20);', 'ALTER TABLE MsCustomer MODIFY CustomerPhone VARCHAR(20);']],
      explain: ['MODIFY [COLUMN] name new_definition. ALTER COLUMN ... VARCHAR(20) is SQL Server and fails in MariaDB.',
        'MODIFY [COLUMN] nama definisi_baru. ALTER COLUMN ... VARCHAR(20) adalah SQL Server dan gagal di MariaDB.']
    },
    {
      topic: 'alter', tables: ['MsCustomer'], keys: ['ALTER TABLE', 'CONSTRAINT', 'CHECK', 'BETWEEN'],
      task: ["Add CustomerPoint as a new column on the MsCustomer table with INT data type and add a constraint named 'CheckCustomerPoint' on the MsCustomer table to validate that CustomerPoint must be between 0 and 1000.",
        "Tambahkan CustomerPoint sebagai kolom baru pada tabel MsCustomer dengan tipe data INT dan tambahkan constraint bernama 'CheckCustomerPoint' pada tabel MsCustomer untuk memvalidasi bahwa CustomerPoint harus antara 0 dan 1000."],
      sql: `ALTER TABLE MsCustomer ADD CustomerPoint INT;
ALTER TABLE MsCustomer ADD CONSTRAINT CheckCustomerPoint CHECK (CustomerPoint BETWEEN 0 AND 1000);`,
      hints: [['Use two separate ALTER TABLE statements: first the column, then the constraint.', 'Gunakan dua perintah ALTER TABLE terpisah: kolom dulu, lalu constraint.'],
        ['ALTER TABLE MsCustomer ADD CONSTRAINT CheckCustomerPoint CHECK (CustomerPoint BETWEEN 0 AND 1000);', 'ALTER TABLE MsCustomer ADD CONSTRAINT CheckCustomerPoint CHECK (CustomerPoint BETWEEN 0 AND 1000);']],
      explain: ["The lab's older MariaDB does not run ADD column and ADD CONSTRAINT together in one statement, so split them and end each with ;",
        'MariaDB versi lama di lab tidak menjalankan ADD kolom dan ADD CONSTRAINT sekaligus dalam satu perintah, jadi pisahkan dan akhiri masing-masing dengan ;']
    },
    {
      topic: 'view', tables: ['MsCustomer'], keys: ['CREATE VIEW', 'IS NULL'],
      task: ["Create a view named 'ViewCustomerNoPhone' to display CustomerID and CustomerName for every customer whose CustomerPhone is empty.",
        "Buat view bernama 'ViewCustomerNoPhone' untuk menampilkan CustomerID dan CustomerName untuk setiap customer yang CustomerPhone-nya kosong."],
      sql: `CREATE VIEW ViewCustomerNoPhone AS
SELECT CustomerID, CustomerName
FROM MsCustomer
WHERE CustomerPhone IS NULL;`,
      hints: [['Empty means NULL.', 'Kosong berarti NULL.'], ['... WHERE CustomerPhone IS NULL', '... WHERE CustomerPhone IS NULL']],
      explain: ['CustomerPhone = NULL would make the view empty; IS NULL finds the missing values.', 'CustomerPhone = NULL akan membuat view kosong; IS NULL menemukan nilai yang kosong.']
    },
    {
      topic: 'view', tables: ['MsStaff'], keys: ['CREATE VIEW', 'LEFT', 'LIKE'],
      task: ["Create a view named 'ViewStaffInitial' to display Initial (obtained from the first character of StaffName), StaffName, and StaffPhone for every staff whose StaffName contains 'an'.",
        "Buat view bernama 'ViewStaffInitial' untuk menampilkan Initial (didapat dari karakter pertama StaffName), StaffName, dan StaffPhone untuk setiap staff yang StaffName-nya mengandung 'an'."],
      sql: `CREATE VIEW ViewStaffInitial AS
SELECT LEFT(StaffName, 1) AS Initial, StaffName, StaffPhone
FROM MsStaff
WHERE StaffName LIKE '%an%';`,
      hints: [['LEFT(text, n) takes the first n characters.', 'LEFT(teks, n) mengambil n karakter pertama.'], ["SELECT LEFT(StaffName, 1) AS Initial, ... WHERE StaffName LIKE '%an%'", "SELECT LEFT(StaffName, 1) AS Initial, ... WHERE StaffName LIKE '%an%'"]],
      explain: ["SUBSTRING(StaffName, 1, 1) gives the same result. 'Andi' matches '%an%' because LIKE ignores upper/lower case.",
        "SUBSTRING(StaffName, 1, 1) memberi hasil sama. 'Andi' cocok dengan '%an%' karena LIKE tidak membedakan huruf besar/kecil."]
    },
    {
      topic: 'view', tables: ['TransactionHeader', 'MsStaff', 'MsCustomer'], keys: ['CREATE VIEW', 'JOIN', 'BETWEEN'],
      task: ["Create a view named 'ViewTransactionStaff' to display TransactionID, StaffName, CustomerName, and TransactionDate for every transaction made between '2025-03-01' and '2025-05-31'.",
        "Buat view bernama 'ViewTransactionStaff' untuk menampilkan TransactionID, StaffName, CustomerName, dan TransactionDate untuk setiap transaksi yang dibuat antara '2025-03-01' dan '2025-05-31'."],
      sql: `CREATE VIEW ViewTransactionStaff AS
SELECT TransactionID, StaffName, CustomerName, TransactionDate
FROM TransactionHeader th
JOIN MsStaff ms ON th.StaffID = ms.StaffID
JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID
WHERE TransactionDate BETWEEN '2025-03-01' AND '2025-05-31';`,
      hints: [['JOIN TransactionHeader with MsStaff and with MsCustomer.', 'JOIN TransactionHeader dengan MsStaff dan dengan MsCustomer.'], ["WHERE TransactionDate BETWEEN '2025-03-01' AND '2025-05-31'", "WHERE TransactionDate BETWEEN '2025-03-01' AND '2025-05-31'"]],
      explain: ["Dates are written as 'YYYY-MM-DD' and compare in calendar order.", "Tanggal ditulis sebagai 'YYYY-MM-DD' dan dibandingkan sesuai urutan kalender."]
    },
    {
      topic: 'view', tables: ['MsWallet', 'TransactionDetail'], keys: ['CREATE VIEW', 'SUM', 'JOIN', 'GROUP BY'],
      task: ["Create a view named 'ViewWalletSold' to display WalletID, WalletColor, and Total Sold (obtained from the total Quantity) for every wallet that has been sold.",
        "Buat view bernama 'ViewWalletSold' untuk menampilkan WalletID, WalletColor, dan Total Sold (didapat dari total Quantity) untuk setiap dompet yang pernah terjual."],
      sql: `CREATE VIEW ViewWalletSold AS
SELECT mw.WalletID, WalletColor, SUM(Quantity) AS \`Total Sold\`
FROM MsWallet mw
JOIN TransactionDetail td ON mw.WalletID = td.WalletID
GROUP BY mw.WalletID, WalletColor;`,
      hints: [['JOIN MsWallet with TransactionDetail, then GROUP BY the wallet.', 'JOIN MsWallet dengan TransactionDetail, lalu GROUP BY dompet.'], ['SUM(Quantity) AS `Total Sold` ... GROUP BY mw.WalletID, WalletColor', 'SUM(Quantity) AS `Total Sold` ... GROUP BY mw.WalletID, WalletColor']],
      explain: ['WalletID is in both tables, so write mw.WalletID. Group by the ID so two wallets with the same color stay separate.',
        'WalletID ada di kedua tabel, jadi tulis mw.WalletID. Kelompokkan dengan ID agar dua dompet berwarna sama tetap terpisah.']
    },
    {
      topic: 'update', tables: ['MsWallet'], keys: ['UPDATE', 'LIKE'],
      task: ["Update wallet data from MsWallet by increasing its price by 10% for every wallet whose WalletColor contains 'r'.",
        "Ubah data dompet di MsWallet dengan menaikkan harganya sebesar 10% untuk setiap dompet yang WalletColor-nya mengandung 'r'."],
      sql: `UPDATE MsWallet
SET WalletPrice = WalletPrice * 1.1
WHERE WalletColor LIKE '%r%';`,
      hints: [['+10% is the same as multiplying by 1.1.', '+10% sama dengan dikali 1.1.'], ["WHERE WalletColor LIKE '%r%'", "WHERE WalletColor LIKE '%r%'"]],
      explain: ["Brown, Red, Grey, Maroon and Green all contain 'r' (LIKE ignores upper/lower case).", "Brown, Red, Grey, Maroon, dan Green mengandung 'r' (LIKE tidak membedakan huruf besar/kecil)."]
    },
    {
      topic: 'update', tables: ['MsCustomer'], keys: ['UPDATE', 'IS NULL'],
      task: ["Update customer data from MsCustomer by changing CustomerPhone to '000000000000' for every customer whose CustomerPhone is empty.",
        "Ubah data customer di MsCustomer dengan mengganti CustomerPhone menjadi '000000000000' untuk setiap customer yang CustomerPhone-nya kosong."],
      sql: `UPDATE MsCustomer
SET CustomerPhone = '000000000000'
WHERE CustomerPhone IS NULL;`,
      hints: [['Find the empty values with IS NULL.', 'Cari nilai kosong dengan IS NULL.'], ["SET CustomerPhone = '000000000000' WHERE CustomerPhone IS NULL", "SET CustomerPhone = '000000000000' WHERE CustomerPhone IS NULL"]],
      explain: ['CustomerPhone is VARCHAR, so the value needs quotes; without them the leading zeros would be lost.', 'CustomerPhone bertipe VARCHAR, jadi nilainya perlu kutip; tanpa kutip angka 0 di depan akan hilang.']
    },
    {
      topic: 'delete', tables: ['TransactionDetail'], keys: ['DELETE'],
      task: ['Delete transaction detail data from TransactionDetail for every detail whose Quantity is more than 4.', 'Hapus data detail transaksi dari TransactionDetail untuk setiap detail yang Quantity-nya lebih dari 4.'],
      sql: `DELETE FROM TransactionDetail
WHERE Quantity > 4;`,
      hints: [['DELETE FROM table WHERE condition', 'DELETE FROM tabel WHERE kondisi'], ['WHERE Quantity > 4', 'WHERE Quantity > 4']],
      explain: ['Three rows match: TR005 (5), TR006 WA009 (6) and TR010 (5).', 'Tiga baris cocok: TR005 (5), TR006 WA009 (6), dan TR010 (5).']
    },
    {
      topic: 'delete', tables: ['MsCustomer'], keys: ['DELETE', 'LIKE'],
      task: ["Delete customer data from MsCustomer for every customer whose CustomerName starts with 'J'.", "Hapus data customer dari MsCustomer untuk setiap customer yang CustomerName-nya diawali 'J'."],
      sql: `DELETE FROM MsCustomer
WHERE CustomerName LIKE 'J%';`,
      hints: [["\"Starts with 'J'\" is LIKE 'J%'.", "\"Diawali 'J'\" adalah LIKE 'J%'."], ["DELETE FROM MsCustomer WHERE CustomerName LIKE 'J%';", "DELETE FROM MsCustomer WHERE CustomerName LIKE 'J%';"]],
      explain: ["'%J%' would also delete Fajar Hidayat together with Fajar's transactions, because the foreign keys cascade.", "'%J%' juga akan menghapus Fajar Hidayat beserta transaksinya, karena foreign key-nya cascade."]
    }
  ]
});
