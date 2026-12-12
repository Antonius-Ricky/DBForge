// Study material. Text is [English, Bahasa Indonesia]; SQL stays in English.
// Each lesson: explanation, syntax, rules, examples from easiest to hardest, and ONE exercise.
(function (g) {
  const DBF = (g.DBF = g.DBF || {});
  const C = 'MsCustomer', S = 'MsStaff', W = 'MsWallet', T = 'TransactionHeader', D = 'TransactionDetail';
  // example: [title EN, title ID, note EN, note ID, sql]
  const ex = (en, id, noteEn, noteId, sql) => ({ title: [en, id], note: [noteEn, noteId], sql });

  DBF.lessons = [
    {
      id: 'select', topic: 'select', tables: [S], name: ['Select Data', 'Select Data'],
      intro: ['SELECT reads data from a table. You name the columns you want, the table they come from, and (optionally) a condition that decides which rows to show. It never changes the data.',
        'SELECT membaca data dari tabel. Kamu menyebut kolom yang diinginkan, tabel asalnya, dan (opsional) kondisi yang menentukan baris mana yang tampil. Data tidak pernah berubah.'],
      syntax: 'SELECT column1, column2\nFROM table_name\nWHERE condition;',
      points: [["* means every column.", '* berarti semua kolom.'],
        ["Text and dates go in single quotes: 'Female', '2025-01-31'. Numbers do not.", "Teks dan tanggal ditulis dengan kutip satu: 'Female', '2025-01-31'. Angka tidak."],
        ['Combine conditions with AND (all true) or OR (any true).', 'Gabungkan kondisi dengan AND (semua benar) atau OR (salah satu benar).'],
        ['An empty value is NULL: test it with IS NULL, never = NULL.', 'Nilai kosong adalah NULL: cek dengan IS NULL, bukan = NULL.']],
      examples: [
        ex('Every column', 'Semua kolom', 'The shortest query: all wallets.', 'Query paling singkat: semua dompet.', 'SELECT *\nFROM MsWallet;'),
        ex('Chosen columns', 'Kolom tertentu', 'List only what the question asks for, in that order.', 'Tulis hanya yang diminta soal, sesuai urutannya.', 'SELECT CustomerName, CustomerPhone\nFROM MsCustomer;'),
        ex('With a condition', 'Dengan kondisi', 'WHERE keeps the rows where the condition is true.', 'WHERE menyimpan baris yang kondisinya benar.', "SELECT WalletID, WalletColor, WalletPrice\nFROM MsWallet\nWHERE WalletPrice > 250000;"),
        ex('Several conditions and a new column name', 'Beberapa kondisi dan nama kolom baru', 'AS renames a column. Use `backticks` when the name has a space.', 'AS mengganti nama kolom. Pakai `backtick` jika nama mengandung spasi.',
          "SELECT CustomerName AS `Customer Name`, CustomerDOB AS `Birth Date`\nFROM MsCustomer\nWHERE CustomerGender = 'Female' AND CustomerDOB >= '1993-01-01';")],
      exercise: {
        keys: ['SELECT'], task: ["Display StaffName, StaffAddress, and StaffPhone for every male staff born before '1995-01-01'.", "Tampilkan StaffName, StaffAddress, dan StaffPhone untuk setiap staff laki-laki yang lahir sebelum '1995-01-01'."],
        sql: "SELECT StaffName, StaffAddress, StaffPhone\nFROM MsStaff\nWHERE StaffGender = 'Male' AND StaffDOB < '1995-01-01';",
        hints: [['Two conditions joined with AND.', 'Dua kondisi digabung dengan AND.'], ["StaffDOB < '1995-01-01'", "StaffDOB < '1995-01-01'"]],
        explain: ['"Born before" a date means the date of birth is smaller than it.', '"Lahir sebelum" suatu tanggal berarti tanggal lahirnya lebih kecil.']
      }
    },
    {
      id: 'union', topic: 'union', tables: [C, S], name: ['Select with Union', 'Select dengan Union'],
      intro: ['UNION stacks the results of two or more SELECTs into one table. Use it when the question says "Then, combine it with …".',
        'UNION menumpuk hasil dua SELECT atau lebih menjadi satu tabel. Dipakai saat soal berkata "Then, combine it with …" (lalu gabungkan dengan …).'],
      syntax: 'SELECT column1, column2 FROM table_a WHERE ...\nUNION\nSELECT column1, column2 FROM table_b WHERE ...;',
      points: [['Every SELECT must have the same number of columns, in the same order.', 'Setiap SELECT harus punya jumlah kolom yang sama dengan urutan sama.'],
        ['The result takes its column names from the first SELECT, so write aliases there.', 'Nama kolom hasil diambil dari SELECT pertama, jadi tulis alias di sana.'],
        ['UNION removes duplicate rows. UNION ALL keeps them.', 'UNION membuang baris duplikat. UNION ALL menyimpannya.']],
      examples: [
        ex('One column from two tables', 'Satu kolom dari dua tabel', 'All names of customers and staff.', 'Semua nama customer dan staff.', 'SELECT CustomerName AS Name\nFROM MsCustomer\nUNION\nSELECT StaffName\nFROM MsStaff;'),
        ex('Keep duplicates', 'Simpan duplikat', 'UNION ALL shows a color once per wallet, from both parts.', 'UNION ALL menampilkan warna sekali per dompet, dari kedua bagian.', "SELECT WalletColor FROM MsWallet WHERE WalletPrice > 400000\nUNION ALL\nSELECT WalletColor FROM MsWallet WHERE WalletColor = 'Black';"),
        ex('Label where a row came from', 'Beri label asal baris', "A fixed text column ('Customer') tells the parts apart.", "Kolom teks tetap ('Customer') membedakan asal baris.", "SELECT CustomerName AS Name, 'Customer' AS Role\nFROM MsCustomer\nWHERE CustomerGender = 'Female'\nUNION\nSELECT StaffName, 'Staff'\nFROM MsStaff\nWHERE StaffGender = 'Female';"),
        ex('Putting it together: REPLACE and LIKE', 'Menggabungkan: REPLACE dan LIKE', 'Each part has its own functions and its own WHERE.', 'Setiap bagian punya fungsi dan WHERE sendiri.', "SELECT REPLACE(CustomerID, 'CU', 'CUSTOMER') AS ID, CustomerName AS Name\nFROM MsCustomer\nWHERE CustomerAddress LIKE '%p%'\nUNION\nSELECT REPLACE(StaffID, 'ST', 'STAFF'), StaffName\nFROM MsStaff\nWHERE StaffAddress LIKE '%d%';")],
      exercise: {
        keys: ['UNION'], task: ["Display Name (obtained from CustomerName) and Address (obtained from CustomerAddress) for every female customer. Then, combine it with Name (obtained from StaffName) and Address (obtained from StaffAddress) for every female staff.",
          "Tampilkan Name (dari CustomerName) dan Address (dari CustomerAddress) untuk setiap customer perempuan. Lalu, gabungkan dengan Name (dari StaffName) dan Address (dari StaffAddress) untuk setiap staff perempuan."],
        sql: "SELECT CustomerName AS Name, CustomerAddress AS Address\nFROM MsCustomer\nWHERE CustomerGender = 'Female'\nUNION\nSELECT StaffName, StaffAddress\nFROM MsStaff\nWHERE StaffGender = 'Female';",
        hints: [['Two SELECTs with two columns each.', 'Dua SELECT, masing-masing dua kolom.'], ['Aliases go in the first SELECT.', 'Alias ditulis di SELECT pertama.']],
        explain: ['Both parts need their own WHERE.', 'Kedua bagian butuh WHERE sendiri.']
      }
    },
    {
      id: 'order', topic: 'order', tables: [W], name: ['Select with Order By', 'Select dengan Order By'],
      intro: ['ORDER BY sorts the result. It is written at the end of the query. Without it, the order of rows is not guaranteed.',
        'ORDER BY mengurutkan hasil. Ditulis di akhir query. Tanpa ORDER BY, urutan baris tidak dijamin.'],
      syntax: 'SELECT column1, column2\nFROM table_name\nWHERE condition\nORDER BY column1 ASC, column2 DESC\nLIMIT n;',
      points: [['ASC = smallest first (A→Z, oldest date). It is the default.', 'ASC = terkecil dulu (A→Z, tanggal terlama). Ini default.'],
        ['DESC = biggest first (Z→A, newest date).', 'DESC = terbesar dulu (Z→A, tanggal terbaru).'],
        ['With two columns, the second only matters when the first is equal.', 'Jika dua kolom, kolom kedua hanya berpengaruh saat kolom pertama sama.'],
        ['LIMIT n keeps the first n rows after sorting.', 'LIMIT n mengambil n baris pertama setelah diurutkan.']],
      examples: [
        ex('Cheapest first', 'Termurah dulu', 'ASC may be left out.', 'ASC boleh tidak ditulis.', 'SELECT WalletID, WalletPrice\nFROM MsWallet\nORDER BY WalletPrice ASC;'),
        ex('Highest first', 'Tertinggi dulu', 'DESC reverses the order.', 'DESC membalik urutan.', 'SELECT WalletID, WalletPrice\nFROM MsWallet\nORDER BY WalletPrice DESC;'),
        ex('Two sort columns', 'Dua kolom urutan', 'By color A→Z, then price high to low.', 'Berdasarkan warna A→Z, lalu harga tinggi ke rendah.', 'SELECT WalletColor, WalletPrice\nFROM MsWallet\nORDER BY WalletColor ASC, WalletPrice DESC;'),
        ex('Top 3', 'Top 3', 'Sort first, then LIMIT.', 'Urutkan dulu, lalu LIMIT.', "SELECT CustomerName, CustomerDOB\nFROM MsCustomer\nWHERE CustomerGender = 'Female'\nORDER BY CustomerDOB DESC\nLIMIT 3;")],
      exercise: {
        keys: ['ORDER BY'], ordered: true, task: ['Display StaffName and StaffDOB for every staff. Then, sort it based on StaffDOB from the youngest staff.', 'Tampilkan StaffName dan StaffDOB untuk setiap staff. Lalu, urutkan berdasarkan StaffDOB dari staff termuda.'],
        sql: 'SELECT StaffName, StaffDOB\nFROM MsStaff\nORDER BY StaffDOB DESC;',
        hints: [['The youngest has the latest date of birth.', 'Yang termuda punya tanggal lahir paling baru.'], ['ORDER BY StaffDOB DESC', 'ORDER BY StaffDOB DESC']],
        explain: ['A later date is a bigger value, so youngest first is DESC.', 'Tanggal lebih baru bernilai lebih besar, jadi termuda dulu adalah DESC.']
      }
    },
    {
      id: 'alter', topic: 'alter', tables: [C], name: ['Alter Table', 'Alter Table'],
      intro: ['ALTER TABLE changes the structure of a table: add, change or remove columns, and add rules called constraints.',
        'ALTER TABLE mengubah struktur tabel: menambah, mengubah, atau menghapus kolom, serta menambah aturan yang disebut constraint.'],
      syntax: 'ALTER TABLE table_name ADD column_name data_type;\nALTER TABLE table_name MODIFY column_name new_type;\nALTER TABLE table_name CHANGE old_name new_name data_type;\nALTER TABLE table_name DROP COLUMN column_name;\nALTER TABLE table_name ADD CONSTRAINT name CHECK (condition);',
      points: [['VARCHAR always needs a length, e.g. VARCHAR(50).', 'VARCHAR selalu butuh panjang, contoh VARCHAR(50).'],
        ['MariaDB changes a type with MODIFY (not ALTER COLUMN).', 'MariaDB mengubah tipe dengan MODIFY (bukan ALTER COLUMN).'],
        ['Add a new column and its constraint in two separate statements (older MariaDB versions need this).', 'Tambah kolom baru dan constraint-nya dalam dua perintah terpisah (MariaDB versi lama membutuhkannya).'],
        ['End every statement with ;', 'Akhiri setiap perintah dengan ;']],
      examples: [
        ex('Add a column', 'Tambah kolom', 'Existing rows get NULL.', 'Baris lama berisi NULL.', 'ALTER TABLE MsCustomer ADD CustomerEmail VARCHAR(50);'),
        ex('Change a data type', 'Ubah tipe data', 'MODIFY writes the whole new definition.', 'MODIFY menulis definisi baru secara lengkap.', 'ALTER TABLE MsCustomer MODIFY CustomerPhone VARCHAR(20);'),
        ex('Rename a column', 'Ganti nama kolom', 'CHANGE needs the old name, new name and type.', 'CHANGE butuh nama lama, nama baru, dan tipe.', 'ALTER TABLE MsCustomer CHANGE CustomerPhone CustomerPhoneNumber VARCHAR(15);'),
        ex('Column plus a CHECK rule', 'Kolom beserta aturan CHECK', 'Two statements: the column first, then the constraint.', 'Dua perintah: kolom dulu, lalu constraint.', "ALTER TABLE MsCustomer ADD CustomerEmail VARCHAR(50);\nALTER TABLE MsCustomer ADD CONSTRAINT CheckEmail CHECK (CustomerEmail LIKE '%@%');")],
      exercise: {
        keys: ['ALTER TABLE', 'CONSTRAINT', 'CHECK'], tables: [W],
        task: ["Add WalletStock as a new column on the MsWallet table with INT data type, and add a constraint named 'CheckWalletStock' to validate that WalletStock must be 0 or more.",
          "Tambahkan WalletStock sebagai kolom baru pada tabel MsWallet bertipe INT, dan tambahkan constraint bernama 'CheckWalletStock' untuk memvalidasi bahwa WalletStock harus 0 atau lebih."],
        sql: 'ALTER TABLE MsWallet ADD WalletStock INT;\nALTER TABLE MsWallet ADD CONSTRAINT CheckWalletStock CHECK (WalletStock >= 0);',
        hints: [['Two ALTER TABLE statements.', 'Dua perintah ALTER TABLE.'], ['CHECK (WalletStock >= 0)', 'CHECK (WalletStock >= 0)']],
        explain: ['Add the column before the rule that uses it.', 'Tambahkan kolom sebelum aturan yang memakainya.']
      }
    },
    {
      id: 'view', topic: 'view', tables: [S], name: ['Create View', 'Create View'],
      intro: ['A view is a SELECT saved under a name. You can query it like a table. It stores the query, not a copy of the data, so it is always up to date.',
        'View adalah SELECT yang disimpan dengan sebuah nama. Bisa di-query seperti tabel. Yang disimpan query-nya, bukan salinan data, jadi selalu terbaru.'],
      syntax: 'CREATE VIEW view_name AS\nSELECT column1, column2\nFROM table_name\nWHERE condition;',
      points: [['Write and test the SELECT first, then add CREATE VIEW name AS in front.', 'Tulis dan uji SELECT dulu, lalu tambahkan CREATE VIEW nama AS di depannya.'],
        ['Use the exact view name and column names the question gives.', 'Pakai nama view dan nama kolom persis seperti di soal.'],
        ['Give calculated columns a name with AS.', 'Beri nama kolom hasil hitungan dengan AS.']],
      examples: [
        ex('Simple view', 'View sederhana', 'The result shows what is inside the view.', 'Hasil menunjukkan isi view.', "CREATE VIEW ViewBlackWallet AS\nSELECT WalletID, WalletPrice\nFROM MsWallet\nWHERE WalletColor = 'Black';"),
        ex('With a calculated column', 'Dengan kolom hitungan', 'CONCAT joins text.', 'CONCAT menggabungkan teks.', "CREATE VIEW ViewCustomerLabel AS\nSELECT CONCAT('Ms. ', CustomerName) AS Customer, CustomerPhone\nFROM MsCustomer\nWHERE CustomerGender = 'Female';"),
        ex('View with a JOIN', 'View dengan JOIN', 'A good place to keep a JOIN you use often.', 'Tempat yang tepat menyimpan JOIN yang sering dipakai.', 'CREATE VIEW ViewHistory AS\nSELECT TransactionID, CustomerName, TransactionDate\nFROM TransactionHeader th\nJOIN MsCustomer mc ON th.CustomerID = mc.CustomerID;'),
        ex('View with grouping', 'View dengan pengelompokan', 'One row per customer with a count.', 'Satu baris per customer beserta jumlahnya.', 'CREATE VIEW ViewCustomerTotal AS\nSELECT CustomerName, COUNT(TransactionID) AS `Total Transaction`\nFROM MsCustomer mc\nJOIN TransactionHeader th ON mc.CustomerID = th.CustomerID\nGROUP BY mc.CustomerID, CustomerName;')],
      exercise: {
        keys: ['CREATE VIEW'], task: ["Create a view named 'ViewMaleStaff' to display StaffID, StaffName, and StaffAddress for every male staff.", "Buat view bernama 'ViewMaleStaff' untuk menampilkan StaffID, StaffName, dan StaffAddress untuk setiap staff laki-laki."],
        sql: "CREATE VIEW ViewMaleStaff AS\nSELECT StaffID, StaffName, StaffAddress\nFROM MsStaff\nWHERE StaffGender = 'Male';",
        hints: [['CREATE VIEW ViewMaleStaff AS SELECT ...', 'CREATE VIEW ViewMaleStaff AS SELECT ...'], ["WHERE StaffGender = 'Male'", "WHERE StaffGender = 'Male'"]],
        explain: ['A view is created once; afterwards you SELECT from it.', 'View dibuat sekali; setelah itu tinggal di-SELECT.']
      }
    },
    {
      id: 'update', topic: 'update', tables: [W], name: ['Update Data', 'Update Data'],
      intro: ['UPDATE changes values in rows that already exist. SET says what the new values are, WHERE says which rows change.',
        'UPDATE mengubah nilai pada baris yang sudah ada. SET menentukan nilai baru, WHERE menentukan baris mana yang diubah.'],
      syntax: 'UPDATE table_name\nSET column1 = value1, column2 = value2\nWHERE condition;',
      points: [['Without WHERE, every row changes.', 'Tanpa WHERE, semua baris berubah.'],
        ['The new value may use the old one: WalletPrice = WalletPrice + 500.', 'Nilai baru boleh memakai nilai lama: WalletPrice = WalletPrice + 500.'],
        ['MariaDB can JOIN inside an UPDATE to filter by another table.', 'MariaDB bisa JOIN di dalam UPDATE untuk menyaring dari tabel lain.']],
      examples: [
        ex('Change one row', 'Ubah satu baris', 'The primary key picks exactly one row.', 'Primary key memilih tepat satu baris.', "UPDATE MsWallet\nSET WalletColor = 'Blue'\nWHERE WalletID = 'WA001';"),
        ex('Calculate from the old value', 'Hitung dari nilai lama', 'All black wallets get 10% more expensive.', 'Semua dompet hitam naik 10%.', "UPDATE MsWallet\nSET WalletPrice = WalletPrice * 1.1\nWHERE WalletColor = 'Black';"),
        ex('Filter with a subquery', 'Saring dengan subquery', 'Wallets bought with quantity 5.', 'Dompet yang pernah dibeli dengan quantity 5.', 'UPDATE MsWallet\nSET WalletPrice = WalletPrice + 500\nWHERE WalletID IN (SELECT WalletID FROM TransactionDetail WHERE Quantity = 5);'),
        ex('UPDATE with JOIN', 'UPDATE dengan JOIN', 'The JOINs come before SET.', 'JOIN ditulis sebelum SET.', "UPDATE MsWallet mw\nJOIN TransactionDetail td ON mw.WalletID = td.WalletID\nSET WalletPrice = WalletPrice - 1000\nWHERE TransactionID = 'TR001';")],
      exercise: {
        keys: ['UPDATE'], tables: [C], task: ["Update customer data from MsCustomer by changing CustomerAddress to 'Anggrek Street No. 1' for the customer whose CustomerID is 'CU003'.", "Ubah data customer di MsCustomer dengan mengganti CustomerAddress menjadi 'Anggrek Street No. 1' untuk customer dengan CustomerID 'CU003'."],
        sql: "UPDATE MsCustomer\nSET CustomerAddress = 'Anggrek Street No. 1'\nWHERE CustomerID = 'CU003';",
        hints: [['UPDATE ... SET ... WHERE ...', 'UPDATE ... SET ... WHERE ...'], ["WHERE CustomerID = 'CU003'", "WHERE CustomerID = 'CU003'"]],
        explain: ['Always check the WHERE before running an UPDATE.', 'Selalu periksa WHERE sebelum menjalankan UPDATE.']
      }
    },
    {
      id: 'delete', topic: 'delete', tables: [D], name: ['Delete Data', 'Delete Data'],
      intro: ['DELETE removes whole rows. It cannot remove a single column value (use UPDATE for that).',
        'DELETE menghapus baris utuh. Tidak bisa menghapus satu nilai kolom saja (pakai UPDATE untuk itu).'],
      syntax: 'DELETE FROM table_name\nWHERE condition;',
      points: [['MariaDB needs the word FROM.', 'MariaDB wajib memakai kata FROM.'], ['Without WHERE, every row is removed.', 'Tanpa WHERE, semua baris terhapus.'],
        ['Foreign keys with ON DELETE CASCADE also remove the child rows.', 'Foreign key dengan ON DELETE CASCADE ikut menghapus baris anaknya.']],
      examples: [
        ex('Delete one row', 'Hapus satu baris', 'Both parts of the key are needed here.', 'Di sini kedua bagian key dibutuhkan.', "DELETE FROM TransactionDetail\nWHERE TransactionID = 'TR001' AND WalletID = 'WA008';"),
        ex('Delete by condition', 'Hapus berdasarkan kondisi', 'Every detail with more than 4 pieces.', 'Semua detail dengan lebih dari 4 buah.', 'DELETE FROM TransactionDetail\nWHERE Quantity > 4;'),
        ex('Delete with a subquery', 'Hapus dengan subquery', 'Details of black wallets.', 'Detail untuk dompet hitam.', "DELETE FROM TransactionDetail\nWHERE WalletID IN (SELECT WalletID FROM MsWallet WHERE WalletColor = 'Black');"),
        ex('Delete with JOIN', 'Hapus dengan JOIN', 'The alias after DELETE says which table loses rows.', 'Alias setelah DELETE menentukan tabel yang barisnya dihapus.', "DELETE td\nFROM TransactionDetail td\nJOIN TransactionHeader th ON td.TransactionID = th.TransactionID\nWHERE th.CustomerID = 'CU001';")],
      exercise: {
        keys: ['DELETE'], task: ["Delete transaction detail data from TransactionDetail for every detail of transaction 'TR006'.", "Hapus data detail transaksi dari TransactionDetail untuk setiap detail transaksi 'TR006'."],
        sql: "DELETE FROM TransactionDetail\nWHERE TransactionID = 'TR006';",
        hints: [['DELETE FROM table WHERE condition', 'DELETE FROM tabel WHERE kondisi'], ["WHERE TransactionID = 'TR006'", "WHERE TransactionID = 'TR006'"]],
        explain: ['One condition on TransactionID removes all its details.', 'Satu kondisi pada TransactionID menghapus semua detailnya.']
      }
    },
    {
      id: 'like', topic: 'select', tables: [C], name: ['LIKE', 'LIKE'],
      intro: ['LIKE searches text by a pattern. % stands for any number of characters (also none), _ stands for exactly one.',
        'LIKE mencari teks berdasarkan pola. % mewakili karakter berapa pun (boleh nol), _ mewakili tepat satu karakter.'],
      syntax: "WHERE column LIKE 'pattern'",
      points: [["'a%' starts with a, '%a' ends with a, '%a%' contains a.", "'a%' diawali a, '%a' diakhiri a, '%a%' mengandung a."], ["'_a%' has a as the second character.", "'_a%' huruf keduanya a."], ['LIKE ignores upper/lower case. NOT LIKE gives the opposite.', 'LIKE tidak membedakan huruf besar/kecil. NOT LIKE kebalikannya.']],
      examples: [
        ex('Starts with', 'Diawali', "Names that begin with 'A'.", "Nama yang diawali 'A'.", "SELECT CustomerName\nFROM MsCustomer\nWHERE CustomerName LIKE 'A%';"),
        ex('Contains', 'Mengandung', "Addresses with 'Point' anywhere.", "Alamat yang mengandung 'Point'.", "SELECT CustomerName, CustomerAddress\nFROM MsCustomer\nWHERE CustomerAddress LIKE '%point%';"),
        ex('A position', 'Posisi tertentu', "Second letter is 'i'.", "Huruf kedua 'i'.", "SELECT CustomerName\nFROM MsCustomer\nWHERE CustomerName LIKE '_i%';"),
        ex('Combined with NOT', 'Digabung dengan NOT', 'Male customers not living on a Street.', 'Customer laki-laki yang tidak tinggal di Street.', "SELECT CustomerName, CustomerAddress\nFROM MsCustomer\nWHERE CustomerGender = 'Male' AND CustomerAddress NOT LIKE '%Street%';")],
      exercise: {
        keys: ['LIKE'], tables: [S], task: ["Display StaffName and StaffAddress for every staff whose StaffName contains 'an' and whose StaffAddress contains 'Street'.", "Tampilkan StaffName dan StaffAddress untuk setiap staff yang StaffName-nya mengandung 'an' dan StaffAddress-nya mengandung 'Street'."],
        sql: "SELECT StaffName, StaffAddress\nFROM MsStaff\nWHERE StaffName LIKE '%an%' AND StaffAddress LIKE '%Street%';",
        hints: [['Two LIKE conditions with AND.', 'Dua kondisi LIKE dengan AND.'], ["LIKE '%an%'", "LIKE '%an%'"]],
        explain: ['% on both sides means "contains".', '% di kedua sisi berarti "mengandung".']
      }
    },
    {
      id: 'in', topic: 'select', tables: [C], name: ['IN', 'IN'],
      intro: ['IN checks whether a value is one of a list. The list can be typed, or produced by a subquery.', 'IN memeriksa apakah suatu nilai ada di dalam daftar. Daftarnya bisa diketik, atau dihasilkan subquery.'],
      syntax: "WHERE column IN ('a', 'b', 'c')\nWHERE column IN (SELECT column FROM table WHERE ...)",
      points: [['IN is a short form of several ORs.', 'IN adalah singkatan dari beberapa OR.'], ['A subquery inside IN must return exactly one column.', 'Subquery di dalam IN harus mengembalikan tepat satu kolom.'], ['NOT IN finds the values that are not in the list.', 'NOT IN mencari nilai yang tidak ada di daftar.']],
      examples: [
        ex('A typed list', 'Daftar diketik', 'Three transactions.', 'Tiga transaksi.', "SELECT TransactionID, TransactionDate\nFROM TransactionHeader\nWHERE TransactionID IN ('TR003', 'TR006', 'TR009');"),
        ex('NOT IN', 'NOT IN', 'Wallets that are not black or brown.', 'Dompet selain hitam atau cokelat.', "SELECT WalletID, WalletColor\nFROM MsWallet\nWHERE WalletColor NOT IN ('Black', 'Brown');"),
        ex('A subquery', 'Subquery', 'Customers who made a transaction.', 'Customer yang pernah bertransaksi.', 'SELECT CustomerName\nFROM MsCustomer\nWHERE CustomerID IN (SELECT CustomerID FROM TransactionHeader);'),
        ex('A subquery with its own JOIN', 'Subquery dengan JOIN', 'Wallets bought by male customers.', 'Dompet yang dibeli customer laki-laki.', "SELECT WalletID, WalletColor\nFROM MsWallet\nWHERE WalletID IN (\n  SELECT td.WalletID\n  FROM TransactionDetail td\n  JOIN TransactionHeader th ON td.TransactionID = th.TransactionID\n  JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID\n  WHERE CustomerGender = 'Male'\n);")],
      exercise: {
        keys: ['IN'], tables: [S, T], task: ['Display StaffID and StaffName for every staff who has handled a transaction in January.', 'Tampilkan StaffID dan StaffName untuk setiap staff yang pernah menangani transaksi di bulan Januari.'],
        sql: 'SELECT StaffID, StaffName\nFROM MsStaff\nWHERE StaffID IN (SELECT StaffID FROM TransactionHeader WHERE MONTH(TransactionDate) = 1);',
        hints: [['Find the StaffIDs in a subquery on TransactionHeader.', 'Cari StaffID dengan subquery ke TransactionHeader.'], ['MONTH(TransactionDate) = 1', 'MONTH(TransactionDate) = 1']],
        explain: ['The subquery returns the IDs, the outer query turns them into names.', 'Subquery mengembalikan ID, query luar mengubahnya menjadi nama.']
      }
    },
    {
      id: 'join', topic: 'select', tables: [T, C], name: ['JOIN', 'JOIN'],
      intro: ['JOIN puts rows from two tables side by side when they match, usually foreign key = primary key. Use it when the columns you need live in different tables (check the ERD).',
        'JOIN menyandingkan baris dari dua tabel yang cocok, biasanya foreign key = primary key. Dipakai saat kolom yang dibutuhkan ada di tabel berbeda (lihat ERD).'],
      syntax: 'SELECT ...\nFROM table_a a\nJOIN table_b b ON a.key = b.key\nWHERE ...;',
      points: [['Each extra table needs its own JOIN ... ON.', 'Setiap tabel tambahan butuh JOIN ... ON sendiri.'], ['If a column exists in both tables, prefix it: th.TransactionID.', 'Jika kolom ada di kedua tabel, beri awalan: th.TransactionID.'], ['LEFT JOIN also keeps rows of the left table that have no match.', 'LEFT JOIN tetap menyimpan baris tabel kiri yang tidak punya pasangan.']],
      examples: [
        ex('Two tables', 'Dua tabel', 'Names instead of IDs.', 'Nama, bukan ID.', 'SELECT TransactionID, CustomerName\nFROM TransactionHeader th\nJOIN MsCustomer mc ON th.CustomerID = mc.CustomerID;'),
        ex('With a condition', 'Dengan kondisi', 'WHERE comes after all the JOINs.', 'WHERE ditulis setelah semua JOIN.', "SELECT TransactionID, StaffName, TransactionDate\nFROM TransactionHeader th\nJOIN MsStaff ms ON th.StaffID = ms.StaffID\nWHERE StaffGender = 'Female';"),
        ex('Four tables', 'Empat tabel', 'Follow the lines of the ERD one by one.', 'Ikuti garis ERD satu per satu.', 'SELECT th.TransactionID, CustomerName, WalletColor, Quantity\nFROM TransactionHeader th\nJOIN MsCustomer mc ON th.CustomerID = mc.CustomerID\nJOIN TransactionDetail td ON th.TransactionID = td.TransactionID\nJOIN MsWallet mw ON td.WalletID = mw.WalletID\nWHERE Quantity >= 3;'),
        ex('LEFT JOIN', 'LEFT JOIN', 'Customers without transactions show NULL.', 'Customer tanpa transaksi tampil dengan NULL.', 'SELECT CustomerName, TransactionID\nFROM MsCustomer mc\nLEFT JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID;')],
      exercise: {
        keys: ['JOIN'], tables: [D, W], task: ["Display TransactionID, WalletColor, WalletPrice, and Quantity for every detail of transaction 'TR009'.", "Tampilkan TransactionID, WalletColor, WalletPrice, dan Quantity untuk setiap detail transaksi 'TR009'."],
        sql: "SELECT TransactionID, WalletColor, WalletPrice, Quantity\nFROM TransactionDetail td\nJOIN MsWallet mw ON td.WalletID = mw.WalletID\nWHERE TransactionID = 'TR009';",
        hints: [['Color and price are in MsWallet.', 'Warna dan harga ada di MsWallet.'], ['JOIN MsWallet mw ON td.WalletID = mw.WalletID', 'JOIN MsWallet mw ON td.WalletID = mw.WalletID']],
        explain: ['ON says how the rows of the two tables belong together.', 'ON menentukan bagaimana baris kedua tabel berpasangan.']
      }
    },
    {
      id: 'text', topic: 'select', tables: [C], name: ['Text functions', 'Fungsi teks'],
      intro: ['Text functions change or measure text inside a SELECT or WHERE. The table itself is not changed.', 'Fungsi teks mengubah atau mengukur teks di SELECT atau WHERE. Tabelnya tidak berubah.'],
      syntax: "UPPER(x)  LOWER(x)  LEFT(x, n)  RIGHT(x, n)  SUBSTRING(x, start, n)\nLOCATE('a', x)  REPLACE(x, 'old', 'new')  CONCAT(a, b)  CHAR_LENGTH(x)",
      points: [['Positions start at 1, not 0.', 'Posisi dimulai dari 1, bukan 0.'], ['Join text with CONCAT, not with +.', 'Gabungkan teks dengan CONCAT, bukan +.'], ['Functions can be nested; the inner one runs first.', 'Fungsi bisa ditumpuk; yang di dalam dijalankan dulu.']],
      examples: [
        ex('Change the case', 'Ubah huruf besar/kecil', '', '', 'SELECT UPPER(CustomerName) AS Capital, LOWER(CustomerGender) AS Small\nFROM MsCustomer;'),
        ex('Cut a part', 'Potong sebagian', 'First 2 and last 3 characters.', '2 karakter pertama dan 3 terakhir.', 'SELECT CustomerID, LEFT(CustomerID, 2) AS Prefix, RIGHT(CustomerID, 3) AS Number\nFROM MsCustomer;'),
        ex('Replace and join', 'Ganti dan gabung', '', '', "SELECT CONCAT('Ms. ', CustomerName) AS Name, REPLACE(CustomerAddress, 'Street', 'St.') AS Address\nFROM MsCustomer\nWHERE CustomerGender = 'Female';"),
        ex('First name with LOCATE', 'Nama depan dengan LOCATE', 'LOCATE finds the space; LEFT takes what is before it.', 'LOCATE mencari spasi; LEFT mengambil bagian sebelumnya.', "SELECT LEFT(CustomerName, LOCATE(' ', CustomerName) - 1) AS `First Name`\nFROM MsCustomer;")],
      exercise: {
        keys: ['UPPER', 'LEFT'], tables: [S], task: ['Display Initial (obtained from the first character of StaffName) and StaffName (obtained from StaffName in uppercase format) for every staff.', 'Tampilkan Initial (dari karakter pertama StaffName) dan StaffName (StaffName dalam huruf besar) untuk setiap staff.'],
        sql: 'SELECT LEFT(StaffName, 1) AS Initial, UPPER(StaffName) AS StaffName\nFROM MsStaff;',
        hints: [['LEFT(StaffName, 1)', 'LEFT(StaffName, 1)'], ['UPPER(StaffName) AS StaffName', 'UPPER(StaffName) AS StaffName']],
        explain: ['An alias may be the same as the original column name.', 'Alias boleh sama dengan nama kolom aslinya.']
      }
    },
    {
      id: 'date', topic: 'select', tables: [T], name: ['Date and number functions', 'Fungsi tanggal dan angka'],
      intro: ['Date functions take a date apart or format it. Number functions round values.', 'Fungsi tanggal memecah atau memformat tanggal. Fungsi angka membulatkan nilai.'],
      syntax: "YEAR(d)  MONTH(d)  DAY(d)  QUARTER(d)  DAYNAME(d)  MONTHNAME(d)\nDATE_FORMAT(d, '%d %M %Y')  DATEDIFF(d1, d2)  CEILING(x)  FLOOR(x)  ROUND(x)",
      points: [['DATE_FORMAT codes: %d day, %m month number, %b short month, %M month, %Y year, %W day name.', 'Kode DATE_FORMAT: %d hari, %m nomor bulan, %b bulan singkat, %M nama bulan, %Y tahun, %W nama hari.'], ['DATEDIFF(later, earlier) counts days.', 'DATEDIFF(akhir, awal) menghitung hari.'], ['CEILING rounds up, FLOOR rounds down.', 'CEILING membulatkan ke atas, FLOOR ke bawah.']],
      examples: [
        ex('Parts of a date', 'Bagian tanggal', '', '', 'SELECT TransactionDate, YEAR(TransactionDate) AS Year, MONTHNAME(TransactionDate) AS Month, DAYNAME(TransactionDate) AS Day\nFROM TransactionHeader;'),
        ex('Format a date', 'Format tanggal', '', '', "SELECT TransactionID, DATE_FORMAT(TransactionDate, '%d %M %Y') AS Date\nFROM TransactionHeader;"),
        ex('Filter by month', 'Saring per bulan', '', '', 'SELECT TransactionID, TransactionDate\nFROM TransactionHeader\nWHERE MONTH(TransactionDate) BETWEEN 4 AND 6;'),
        ex('Round a calculation', 'Bulatkan hasil hitungan', 'Days between two dates, divided and rounded up.', 'Selisih hari, dibagi lalu dibulatkan ke atas.', "SELECT TransactionID, CEILING(DATEDIFF('2025-12-31', TransactionDate) / 30) AS `Months Ago`\nFROM TransactionHeader;")],
      exercise: {
        keys: ['DATE_FORMAT', 'MONTH'], task: ["Display TransactionID and Transaction Date (obtained from TransactionDate in 'dd Month yyyy' format) for every transaction made in March.", "Tampilkan TransactionID dan Transaction Date (TransactionDate dengan format 'dd Month yyyy') untuk setiap transaksi di bulan Maret."],
        sql: "SELECT TransactionID, DATE_FORMAT(TransactionDate, '%d %M %Y') AS `Transaction Date`\nFROM TransactionHeader\nWHERE MONTH(TransactionDate) = 3;",
        hints: [["'%d %M %Y'", "'%d %M %Y'"], ['MONTH(TransactionDate) = 3', 'MONTH(TransactionDate) = 3']],
        explain: ['Filter on the real date, format only for display.', 'Saring dengan tanggal asli, format hanya untuk tampilan.']
      }
    },
    {
      id: 'group', topic: 'select', tables: [D], name: ['GROUP BY and totals', 'GROUP BY dan total'],
      intro: ['COUNT, SUM, AVG, MAX and MIN turn many rows into one number. GROUP BY makes one such number per group.', 'COUNT, SUM, AVG, MAX, dan MIN meringkas banyak baris menjadi satu angka. GROUP BY membuat satu angka untuk setiap grup.'],
      syntax: 'SELECT column, SUM(other_column) AS Total\nFROM table_name\nGROUP BY column;',
      points: [['A column in SELECT that is not inside COUNT/SUM/... belongs in GROUP BY.', 'Kolom di SELECT yang tidak di dalam COUNT/SUM/... harus ada di GROUP BY.'], ['Totals cannot be used in WHERE.', 'Total tidak bisa dipakai di WHERE.'], ['WHERE filters rows before they are added up.', 'WHERE menyaring baris sebelum dijumlahkan.']],
      examples: [
        ex('One total', 'Satu total', '', '', 'SELECT COUNT(WalletID) AS Wallets, MAX(WalletPrice) AS Highest, AVG(WalletPrice) AS Average\nFROM MsWallet;'),
        ex('Total per group', 'Total per grup', '', '', 'SELECT WalletID, SUM(Quantity) AS `Total Sold`\nFROM TransactionDetail\nGROUP BY WalletID;'),
        ex('Group after a JOIN', 'Grup setelah JOIN', '', '', 'SELECT WalletColor, SUM(Quantity) AS `Total Sold`\nFROM MsWallet mw\nJOIN TransactionDetail td ON mw.WalletID = td.WalletID\nGROUP BY WalletColor;'),
        ex('Filter, group and sort', 'Saring, kelompokkan, urutkan', '', '', "SELECT CustomerName, COUNT(TransactionID) AS `Total Transaction`\nFROM MsCustomer mc\nJOIN TransactionHeader th ON mc.CustomerID = th.CustomerID\nWHERE CustomerGender = 'Female'\nGROUP BY mc.CustomerID, CustomerName\nORDER BY `Total Transaction` DESC;")],
      exercise: {
        keys: ['COUNT', 'GROUP BY'], tables: [T], task: ['Display StaffID and Total Transaction (obtained from the number of transactions) for every staff who handled a transaction.', 'Tampilkan StaffID dan Total Transaction (jumlah transaksi) untuk setiap staff yang menangani transaksi.'],
        sql: 'SELECT StaffID, COUNT(TransactionID) AS `Total Transaction`\nFROM TransactionHeader\nGROUP BY StaffID;',
        hints: [['GROUP BY StaffID', 'GROUP BY StaffID'], ['COUNT(TransactionID) AS `Total Transaction`', 'COUNT(TransactionID) AS `Total Transaction`']],
        explain: ['One output row per StaffID.', 'Satu baris hasil untuk setiap StaffID.']
      }
    }
  ];

  // Turn a lesson (or one of its examples) into the shape the grader reads.
  DBF.lessonQuestion = (lesson, sql) => {
    const x = lesson.exercise;
    return sql ? { topic: lesson.topic, tables: lesson.tables, keys: [], sql }
      : { ...x, topic: lesson.topic, tables: x.tables || lesson.tables };
  };
})(typeof window !== 'undefined' ? window : globalThis);
