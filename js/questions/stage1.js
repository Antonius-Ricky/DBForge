// Stage 1 · Copper: basics with first JOIN and IN.
// Text is [English, Bahasa Indonesia]; keys are shown after the task, exam style: (SELECT, JOIN).
DBF.stages.push({
  key: 'copper',
  name: ['Copper Forge', 'Tempa Tembaga'],
  blurb: ['First sparks: WHERE, IN and a first JOIN.', 'Percikan pertama: WHERE, IN, dan JOIN pertama.'],
  questions: [
    {
      topic: 'select', tables: ['MsStaff'], keys: ['SELECT'],
      task: ["Display StaffName, StaffGender, and StaffPhone for every staff whose StaffGender is 'Female'.",
        "Tampilkan StaffName, StaffGender, dan StaffPhone untuk setiap staff yang StaffGender-nya 'Female'."],
      sql: `SELECT StaffName, StaffGender, StaffPhone
FROM MsStaff
WHERE StaffGender = 'Female';`,
      hints: [['List the columns after SELECT, then filter with WHERE.', 'Tulis kolom setelah SELECT, lalu saring dengan WHERE.'],
        ["Text values go in single quotes: WHERE StaffGender = 'Female'", "Nilai teks ditulis dengan kutip satu: WHERE StaffGender = 'Female'"]],
      explain: ['SELECT picks the columns, FROM picks the table, WHERE keeps only the rows where the condition is true.',
        'SELECT memilih kolom, FROM memilih tabel, WHERE hanya menyimpan baris yang kondisinya benar.']
    },
    {
      topic: 'select', tables: ['MsCustomer'], keys: ['SELECT', 'IN'],
      task: ["Display CustomerName, CustomerGender, and CustomerAddress for every customer whose CustomerID is 'CU002', 'CU005', or 'CU009'.",
        "Tampilkan CustomerName, CustomerGender, dan CustomerAddress untuk setiap customer yang CustomerID-nya 'CU002', 'CU005', atau 'CU009'."],
      sql: `SELECT CustomerName, CustomerGender, CustomerAddress
FROM MsCustomer
WHERE CustomerID IN ('CU002', 'CU005', 'CU009');`,
      hints: [['IN checks a value against a list: column IN (value1, value2, ...).', 'IN mencocokkan nilai dengan daftar: kolom IN (nilai1, nilai2, ...).'],
        ["WHERE CustomerID IN ('CU002', 'CU005', 'CU009')", "WHERE CustomerID IN ('CU002', 'CU005', 'CU009')"]],
      explain: ["IN (...) is a short way to write several ORs: CustomerID = 'CU002' OR CustomerID = 'CU005' OR ...",
        "IN (...) adalah cara singkat menulis beberapa OR: CustomerID = 'CU002' OR CustomerID = 'CU005' OR ..."]
    },
    {
      topic: 'select', tables: ['TransactionHeader', 'MsStaff'], keys: ['SELECT', 'JOIN'],
      task: ["Display TransactionID, StaffName, and TransactionDate for every transaction handled by a staff whose StaffGender is 'Female'.",
        "Tampilkan TransactionID, StaffName, dan TransactionDate untuk setiap transaksi yang ditangani staff dengan StaffGender 'Female'."],
      sql: `SELECT TransactionID, StaffName, TransactionDate
FROM TransactionHeader th
JOIN MsStaff ms ON th.StaffID = ms.StaffID
WHERE StaffGender = 'Female';`,
      hints: [['TransactionHeader only has StaffID. JOIN MsStaff to get StaffName and StaffGender.', 'TransactionHeader hanya punya StaffID. JOIN ke MsStaff untuk mendapat StaffName dan StaffGender.'],
        ['FROM TransactionHeader th JOIN MsStaff ms ON th.StaffID = ms.StaffID', 'FROM TransactionHeader th JOIN MsStaff ms ON th.StaffID = ms.StaffID']],
      explain: ['JOIN ... ON pairs rows whose StaffID is equal in both tables. th and ms are short table aliases.',
        'JOIN ... ON memasangkan baris yang StaffID-nya sama di kedua tabel. th dan ms adalah alias tabel.']
    },
    {
      topic: 'select', tables: ['TransactionDetail', 'MsWallet'], keys: ['JOIN', 'IN'],
      task: ["Display TransactionID, WalletColor, WalletPrice, and Quantity for every transaction detail whose WalletColor is 'Black' or 'Brown'.",
        "Tampilkan TransactionID, WalletColor, WalletPrice, dan Quantity untuk setiap detail transaksi yang WalletColor-nya 'Black' atau 'Brown'."],
      sql: `SELECT TransactionID, WalletColor, WalletPrice, Quantity
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE WalletColor IN ('Black', 'Brown');`,
      hints: [['WalletColor and WalletPrice are in MsWallet; JOIN it on WalletID.', 'WalletColor dan WalletPrice ada di MsWallet; JOIN dengan WalletID.'],
        ["... WHERE WalletColor IN ('Black', 'Brown')", "... WHERE WalletColor IN ('Black', 'Brown')"]],
      explain: ['A JOIN and an IN filter work together: first the tables are paired, then WHERE keeps the black and brown wallets.',
        'JOIN dan filter IN bekerja bersama: tabel dipasangkan dulu, lalu WHERE menyimpan dompet hitam dan cokelat.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['UNION'],
      task: ["Display Name (obtained from CustomerName) and Phone (obtained from CustomerPhone) for every customer whose CustomerGender is 'Female'. Then, combine it with Name (obtained from StaffName) and Phone (obtained from StaffPhone) for every staff whose StaffGender is 'Female'.",
        "Tampilkan Name (didapat dari CustomerName) dan Phone (didapat dari CustomerPhone) untuk setiap customer yang CustomerGender-nya 'Female'. Lalu, gabungkan dengan Name (didapat dari StaffName) dan Phone (didapat dari StaffPhone) untuk setiap staff yang StaffGender-nya 'Female'."],
      sql: `SELECT CustomerName AS Name, CustomerPhone AS Phone
FROM MsCustomer
WHERE CustomerGender = 'Female'
UNION
SELECT StaffName, StaffPhone
FROM MsStaff
WHERE StaffGender = 'Female';`,
      hints: [['Write two SELECTs with the same number of columns and put UNION between them.', 'Tulis dua SELECT dengan jumlah kolom sama dan taruh UNION di antaranya.'],
        ['The result takes its column names from the first SELECT, so the aliases go there.', 'Nama kolom hasil diambil dari SELECT pertama, jadi alias ditulis di sana.']],
      explain: ['UNION stacks the rows of both SELECTs and removes duplicates. Only the first SELECT needs AS Name, AS Phone.',
        'UNION menumpuk baris dari kedua SELECT dan membuang duplikat. Hanya SELECT pertama yang perlu AS Name, AS Phone.']
    },
    {
      topic: 'union', tables: ['MsWallet'], keys: ['UNION'],
      task: ["Display WalletID, WalletColor, and WalletPrice for every wallet whose WalletPrice is more than 400000. Then, combine it with WalletID, WalletColor, and WalletPrice for every wallet whose WalletColor is 'Black'.",
        "Tampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang WalletPrice-nya lebih dari 400000. Lalu, gabungkan dengan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang WalletColor-nya 'Black'."],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletPrice > 400000
UNION
SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletColor = 'Black';`,
      hints: [['Both halves read MsWallet, each with its own WHERE.', 'Kedua bagian membaca MsWallet, masing-masing dengan WHERE sendiri.'],
        ["... WHERE WalletPrice > 400000 UNION SELECT WalletID, WalletColor, WalletPrice FROM MsWallet WHERE WalletColor = 'Black'", "... WHERE WalletPrice > 400000 UNION SELECT WalletID, WalletColor, WalletPrice FROM MsWallet WHERE WalletColor = 'Black'"]],
      explain: ['WA008 is black and costs 480000, so it matches both halves but appears once: UNION removes duplicate rows.',
        'WA008 berwarna hitam dan seharga 480000, jadi cocok di kedua bagian tetapi muncul sekali: UNION membuang baris duplikat.']
    },
    {
      topic: 'union', tables: ['TransactionHeader'], keys: ['UNION ALL'],
      task: ["Display TransactionID for every transaction handled by 'ST001'. Then, combine it with TransactionID for every transaction made by 'CU001', keeping the duplicate rows.",
        "Tampilkan TransactionID untuk setiap transaksi yang ditangani 'ST001'. Lalu, gabungkan dengan TransactionID untuk setiap transaksi yang dibuat 'CU001', dengan tetap menampilkan baris duplikat."],
      sql: `SELECT TransactionID
FROM TransactionHeader
WHERE StaffID = 'ST001'
UNION ALL
SELECT TransactionID
FROM TransactionHeader
WHERE CustomerID = 'CU001';`,
      hints: [['UNION removes duplicates; UNION ALL keeps them.', 'UNION membuang duplikat; UNION ALL menyimpannya.'],
        ["... WHERE StaffID = 'ST001' UNION ALL SELECT TransactionID FROM TransactionHeader WHERE CustomerID = 'CU001'", "... WHERE StaffID = 'ST001' UNION ALL SELECT TransactionID FROM TransactionHeader WHERE CustomerID = 'CU001'"]],
      explain: ['TR001 and TR012 match both parts, so UNION ALL shows them twice (6 rows). UNION would show 4.',
        'TR001 dan TR012 cocok di kedua bagian, jadi UNION ALL menampilkannya dua kali (6 baris). UNION hanya 4.']
    },
    {
      topic: 'union', tables: ['MsStaff', 'MsCustomer'], keys: ['IN', 'UNION'],
      task: ["Display ID (obtained from StaffID) and Name (obtained from StaffName) for every staff whose StaffID is 'ST001' or 'ST002'. Then, combine it with ID (obtained from CustomerID) and Name (obtained from CustomerName) for every customer whose CustomerID is 'CU009' or 'CU010'.",
        "Tampilkan ID (didapat dari StaffID) dan Name (didapat dari StaffName) untuk setiap staff yang StaffID-nya 'ST001' atau 'ST002'. Lalu, gabungkan dengan ID (didapat dari CustomerID) dan Name (didapat dari CustomerName) untuk setiap customer yang CustomerID-nya 'CU009' atau 'CU010'."],
      sql: `SELECT StaffID AS ID, StaffName AS Name
FROM MsStaff
WHERE StaffID IN ('ST001', 'ST002')
UNION
SELECT CustomerID, CustomerName
FROM MsCustomer
WHERE CustomerID IN ('CU009', 'CU010');`,
      hints: [['Use IN for each list of IDs.', 'Gunakan IN untuk setiap daftar ID.'],
        ["SELECT StaffID AS ID, StaffName AS Name FROM MsStaff WHERE StaffID IN ('ST001', 'ST002') UNION ...", "SELECT StaffID AS ID, StaffName AS Name FROM MsStaff WHERE StaffID IN ('ST001', 'ST002') UNION ..."]],
      explain: ['UNION matches columns by position: the first column of each SELECT goes into ID, the second into Name.',
        'UNION mencocokkan kolom berdasarkan posisi: kolom pertama setiap SELECT masuk ke ID, kolom kedua ke Name.']
    },
    {
      topic: 'order', tables: ['MsWallet'], keys: ['ORDER BY'], ordered: true,
      task: ['Display WalletID, WalletColor, and WalletPrice for every wallet. Then, sort it based on WalletPrice from the highest.',
        'Tampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet. Lalu, urutkan berdasarkan WalletPrice dari yang tertinggi.'],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
ORDER BY WalletPrice DESC;`,
      hints: [['Sorting is done with ORDER BY at the end.', 'Pengurutan dilakukan dengan ORDER BY di akhir.'], ['Highest first is DESC.', 'Tertinggi dulu berarti DESC.']],
      explain: ['ORDER BY sorts ascending (ASC) by default; DESC puts the biggest value first.', 'ORDER BY mengurutkan menaik (ASC) secara default; DESC menaruh nilai terbesar di atas.']
    },
    {
      topic: 'order', tables: ['MsCustomer'], keys: ['ORDER BY'], ordered: true,
      task: ["Display CustomerName and CustomerDOB for every customer whose CustomerGender is 'Male'. Then, sort it based on CustomerDOB from the oldest customer.",
        "Tampilkan CustomerName dan CustomerDOB untuk setiap customer yang CustomerGender-nya 'Male'. Lalu, urutkan berdasarkan CustomerDOB dari customer yang paling tua."],
      sql: `SELECT CustomerName, CustomerDOB
FROM MsCustomer
WHERE CustomerGender = 'Male'
ORDER BY CustomerDOB ASC;`,
      hints: [['The oldest customer has the earliest date of birth.', 'Customer paling tua punya tanggal lahir paling awal.'],
        ['So sort the date ascending: ORDER BY CustomerDOB ASC', 'Jadi urutkan tanggal menaik: ORDER BY CustomerDOB ASC']],
      explain: ['Earlier dates are smaller, so "oldest first" means ascending dates.', 'Tanggal yang lebih awal bernilai lebih kecil, jadi "paling tua dulu" berarti tanggal menaik.']
    },
    {
      topic: 'alter', tables: ['MsStaff'], keys: ['ALTER TABLE', 'ADD'],
      task: ['Add StaffEmail as a new column on the MsStaff table with VARCHAR(50) data type.', 'Tambahkan StaffEmail sebagai kolom baru pada tabel MsStaff dengan tipe data VARCHAR(50).'],
      sql: 'ALTER TABLE MsStaff ADD StaffEmail VARCHAR(50);',
      hints: [['Changing a table structure starts with ALTER TABLE table_name.', 'Mengubah struktur tabel dimulai dengan ALTER TABLE nama_tabel.'],
        ['ALTER TABLE MsStaff ADD StaffEmail VARCHAR(50);', 'ALTER TABLE MsStaff ADD StaffEmail VARCHAR(50);']],
      explain: ['ADD (or ADD COLUMN) creates the column; existing rows get NULL. VARCHAR always needs a length in MariaDB.',
        'ADD (atau ADD COLUMN) membuat kolom; baris lama berisi NULL. VARCHAR di MariaDB selalu butuh panjang.']
    },
    {
      topic: 'alter', tables: ['MsWallet'], keys: ['ALTER TABLE', 'CONSTRAINT', 'CHECK'],
      task: ["Add a constraint named 'CheckWalletPrice' on the MsWallet table to validate that WalletPrice must be more than 0.",
        "Tambahkan constraint bernama 'CheckWalletPrice' pada tabel MsWallet untuk memvalidasi bahwa WalletPrice harus lebih dari 0."],
      sql: 'ALTER TABLE MsWallet ADD CONSTRAINT CheckWalletPrice CHECK (WalletPrice > 0);',
      hints: [['ADD CONSTRAINT name CHECK (condition)', 'ADD CONSTRAINT nama CHECK (kondisi)'], ['ALTER TABLE MsWallet ADD CONSTRAINT CheckWalletPrice CHECK (WalletPrice > 0);', 'ALTER TABLE MsWallet ADD CONSTRAINT CheckWalletPrice CHECK (WalletPrice > 0);']],
      explain: ['A CHECK constraint is a rule every row must follow. Naming it lets you DROP CONSTRAINT CheckWalletPrice later.',
        'CHECK constraint adalah aturan yang harus dipenuhi setiap baris. Memberi nama memudahkan DROP CONSTRAINT CheckWalletPrice nanti.']
    },
    {
      topic: 'view', tables: ['MsStaff'], keys: ['CREATE VIEW'],
      task: ["Create a view named 'ViewFemaleStaff' to display StaffID, StaffName, and StaffPhone for every staff whose StaffGender is 'Female'.",
        "Buat view bernama 'ViewFemaleStaff' untuk menampilkan StaffID, StaffName, dan StaffPhone untuk setiap staff yang StaffGender-nya 'Female'."],
      sql: `CREATE VIEW ViewFemaleStaff AS
SELECT StaffID, StaffName, StaffPhone
FROM MsStaff
WHERE StaffGender = 'Female';`,
      hints: [['A view is a saved SELECT: CREATE VIEW name AS SELECT ...', 'View adalah SELECT yang disimpan: CREATE VIEW nama AS SELECT ...'],
        ['CREATE VIEW ViewFemaleStaff AS SELECT StaffID, StaffName, StaffPhone FROM MsStaff WHERE ...', 'CREATE VIEW ViewFemaleStaff AS SELECT StaffID, StaffName, StaffPhone FROM MsStaff WHERE ...']],
      explain: ['After creating it, SELECT * FROM ViewFemaleStaff works like a table. The view stores the query, not a copy of the data.',
        'Setelah dibuat, SELECT * FROM ViewFemaleStaff bisa dipakai seperti tabel. View menyimpan query-nya, bukan salinan data.']
    },
    {
      topic: 'view', tables: ['MsWallet'], keys: ['CREATE VIEW'],
      task: ["Create a view named 'ViewCheapWallet' to display WalletID, WalletColor, and WalletPrice for every wallet whose WalletPrice is less than 150000.",
        "Buat view bernama 'ViewCheapWallet' untuk menampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang WalletPrice-nya kurang dari 150000."],
      sql: `CREATE VIEW ViewCheapWallet AS
SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletPrice < 150000;`,
      hints: [['Write and test the SELECT first, then put CREATE VIEW ViewCheapWallet AS in front.', 'Tulis dan uji SELECT-nya dulu, lalu tambahkan CREATE VIEW ViewCheapWallet AS di depannya.'], ['... WHERE WalletPrice < 150000', '... WHERE WalletPrice < 150000']],
      explain: ['< excludes 150000 itself, so WA003 (150000) is not in the view.', '< tidak termasuk 150000, jadi WA003 (150000) tidak masuk view.']
    },
    {
      topic: 'view', tables: ['TransactionHeader', 'MsCustomer'], keys: ['CREATE VIEW', 'JOIN'],
      task: ["Create a view named 'ViewTransactionCustomer' to display TransactionID, CustomerName, and TransactionDate for every transaction.",
        "Buat view bernama 'ViewTransactionCustomer' untuk menampilkan TransactionID, CustomerName, dan TransactionDate untuk setiap transaksi."],
      sql: `CREATE VIEW ViewTransactionCustomer AS
SELECT TransactionID, CustomerName, TransactionDate
FROM TransactionHeader th
JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID;`,
      hints: [['CustomerName is in MsCustomer; JOIN on CustomerID.', 'CustomerName ada di MsCustomer; JOIN dengan CustomerID.'], ['FROM TransactionHeader th JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID', 'FROM TransactionHeader th JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID']],
      explain: ['A view is a good place to keep a JOIN you need often.', 'View tempat yang tepat untuk menyimpan JOIN yang sering dipakai.']
    },
    {
      topic: 'view', tables: ['MsCustomer'], keys: ['CREATE VIEW', 'IN'],
      task: ["Create a view named 'ViewSelectedCustomer' to display CustomerID, CustomerName, and CustomerPhone for every customer whose CustomerID is 'CU001', 'CU004', or 'CU007'.",
        "Buat view bernama 'ViewSelectedCustomer' untuk menampilkan CustomerID, CustomerName, dan CustomerPhone untuk setiap customer yang CustomerID-nya 'CU001', 'CU004', atau 'CU007'."],
      sql: `CREATE VIEW ViewSelectedCustomer AS
SELECT CustomerID, CustomerName, CustomerPhone
FROM MsCustomer
WHERE CustomerID IN ('CU001', 'CU004', 'CU007');`,
      hints: [['Use IN with the three IDs.', 'Gunakan IN dengan tiga ID tersebut.'], ["WHERE CustomerID IN ('CU001', 'CU004', 'CU007')", "WHERE CustomerID IN ('CU001', 'CU004', 'CU007')"]],
      explain: ['IN keeps the query short and easy to extend with more IDs.', 'IN membuat query singkat dan mudah ditambah ID lain.']
    },
    {
      topic: 'update', tables: ['MsWallet'], keys: ['UPDATE'],
      task: ["Update the WalletPrice to 200000 for the wallet whose WalletID is 'WA006'.", "Ubah WalletPrice menjadi 200000 untuk dompet yang WalletID-nya 'WA006'."],
      sql: `UPDATE MsWallet
SET WalletPrice = 200000
WHERE WalletID = 'WA006';`,
      hints: [['UPDATE table SET column = value WHERE condition', 'UPDATE tabel SET kolom = nilai WHERE kondisi'], ['Without WHERE every wallet would cost 200000.', 'Tanpa WHERE semua dompet akan seharga 200000.']],
      explain: ['Filtering by the primary key (WalletID) changes exactly one row.', 'Menyaring dengan primary key (WalletID) mengubah tepat satu baris.']
    },
    {
      topic: 'update', tables: ['MsWallet'], keys: ['UPDATE'],
      task: ['Update wallet data from MsWallet by increasing its price by 25000 for every wallet whose WalletPrice is less than 100000.',
        'Ubah data dompet di MsWallet dengan menaikkan harganya sebesar 25000 untuk setiap dompet yang WalletPrice-nya kurang dari 100000.'],
      sql: `UPDATE MsWallet
SET WalletPrice = WalletPrice + 25000
WHERE WalletPrice < 100000;`,
      hints: [['The new value can use the old one: WalletPrice = WalletPrice + ...', 'Nilai baru bisa memakai nilai lama: WalletPrice = WalletPrice + ...'],
        ['UPDATE MsWallet SET WalletPrice = WalletPrice + 25000 WHERE WalletPrice < 100000;', 'UPDATE MsWallet SET WalletPrice = WalletPrice + 25000 WHERE WalletPrice < 100000;']],
      explain: ['WalletPrice on the right side is the value before the update, so each wallet gets its own price plus 25000.',
        'WalletPrice di sisi kanan adalah nilai sebelum update, jadi setiap dompet mendapat harganya sendiri ditambah 25000.']
    },
    {
      topic: 'delete', tables: ['MsCustomer'], keys: ['DELETE'],
      task: ["Delete customer data from MsCustomer for the customer whose CustomerID is 'CU010'.", "Hapus data customer dari MsCustomer untuk customer yang CustomerID-nya 'CU010'."],
      sql: `DELETE FROM MsCustomer
WHERE CustomerID = 'CU010';`,
      hints: [['MariaDB needs the word FROM: DELETE FROM table WHERE condition', 'MariaDB butuh kata FROM: DELETE FROM tabel WHERE kondisi'], ["DELETE FROM MsCustomer WHERE CustomerID = 'CU010';", "DELETE FROM MsCustomer WHERE CustomerID = 'CU010';"]],
      explain: ['DELETE MsCustomer WHERE ... (without FROM) is SQL Server syntax and fails in MariaDB.', 'DELETE MsCustomer WHERE ... (tanpa FROM) adalah sintaks SQL Server dan gagal di MariaDB.']
    },
    {
      topic: 'delete', tables: ['TransactionDetail'], keys: ['DELETE'],
      task: ["Delete the transaction detail of transaction 'TR001' for the wallet 'WA008'.", "Hapus detail transaksi pada transaksi 'TR001' untuk dompet 'WA008'."],
      sql: `DELETE FROM TransactionDetail
WHERE TransactionID = 'TR001' AND WalletID = 'WA008';`,
      hints: [['TransactionDetail has two key columns, so you need both in WHERE.', 'TransactionDetail punya dua kolom key, jadi keduanya perlu di WHERE.'],
        ["WHERE TransactionID = 'TR001' AND WalletID = 'WA008'", "WHERE TransactionID = 'TR001' AND WalletID = 'WA008'"]],
      explain: ["The primary key is (TransactionID, WalletID). Using only TransactionID = 'TR001' would delete both wallets of that transaction.",
        "Primary key-nya (TransactionID, WalletID). Jika hanya TransactionID = 'TR001', kedua dompet di transaksi itu akan terhapus."]
    }
  ]
});
