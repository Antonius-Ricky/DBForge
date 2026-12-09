// Stage 5 · Mythril: CASE, LEFT JOIN, date math, FOREIGN KEY, correlated subqueries, error 1093.
DBF.stages.push({
  key: 'mythril',
  name: ['Mythril Forge', 'Tempa Mithril'],
  blurb: ['Master work: CASE, LEFT JOIN, foreign keys, tricky subqueries.', 'Karya master: CASE, LEFT JOIN, foreign key, subquery rumit.'],
  questions: [
    {
      topic: 'select', tables: ['MsWallet'], keys: ['CASE', 'IN'],
      task: ["Display WalletID, WalletColor, WalletPrice, and Price Category (obtained from 'Expensive' if WalletPrice is at least 400000, 'Medium' if it is at least 150000, otherwise 'Cheap') for every wallet whose WalletColor is 'Black', 'Brown', or 'Navy'.",
        "Tampilkan WalletID, WalletColor, WalletPrice, dan Price Category (didapat dari 'Expensive' jika WalletPrice minimal 400000, 'Medium' jika minimal 150000, selain itu 'Cheap') untuk setiap dompet yang WalletColor-nya 'Black', 'Brown', atau 'Navy'."],
      sql: `SELECT WalletID, WalletColor, WalletPrice,
  CASE WHEN WalletPrice >= 400000 THEN 'Expensive'
       WHEN WalletPrice >= 150000 THEN 'Medium'
       ELSE 'Cheap' END AS \`Price Category\`
FROM MsWallet
WHERE WalletColor IN ('Black', 'Brown', 'Navy');`,
      hints: [['CASE WHEN condition THEN value ... ELSE value END', 'CASE WHEN kondisi THEN nilai ... ELSE nilai END'], ['CASE stops at the first true WHEN, so test the biggest price first.', 'CASE berhenti di WHEN pertama yang benar, jadi cek harga terbesar dulu.']],
      explain: ['If you test >= 150000 first, the expensive wallets would be labelled Medium. IF() can be nested too, but CASE is easier to read.',
        'Jika >= 150000 dicek lebih dulu, dompet mahal akan berlabel Medium. IF() bisa ditumpuk juga, tetapi CASE lebih mudah dibaca.']
    },
    {
      topic: 'select', tables: ['MsCustomer', 'TransactionHeader'], keys: ['DATE_FORMAT', 'MAX', 'COUNT', 'JOIN', 'GROUP BY', 'HAVING'],
      task: ["Display CustomerName, Last Transaction (obtained from the latest TransactionDate in 'dd/mm/yyyy' format), and Total Transaction (obtained from the number of transactions) for every customer whose latest transaction was made after '2025-04-01'.",
        "Tampilkan CustomerName, Last Transaction (didapat dari TransactionDate terbaru dengan format 'dd/mm/yyyy'), dan Total Transaction (didapat dari jumlah transaksi) untuk setiap customer yang transaksi terakhirnya dibuat setelah '2025-04-01'."],
      sql: `SELECT CustomerName, DATE_FORMAT(MAX(TransactionDate), '%d/%m/%Y') AS \`Last Transaction\`, COUNT(TransactionID) AS \`Total Transaction\`
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
GROUP BY mc.CustomerID, CustomerName
HAVING MAX(TransactionDate) > '2025-04-01';`,
      hints: [["DATE_FORMAT(MAX(TransactionDate), '%d/%m/%Y')", "DATE_FORMAT(MAX(TransactionDate), '%d/%m/%Y')"], ["The condition is on the latest date of each group: HAVING MAX(TransactionDate) > '2025-04-01'", "Kondisinya pada tanggal terbaru tiap grup: HAVING MAX(TransactionDate) > '2025-04-01'"]],
      explain: ["Compare the real date in HAVING, not the formatted text: '07/07/2025' > '2025-04-01' compares as text and is wrong.",
        "Bandingkan tanggal aslinya di HAVING, bukan teks yang sudah diformat: '07/07/2025' > '2025-04-01' dibandingkan sebagai teks dan salah."]
    },
    {
      topic: 'select', tables: ['MsCustomer', 'TransactionHeader'], keys: ['LEFT JOIN', 'COUNT', 'GROUP BY'],
      task: ['Display CustomerName and Total Transaction (obtained from the number of transactions) for every customer, including customers who have never made a transaction.',
        'Tampilkan CustomerName dan Total Transaction (didapat dari jumlah transaksi) untuk setiap customer, termasuk customer yang belum pernah bertransaksi.'],
      sql: `SELECT CustomerName, COUNT(TransactionID) AS \`Total Transaction\`
FROM MsCustomer mc
LEFT JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
GROUP BY mc.CustomerID, CustomerName;`,
      hints: [['A normal JOIN drops customers without transactions. LEFT JOIN keeps them.', 'JOIN biasa membuang customer tanpa transaksi. LEFT JOIN menyimpannya.'], ['Count a column from the right table: COUNT(TransactionID), not COUNT(*).', 'Hitung kolom dari tabel kanan: COUNT(TransactionID), bukan COUNT(*).']],
      explain: ['For Joko the LEFT JOIN creates one row with NULLs. COUNT(*) would count it as 1; COUNT(TransactionID) skips NULL and gives 0.',
        'Untuk Joko, LEFT JOIN membuat satu baris berisi NULL. COUNT(*) menghitungnya 1; COUNT(TransactionID) melewati NULL dan memberi 0.']
    },
    {
      topic: 'select', tables: ['MsStaff'], keys: ['LEFT', 'CONCAT', 'SUBSTRING', 'TIMESTAMPDIFF'],
      task: ["Display StaffName, Gender (obtained from the first character of StaffGender), Phone (obtained from replacing the first character of StaffPhone with '+62', e.g. '+6281211110001'), and Age (obtained from the full years between StaffDOB and '2025-12-31') for every staff whose Age is at least 30.",
        "Tampilkan StaffName, Gender (didapat dari karakter pertama StaffGender), Phone (didapat dari mengganti karakter pertama StaffPhone dengan '+62', contoh '+6281211110001'), dan Age (didapat dari jumlah tahun penuh antara StaffDOB dan '2025-12-31') untuk setiap staff yang Age-nya minimal 30."],
      sql: `SELECT StaffName, LEFT(StaffGender, 1) AS Gender, CONCAT('+62', SUBSTRING(StaffPhone, 2)) AS Phone,
  TIMESTAMPDIFF(YEAR, StaffDOB, '2025-12-31') AS Age
FROM MsStaff
WHERE TIMESTAMPDIFF(YEAR, StaffDOB, '2025-12-31') >= 30;`,
      hints: [["SUBSTRING(text, 2) returns everything from the 2nd character. CONCAT('+62', ...)", "SUBSTRING(teks, 2) mengembalikan semua mulai karakter ke-2. CONCAT('+62', ...)"],
        ["TIMESTAMPDIFF(YEAR, StaffDOB, '2025-12-31') counts full years.", "TIMESTAMPDIFF(YEAR, StaffDOB, '2025-12-31') menghitung tahun penuh."]],
      explain: ['TIMESTAMPDIFF counts only completed years; 2025 - YEAR(StaffDOB) ignores the birthday and can be one year too high.',
        'TIMESTAMPDIFF hanya menghitung tahun yang sudah genap; 2025 - YEAR(StaffDOB) mengabaikan tanggal lahir dan bisa lebih satu tahun.']
    },
    {
      topic: 'union', tables: ['MsWallet'], keys: ['COUNT', 'AVG', 'UNION'],
      task: ["Display Status (obtained from the text 'Above Average') and Total Wallet (obtained from the number of wallets whose WalletPrice is above the average WalletPrice). Then, combine it with Status (obtained from the text 'Below Average') and Total Wallet (obtained from the number of wallets whose WalletPrice is at or below the average WalletPrice).",
        "Tampilkan Status (didapat dari teks 'Above Average') dan Total Wallet (didapat dari jumlah dompet yang WalletPrice-nya di atas rata-rata WalletPrice). Lalu, gabungkan dengan Status (didapat dari teks 'Below Average') dan Total Wallet (didapat dari jumlah dompet yang WalletPrice-nya sama dengan atau di bawah rata-rata WalletPrice)."],
      sql: `SELECT 'Above Average' AS Status, COUNT(WalletID) AS \`Total Wallet\`
FROM MsWallet
WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)
UNION
SELECT 'Below Average', COUNT(WalletID)
FROM MsWallet
WHERE WalletPrice <= (SELECT AVG(WalletPrice) FROM MsWallet);`,
      hints: [['Each row of the result is its own SELECT with COUNT.', 'Setiap baris hasil adalah SELECT sendiri dengan COUNT.'], ['WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)', 'WHERE WalletPrice > (SELECT AVG(WalletPrice) FROM MsWallet)']],
      explain: ['Both rows have Total 6, but they are not duplicates because Status differs.', 'Kedua baris punya Total 6, tetapi bukan duplikat karena Status-nya berbeda.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff', 'TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['RIGHT', 'UPPER', 'IN', 'HAVING', 'UNION', 'ORDER BY'], ordered: true,
      task: ['Display Code (obtained from the last 3 characters of CustomerID) and Name (obtained from CustomerName in uppercase) for every customer whose total spending is more than 1500000. Then, combine it with Code (obtained from the last 3 characters of StaffID) and Name (obtained from StaffName in uppercase) for every staff who has sold a wallet whose WalletPrice is at least 480000. Then, sort it based on Name alphabetically.',
        'Tampilkan Code (didapat dari 3 karakter terakhir CustomerID) dan Name (didapat dari CustomerName dalam huruf besar) untuk setiap customer yang total belanjanya lebih dari 1500000. Lalu, gabungkan dengan Code (didapat dari 3 karakter terakhir StaffID) dan Name (didapat dari StaffName dalam huruf besar) untuk setiap staff yang pernah menjual dompet dengan WalletPrice minimal 480000. Lalu, urutkan berdasarkan Name sesuai abjad.'],
      sql: `SELECT RIGHT(CustomerID, 3) AS Code, UPPER(CustomerName) AS Name
FROM MsCustomer
WHERE CustomerID IN (
  SELECT th.CustomerID
  FROM TransactionHeader th
  JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
  JOIN MsWallet mw ON td.WalletID = mw.WalletID
  GROUP BY th.CustomerID
  HAVING SUM(Quantity * WalletPrice) > 1500000
)
UNION
SELECT RIGHT(StaffID, 3), UPPER(StaffName)
FROM MsStaff
WHERE StaffID IN (
  SELECT th.StaffID
  FROM TransactionHeader th
  JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
  JOIN MsWallet mw ON td.WalletID = mw.WalletID
  WHERE WalletPrice >= 480000
)
ORDER BY Name;`,
      hints: [['Both halves use IN with a subquery that joins TransactionHeader, TransactionDetail and MsWallet.', 'Kedua bagian memakai IN dengan subquery yang men-JOIN TransactionHeader, TransactionDetail, dan MsWallet.'],
        ['A single ORDER BY Name at the very end sorts the whole union.', 'Satu ORDER BY Name di paling akhir mengurutkan seluruh hasil union.']],
      explain: ['Only the last SELECT of a UNION may have ORDER BY, and it may use the alias from the first SELECT.', 'Hanya SELECT terakhir dalam UNION yang boleh punya ORDER BY, dan boleh memakai alias dari SELECT pertama.']
    },
    {
      topic: 'union', tables: ['TransactionDetail', 'MsWallet'], keys: ['SUM', 'MAX', 'MIN', 'GROUP BY', 'HAVING', 'UNION'],
      task: ["Display TransactionID, Total Price (obtained from the sum of Quantity multiplied by WalletPrice), and Note (obtained from the text 'Highest') for the transaction with the highest Total Price. Then, combine it with TransactionID, Total Price, and Note (obtained from the text 'Lowest') for the transaction with the lowest Total Price.",
        "Tampilkan TransactionID, Total Price (didapat dari jumlah Quantity dikali WalletPrice), dan Note (didapat dari teks 'Highest') untuk transaksi dengan Total Price tertinggi. Lalu, gabungkan dengan TransactionID, Total Price, dan Note (didapat dari teks 'Lowest') untuk transaksi dengan Total Price terendah."],
      sql: `SELECT TransactionID, SUM(Quantity * WalletPrice) AS \`Total Price\`, 'Highest' AS Note
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY TransactionID
HAVING SUM(Quantity * WalletPrice) = (
  SELECT MAX(x.Total) FROM (
    SELECT SUM(Quantity * WalletPrice) AS Total
    FROM TransactionDetail td2 JOIN MsWallet mw2 ON td2.WalletID = mw2.WalletID
    GROUP BY td2.TransactionID) AS x)
UNION
SELECT TransactionID, SUM(Quantity * WalletPrice), 'Lowest'
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY TransactionID
HAVING SUM(Quantity * WalletPrice) = (
  SELECT MIN(x.Total) FROM (
    SELECT SUM(Quantity * WalletPrice) AS Total
    FROM TransactionDetail td2 JOIN MsWallet mw2 ON td2.WalletID = mw2.WalletID
    GROUP BY td2.TransactionID) AS x);`,
      hints: [['Build the per-transaction totals as an alias subquery, then take MAX or MIN of it.', 'Buat total per transaksi sebagai alias subquery, lalu ambil MAX atau MIN-nya.'],
        ['HAVING SUM(Quantity * WalletPrice) = (SELECT MAX(x.Total) FROM (...) AS x)', 'HAVING SUM(Quantity * WalletPrice) = (SELECT MAX(x.Total) FROM (...) AS x)']],
      explain: ['(SELECT ... ORDER BY ... LIMIT 1) UNION (SELECT ... LIMIT 1) is another valid MariaDB answer, as long as each part is in brackets.',
        '(SELECT ... ORDER BY ... LIMIT 1) UNION (SELECT ... LIMIT 1) juga jawaban MariaDB yang benar, asal setiap bagian diberi kurung.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['COUNT', 'GROUP BY', 'UNION'],
      task: ["Display Gender (obtained from CustomerGender), Total Person (obtained from the number of customers), and Type (obtained from the text 'Customer') for every customer gender. Then, combine it with Gender (obtained from StaffGender), Total Person (obtained from the number of staff), and Type (obtained from the text 'Staff') for every staff gender.",
        "Tampilkan Gender (didapat dari CustomerGender), Total Person (didapat dari jumlah customer), dan Type (didapat dari teks 'Customer') untuk setiap gender customer. Lalu, gabungkan dengan Gender (didapat dari StaffGender), Total Person (didapat dari jumlah staff), dan Type (didapat dari teks 'Staff') untuk setiap gender staff."],
      sql: `SELECT CustomerGender AS Gender, COUNT(CustomerID) AS \`Total Person\`, 'Customer' AS Type
FROM MsCustomer
GROUP BY CustomerGender
UNION
SELECT StaffGender, COUNT(StaffID), 'Staff'
FROM MsStaff
GROUP BY StaffGender;`,
      hints: [['Each half groups by its own gender column.', 'Setiap bagian dikelompokkan dengan kolom gender-nya sendiri.'], ["SELECT CustomerGender AS Gender, COUNT(CustomerID) AS `Total Person`, 'Customer' AS Type FROM MsCustomer GROUP BY CustomerGender UNION ...", "SELECT CustomerGender AS Gender, COUNT(CustomerID) AS `Total Person`, 'Customer' AS Type FROM MsCustomer GROUP BY CustomerGender UNION ..."]],
      explain: ['The Type column tells the four rows apart: two customer genders and two staff genders.', 'Kolom Type membedakan empat baris: dua gender customer dan dua gender staff.']
    },
    {
      topic: 'order', tables: ['TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['MONTHNAME', 'SUM', 'JOIN', 'GROUP BY', 'ORDER BY'], ordered: true,
      task: ['Display Month (obtained from the month name of TransactionDate) and Income (obtained from the sum of Quantity multiplied by WalletPrice) for every month that has a transaction. Then, sort it based on Income from the highest.',
        'Tampilkan Month (didapat dari nama bulan TransactionDate) dan Income (didapat dari jumlah Quantity dikali WalletPrice) untuk setiap bulan yang memiliki transaksi. Lalu, urutkan berdasarkan Income dari yang tertinggi.'],
      sql: `SELECT MONTHNAME(TransactionDate) AS Month, SUM(Quantity * WalletPrice) AS Income
FROM TransactionHeader th
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY MONTH(TransactionDate), MONTHNAME(TransactionDate)
ORDER BY Income DESC;`,
      hints: [['Group by the month, sum the price times quantity.', 'Kelompokkan per bulan, jumlahkan harga dikali quantity.'], ['ORDER BY Income DESC', 'ORDER BY Income DESC']],
      explain: ['Grouping by the month number as well keeps months of different years apart if the data grows.', 'Mengelompokkan juga dengan nomor bulan menjaga bulan dari tahun berbeda tetap terpisah jika data bertambah.']
    },
    {
      topic: 'order', tables: ['MsCustomer'], keys: ['YEAR', 'ORDER BY'], ordered: true,
      task: ['Display CustomerName, CustomerGender, and Age (obtained from 2025 minus the year of CustomerDOB) for every customer. Then, sort it based on CustomerGender alphabetically, then by Age from the youngest, then by CustomerName alphabetically.',
        'Tampilkan CustomerName, CustomerGender, dan Age (didapat dari 2025 dikurangi tahun CustomerDOB) untuk setiap customer. Lalu, urutkan berdasarkan CustomerGender sesuai abjad, lalu Age dari yang termuda, lalu CustomerName sesuai abjad.'],
      sql: `SELECT CustomerName, CustomerGender, 2025 - YEAR(CustomerDOB) AS Age
FROM MsCustomer
ORDER BY CustomerGender ASC, Age ASC, CustomerName ASC;`,
      hints: [['2025 - YEAR(CustomerDOB) AS Age', '2025 - YEAR(CustomerDOB) AS Age'], ['ORDER BY CustomerGender ASC, Age ASC, CustomerName ASC', 'ORDER BY CustomerGender ASC, Age ASC, CustomerName ASC']],
      explain: ['Three sort levels: gender first, then age inside each gender, then name when both are equal.', 'Tiga tingkat urutan: gender dulu, lalu umur di dalam gender, lalu nama jika keduanya sama.']
    },
    {
      topic: 'alter', tables: ['TransactionHeader'], keys: ['ALTER TABLE', 'CONSTRAINT', 'CHECK', 'IN'],
      task: ["Add PaymentType as a new column on the TransactionHeader table with VARCHAR(20) data type and add a constraint named 'CheckPaymentType' to validate that PaymentType must be 'Cash', 'Debit', or 'Credit'.",
        "Tambahkan PaymentType sebagai kolom baru pada tabel TransactionHeader dengan tipe data VARCHAR(20) dan tambahkan constraint bernama 'CheckPaymentType' untuk memvalidasi bahwa PaymentType harus 'Cash', 'Debit', atau 'Credit'."],
      sql: `ALTER TABLE TransactionHeader ADD PaymentType VARCHAR(20);
ALTER TABLE TransactionHeader ADD CONSTRAINT CheckPaymentType CHECK (PaymentType IN ('Cash', 'Debit', 'Credit'));`,
      hints: [['Two statements: the column first, then the constraint.', 'Dua perintah: kolom dulu, lalu constraint.'], ["CHECK (PaymentType IN ('Cash', 'Debit', 'Credit'))", "CHECK (PaymentType IN ('Cash', 'Debit', 'Credit'))"]],
      explain: ["PaymentType = 'Cash' OR PaymentType = 'Debit' OR PaymentType = 'Credit' is accepted as the same rule.", "PaymentType = 'Cash' OR PaymentType = 'Debit' OR PaymentType = 'Credit' diterima sebagai aturan yang sama."]
    },
    {
      topic: 'alter', tables: ['MsCustomer'], keys: ['ALTER TABLE', 'CONSTRAINT', 'FOREIGN KEY', 'REFERENCES'],
      task: ["Add FavoriteWalletID as a new column on the MsCustomer table with CHAR(5) data type and add a constraint named 'FK_Customer_Wallet' that makes FavoriteWalletID a foreign key referencing WalletID on the MsWallet table.",
        "Tambahkan FavoriteWalletID sebagai kolom baru pada tabel MsCustomer dengan tipe data CHAR(5) dan tambahkan constraint bernama 'FK_Customer_Wallet' yang menjadikan FavoriteWalletID foreign key yang mereferensikan WalletID pada tabel MsWallet."],
      sql: `ALTER TABLE MsCustomer ADD FavoriteWalletID CHAR(5);
ALTER TABLE MsCustomer ADD CONSTRAINT FK_Customer_Wallet FOREIGN KEY (FavoriteWalletID) REFERENCES MsWallet(WalletID);`,
      hints: [['ADD CONSTRAINT name FOREIGN KEY (column) REFERENCES table(column)', 'ADD CONSTRAINT nama FOREIGN KEY (kolom) REFERENCES tabel(kolom)'],
        ['The new column must have the same type as WalletID: CHAR(5).', 'Kolom baru harus bertipe sama dengan WalletID: CHAR(5).']],
      explain: ['With a different type (e.g. INT) MariaDB refuses the foreign key with errno 150. ON UPDATE CASCADE ON DELETE CASCADE may be added.',
        'Dengan tipe berbeda (contoh INT) MariaDB menolak foreign key dengan errno 150. ON UPDATE CASCADE ON DELETE CASCADE boleh ditambahkan.']
    },
    {
      topic: 'view', tables: ['MsWallet', 'TransactionDetail'], keys: ['CREATE VIEW', 'LEFT JOIN', 'IFNULL', 'SUM', 'CASE', 'GROUP BY'],
      task: ["Create a view named 'ViewWalletSalesStatus' to display WalletID, WalletColor, Total Sold (obtained from the total Quantity, or 0 if never sold), and Status (obtained from 'Never Sold' if the wallet was never sold, 'Best Seller' if Total Sold is at least 5, otherwise 'Regular') for every wallet.",
        "Buat view bernama 'ViewWalletSalesStatus' untuk menampilkan WalletID, WalletColor, Total Sold (didapat dari total Quantity, atau 0 jika belum pernah terjual), dan Status (didapat dari 'Never Sold' jika belum pernah terjual, 'Best Seller' jika Total Sold minimal 5, selain itu 'Regular') untuk setiap dompet."],
      sql: `CREATE VIEW ViewWalletSalesStatus AS
SELECT mw.WalletID, WalletColor, IFNULL(SUM(Quantity), 0) AS \`Total Sold\`,
  CASE WHEN SUM(Quantity) IS NULL THEN 'Never Sold'
       WHEN SUM(Quantity) >= 5 THEN 'Best Seller'
       ELSE 'Regular' END AS Status
FROM MsWallet mw
LEFT JOIN TransactionDetail td ON mw.WalletID = td.WalletID
GROUP BY mw.WalletID, WalletColor;`,
      hints: [['LEFT JOIN keeps WA010, which has no details; its SUM is NULL.', 'LEFT JOIN menyimpan WA010 yang tidak punya detail; SUM-nya NULL.'], ['IFNULL(SUM(Quantity), 0) and CASE WHEN SUM(Quantity) IS NULL THEN ...', 'IFNULL(SUM(Quantity), 0) dan CASE WHEN SUM(Quantity) IS NULL THEN ...']],
      explain: ['SUM over only NULL values is NULL, not 0. IFNULL turns it into 0 for display.', 'SUM dari nilai NULL saja hasilnya NULL, bukan 0. IFNULL mengubahnya menjadi 0 untuk ditampilkan.']
    },
    {
      topic: 'view', tables: ['MsCustomer'], keys: ['CREATE VIEW', 'CASE', 'YEAR'],
      task: ["Create a view named 'ViewCustomerAgeGroup' to display CustomerName, Age (obtained from 2025 minus the year of CustomerDOB), and Age Group (obtained from 'Under 30' if Age is less than 30, otherwise '30 and Above') for every customer.",
        "Buat view bernama 'ViewCustomerAgeGroup' untuk menampilkan CustomerName, Age (didapat dari 2025 dikurangi tahun CustomerDOB), dan Age Group (didapat dari 'Under 30' jika Age kurang dari 30, selain itu '30 and Above') untuk setiap customer."],
      sql: `CREATE VIEW ViewCustomerAgeGroup AS
SELECT CustomerName, 2025 - YEAR(CustomerDOB) AS Age,
  CASE WHEN 2025 - YEAR(CustomerDOB) < 30 THEN 'Under 30' ELSE '30 and Above' END AS \`Age Group\`
FROM MsCustomer;`,
      hints: [['The CASE cannot use the alias Age; repeat the expression.', 'CASE tidak bisa memakai alias Age; tulis ulang ekspresinya.'], ["CASE WHEN 2025 - YEAR(CustomerDOB) < 30 THEN 'Under 30' ELSE '30 and Above' END", "CASE WHEN 2025 - YEAR(CustomerDOB) < 30 THEN 'Under 30' ELSE '30 and Above' END"]],
      explain: ["An alias only exists after SELECT finishes, so other columns of the same SELECT cannot refer to it.", 'Alias baru ada setelah SELECT selesai, jadi kolom lain di SELECT yang sama tidak bisa memakainya.']
    },
    {
      topic: 'view', tables: ['MsStaff', 'TransactionHeader'], keys: ['CREATE VIEW', 'CASE', 'IN', 'GROUP BY', 'HAVING'],
      task: ["Create a view named 'ViewStaffLevel' to display StaffName and Level (obtained from 'Senior Seller' if the staff has handled at least 2 transactions, otherwise 'Junior Seller') for every staff.",
        "Buat view bernama 'ViewStaffLevel' untuk menampilkan StaffName dan Level (didapat dari 'Senior Seller' jika staff sudah menangani minimal 2 transaksi, selain itu 'Junior Seller') untuk setiap staff."],
      sql: `CREATE VIEW ViewStaffLevel AS
SELECT StaffName,
  CASE WHEN StaffID IN (SELECT StaffID FROM TransactionHeader GROUP BY StaffID HAVING COUNT(TransactionID) >= 2)
       THEN 'Senior Seller' ELSE 'Junior Seller' END AS Level
FROM MsStaff;`,
      hints: [['A CASE condition can contain IN (subquery).', 'Kondisi CASE boleh berisi IN (subquery).'], ['CASE WHEN StaffID IN (SELECT StaffID FROM TransactionHeader GROUP BY StaffID HAVING COUNT(TransactionID) >= 2) THEN ...', 'CASE WHEN StaffID IN (SELECT StaffID FROM TransactionHeader GROUP BY StaffID HAVING COUNT(TransactionID) >= 2) THEN ...']],
      explain: ['A LEFT JOIN + GROUP BY with CASE WHEN COUNT(TransactionID) >= 2 gives the same result.', 'LEFT JOIN + GROUP BY dengan CASE WHEN COUNT(TransactionID) >= 2 memberi hasil yang sama.']
    },
    {
      topic: 'view', tables: ['MsCustomer', 'TransactionHeader', 'TransactionDetail', 'MsWallet'], keys: ['CREATE VIEW', 'SUM', 'CASE', 'JOIN', 'GROUP BY'],
      task: ["Create a view named 'ViewCustomerLevel' to display CustomerName, Total Spending (obtained from the sum of Quantity multiplied by WalletPrice), and Level (obtained from 'Gold' if Total Spending is more than 2000000, 'Silver' if it is more than 1000000, otherwise 'Bronze') for every customer who has made a transaction.",
        "Buat view bernama 'ViewCustomerLevel' untuk menampilkan CustomerName, Total Spending (didapat dari jumlah Quantity dikali WalletPrice), dan Level (didapat dari 'Gold' jika Total Spending lebih dari 2000000, 'Silver' jika lebih dari 1000000, selain itu 'Bronze') untuk setiap customer yang pernah bertransaksi."],
      sql: `CREATE VIEW ViewCustomerLevel AS
SELECT CustomerName, SUM(Quantity * WalletPrice) AS \`Total Spending\`,
  CASE WHEN SUM(Quantity * WalletPrice) > 2000000 THEN 'Gold'
       WHEN SUM(Quantity * WalletPrice) > 1000000 THEN 'Silver'
       ELSE 'Bronze' END AS Level
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
JOIN TransactionDetail td ON th.TransactionID = td.TransactionID
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY mc.CustomerID, CustomerName;`,
      hints: [['CASE can test an aggregate: CASE WHEN SUM(...) > 2000000 THEN ...', 'CASE bisa menguji agregat: CASE WHEN SUM(...) > 2000000 THEN ...'], ['Join four tables and GROUP BY the customer.', 'JOIN empat tabel dan GROUP BY customer.']],
      explain: ['The CASE runs once per group, after SUM is known.', 'CASE dijalankan sekali per grup, setelah SUM diketahui.']
    },
    {
      topic: 'update', tables: ['MsWallet'], keys: ['UPDATE', 'CASE'],
      task: ["Update wallet data from MsWallet by increasing WalletPrice by 20% for wallets whose WalletColor is 'Black' and by 10% for wallets whose WalletColor is 'Brown'. Other wallets stay the same. Use one UPDATE.",
        "Ubah data dompet di MsWallet dengan menaikkan WalletPrice sebesar 20% untuk dompet berwarna 'Black' dan 10% untuk dompet berwarna 'Brown'. Dompet lain tetap. Gunakan satu UPDATE."],
      sql: `UPDATE MsWallet
SET WalletPrice = CASE WHEN WalletColor = 'Black' THEN WalletPrice * 1.2
                       WHEN WalletColor = 'Brown' THEN WalletPrice * 1.1
                       ELSE WalletPrice END;`,
      hints: [['CASE can decide the new value inside SET.', 'CASE bisa menentukan nilai baru di dalam SET.'], ['Do not forget ELSE WalletPrice, or other wallets become NULL.', 'Jangan lupa ELSE WalletPrice, atau dompet lain menjadi NULL.']],
      explain: ["Adding WHERE WalletColor IN ('Black', 'Brown') is also fine and touches fewer rows.", "Menambahkan WHERE WalletColor IN ('Black', 'Brown') juga boleh dan menyentuh lebih sedikit baris."]
    },
    {
      topic: 'update', tables: ['TransactionHeader', 'MsStaff'], keys: ['UPDATE', 'DATE_ADD', 'IN'],
      task: ['Update transaction data from TransactionHeader by moving TransactionDate one day later for every transaction handled by a staff who was born after 1995.',
        'Ubah data transaksi di TransactionHeader dengan memundurkan TransactionDate satu hari untuk setiap transaksi yang ditangani staff yang lahir setelah tahun 1995.'],
      sql: `UPDATE TransactionHeader
SET TransactionDate = DATE_ADD(TransactionDate, INTERVAL 1 DAY)
WHERE StaffID IN (SELECT StaffID FROM MsStaff WHERE YEAR(StaffDOB) > 1995);`,
      hints: [['DATE_ADD(date, INTERVAL 1 DAY) adds one day.', 'DATE_ADD(tanggal, INTERVAL 1 DAY) menambah satu hari.'], ['WHERE StaffID IN (SELECT StaffID FROM MsStaff WHERE YEAR(StaffDOB) > 1995)', 'WHERE StaffID IN (SELECT StaffID FROM MsStaff WHERE YEAR(StaffDOB) > 1995)']],
      explain: ["TransactionDate + 1 does not give a date in MariaDB (it gives a number like 20250316). Use DATE_ADD.", 'TransactionDate + 1 tidak menghasilkan tanggal di MariaDB (hasilnya angka seperti 20250316). Gunakan DATE_ADD.']
    },
    {
      topic: 'delete', tables: ['TransactionDetail', 'MsWallet', 'TransactionHeader', 'MsCustomer'], keys: ['DELETE', 'JOIN'],
      task: ["Delete transaction detail data from TransactionDetail for every wallet whose WalletPrice is more than 400000 and that was bought by a customer whose CustomerGender is 'Male'.",
        "Hapus data detail transaksi dari TransactionDetail untuk setiap dompet yang WalletPrice-nya lebih dari 400000 dan dibeli oleh customer dengan CustomerGender 'Male'."],
      sql: `DELETE td
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
JOIN TransactionHeader th ON td.TransactionID = th.TransactionID
JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID
WHERE WalletPrice > 400000 AND CustomerGender = 'Male';`,
      hints: [['DELETE td FROM TransactionDetail td JOIN ... WHERE ...', 'DELETE td FROM TransactionDetail td JOIN ... WHERE ...'], ["WHERE WalletPrice > 400000 AND CustomerGender = 'Male'", "WHERE WalletPrice > 400000 AND CustomerGender = 'Male'"]],
      explain: ['Only one detail matches: TR009 with WA007. The JOINed tables are read, not changed.', 'Hanya satu detail yang cocok: TR009 dengan WA007. Tabel yang di-JOIN hanya dibaca, tidak diubah.']
    },
    {
      topic: 'delete', tables: ['MsWallet', 'TransactionDetail'], keys: ['DELETE', 'NOT IN', 'AVG'],
      task: ['Delete wallet data from MsWallet for every wallet that has never been bought and whose WalletPrice is more than the average WalletPrice.',
        'Hapus data dompet dari MsWallet untuk setiap dompet yang belum pernah dibeli dan WalletPrice-nya lebih dari rata-rata WalletPrice.'],
      sql: `DELETE FROM MsWallet
WHERE WalletID NOT IN (SELECT WalletID FROM TransactionDetail)
  AND WalletPrice > (SELECT AVG(x.WalletPrice) FROM (SELECT WalletPrice FROM MsWallet) AS x);`,
      hints: [['MariaDB refuses (SELECT AVG(WalletPrice) FROM MsWallet) here: error 1093, you cannot read the table you are deleting from.', 'MariaDB menolak (SELECT AVG(WalletPrice) FROM MsWallet) di sini: error 1093, tabel yang sedang dihapus tidak boleh dibaca.'],
        ['Wrap it in an alias subquery: (SELECT AVG(x.WalletPrice) FROM (SELECT WalletPrice FROM MsWallet) AS x)', 'Bungkus dengan alias subquery: (SELECT AVG(x.WalletPrice) FROM (SELECT WalletPrice FROM MsWallet) AS x)']],
      explain: ['The inner derived table is copied first, so MariaDB no longer reads MsWallet while deleting from it.', 'Tabel turunan di dalam disalin dulu, jadi MariaDB tidak lagi membaca MsWallet saat menghapus darinya.']
    }
  ]
});
