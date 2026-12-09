// Stage 3 · Iron: HAVING starts here; string/date functions, IN subqueries, CHANGE, JOIN update.
// Includes lab practice questions (CONCAT/YEAR, REPLACE/UNION/LIKE, email CHECK, LOWER/IN/ORDER BY).
DBF.stages.push({
  key: 'iron',
  name: ['Iron Forge', 'Tempa Besi'],
  blurb: ['Heat it up: HAVING, string and date functions, subqueries.', 'Panaskan: HAVING, fungsi teks dan tanggal, subquery.'],
  questions: [
    {
      topic: 'select', tables: ['MsCustomer'], keys: ['CONCAT', 'YEAR'],
      task: ["Display CustomerName (obtained from adding 'Ms. ' in front of CustomerName), CustomerAddress, and CustomerPhone for every female customer who was born in 1994 or earlier.",
        "Tampilkan CustomerName (didapat dari menambahkan 'Ms. ' di depan CustomerName), CustomerAddress, dan CustomerPhone untuk setiap customer perempuan yang lahir pada tahun 1994 atau sebelumnya."],
      sql: `SELECT CONCAT('Ms. ', CustomerName) AS CustomerName, CustomerAddress, CustomerPhone
FROM MsCustomer
WHERE CustomerGender = 'Female' AND YEAR(CustomerDOB) <= 1994;`,
      hints: [["CONCAT('Ms. ', CustomerName) joins the two texts. In MariaDB + does not join text.", "CONCAT('Ms. ', CustomerName) menggabungkan dua teks. Di MariaDB + tidak menggabungkan teks."],
        ["WHERE CustomerGender = 'Female' AND YEAR(CustomerDOB) <= 1994", "WHERE CustomerGender = 'Female' AND YEAR(CustomerDOB) <= 1994"]],
      explain: ["The column keeps the name CustomerName because of AS CustomerName. Note the space inside 'Ms. ' so the result reads 'Ms. Ayu Kartika'.",
        "Kolom tetap bernama CustomerName karena AS CustomerName. Perhatikan spasi di dalam 'Ms. ' agar hasilnya 'Ms. Ayu Kartika'."]
    },
    {
      topic: 'select', tables: ['TransactionHeader'], keys: ['COUNT', 'GROUP BY', 'HAVING'],
      task: ['Display CustomerID and Total Transaction (obtained from the number of transactions) for every customer who has made more than 1 transaction.',
        'Tampilkan CustomerID dan Total Transaction (didapat dari jumlah transaksi) untuk setiap customer yang sudah melakukan lebih dari 1 transaksi.'],
      sql: `SELECT CustomerID, COUNT(TransactionID) AS \`Total Transaction\`
FROM TransactionHeader
GROUP BY CustomerID
HAVING COUNT(TransactionID) > 1;`,
      hints: [['GROUP BY CustomerID makes one row per customer; COUNT counts their transactions.', 'GROUP BY CustomerID membuat satu baris per customer; COUNT menghitung transaksinya.'],
        ['Filter the groups with HAVING COUNT(TransactionID) > 1.', 'Saring grup dengan HAVING COUNT(TransactionID) > 1.']],
      explain: ['WHERE filters rows before grouping; HAVING filters groups after they are counted, so a condition on COUNT goes in HAVING.',
        'WHERE menyaring baris sebelum dikelompokkan; HAVING menyaring grup setelah dihitung, jadi kondisi pada COUNT ditulis di HAVING.']
    },
    {
      topic: 'select', tables: ['MsWallet', 'TransactionDetail'], keys: ['SUM', 'JOIN', 'GROUP BY', 'HAVING'],
      task: ['Display WalletColor and Total Sold (obtained from the total Quantity) for every wallet color whose total Quantity sold is more than 5.',
        'Tampilkan WalletColor dan Total Sold (didapat dari total Quantity) untuk setiap warna dompet yang total Quantity terjualnya lebih dari 5.'],
      sql: `SELECT WalletColor, SUM(Quantity) AS \`Total Sold\`
FROM MsWallet mw
JOIN TransactionDetail td ON mw.WalletID = td.WalletID
GROUP BY WalletColor
HAVING SUM(Quantity) > 5;`,
      hints: [['JOIN to get the color, then GROUP BY WalletColor.', 'JOIN untuk mendapat warna, lalu GROUP BY WalletColor.'], ['HAVING SUM(Quantity) > 5', 'HAVING SUM(Quantity) > 5']],
      explain: ['Three black wallets are summed together into one Black group (17 pieces).', 'Tiga dompet hitam dijumlahkan menjadi satu grup Black (17 buah).']
    },
    {
      topic: 'select', tables: ['MsWallet', 'TransactionDetail'], keys: ['NOT IN'],
      task: ['Display WalletID, WalletColor, and WalletPrice for every wallet that has never been bought.', 'Tampilkan WalletID, WalletColor, dan WalletPrice untuk setiap dompet yang belum pernah dibeli.'],
      sql: `SELECT WalletID, WalletColor, WalletPrice
FROM MsWallet
WHERE WalletID NOT IN (SELECT WalletID FROM TransactionDetail);`,
      hints: [['Bought wallets are the WalletIDs that appear in TransactionDetail.', 'Dompet yang dibeli adalah WalletID yang ada di TransactionDetail.'], ['WHERE WalletID NOT IN (SELECT WalletID FROM TransactionDetail)', 'WHERE WalletID NOT IN (SELECT WalletID FROM TransactionDetail)']],
      explain: ['The subquery returns a list of IDs; NOT IN keeps the wallets missing from it. Only WA010 was never bought.',
        'Subquery menghasilkan daftar ID; NOT IN menyimpan dompet yang tidak ada di daftar itu. Hanya WA010 yang belum pernah dibeli.']
    },
    {
      topic: 'union', tables: ['MsCustomer', 'MsStaff'], keys: ['SELECT', 'REPLACE', 'UNION', 'LIKE'],
      task: ["Display ID (obtained from replacing 'CU' in CustomerID with 'CUSTOMER'), Name (obtained from CustomerName), and Gender (obtained from CustomerGender) for every customer whose CustomerAddress contains 'p'. Then, combine it with ID (obtained from replacing 'ST' in StaffID with 'STAFF'), Name (obtained from StaffName), and Gender (obtained from StaffGender) for every staff whose StaffAddress contains 'd'.",
        "Tampilkan ID (didapat dari mengganti 'CU' pada CustomerID dengan 'CUSTOMER'), Name (didapat dari CustomerName), dan Gender (didapat dari CustomerGender) untuk setiap customer yang CustomerAddress-nya mengandung 'p'. Lalu, gabungkan dengan ID (didapat dari mengganti 'ST' pada StaffID dengan 'STAFF'), Name (didapat dari StaffName), dan Gender (didapat dari StaffGender) untuk setiap staff yang StaffAddress-nya mengandung 'd'."],
      sql: `SELECT REPLACE(CustomerID, 'CU', 'CUSTOMER') AS ID, CustomerName AS Name, CustomerGender AS Gender
FROM MsCustomer
WHERE CustomerAddress LIKE '%p%'
UNION
SELECT REPLACE(StaffID, 'ST', 'STAFF'), StaffName, StaffGender
FROM MsStaff
WHERE StaffAddress LIKE '%d%';`,
      hints: [["REPLACE(text, 'old', 'new'). \"Contains 'p'\" is LIKE '%p%'.", "REPLACE(teks, 'lama', 'baru'). \"Mengandung 'p'\" adalah LIKE '%p%'."],
        ["SELECT REPLACE(CustomerID, 'CU', 'CUSTOMER') AS ID, CustomerName AS Name, CustomerGender AS Gender FROM MsCustomer WHERE CustomerAddress LIKE '%p%' UNION ...", "SELECT REPLACE(CustomerID, 'CU', 'CUSTOMER') AS ID, CustomerName AS Name, CustomerGender AS Gender FROM MsCustomer WHERE CustomerAddress LIKE '%p%' UNION ..."]],
      explain: ["LIKE in MariaDB ignores upper/lower case, so 'Green Point Street' matches '%p%'. REPLACE does care about case: 'CU' must be uppercase.",
        "LIKE di MariaDB tidak membedakan huruf besar/kecil, jadi 'Green Point Street' cocok dengan '%p%'. REPLACE membedakannya: 'CU' harus huruf besar."]
    },
    {
      topic: 'union', tables: ['MsStaff', 'MsCustomer'], keys: ['MIN', 'MAX', 'UNION'],
      task: ["Display Name (obtained from StaffName) and Category (obtained from the text 'Oldest Staff') for the staff with the earliest StaffDOB. Then, combine it with Name (obtained from CustomerName) and Category (obtained from the text 'Youngest Customer') for the customer with the latest CustomerDOB.",
        "Tampilkan Name (didapat dari StaffName) dan Category (didapat dari teks 'Oldest Staff') untuk staff dengan StaffDOB paling awal. Lalu, gabungkan dengan Name (didapat dari CustomerName) dan Category (didapat dari teks 'Youngest Customer') untuk customer dengan CustomerDOB paling akhir."],
      sql: `SELECT StaffName AS Name, 'Oldest Staff' AS Category
FROM MsStaff
WHERE StaffDOB = (SELECT MIN(StaffDOB) FROM MsStaff)
UNION
SELECT CustomerName, 'Youngest Customer'
FROM MsCustomer
WHERE CustomerDOB = (SELECT MAX(CustomerDOB) FROM MsCustomer);`,
      hints: [["A fixed text column: 'Oldest Staff' AS Category.", "Kolom teks tetap: 'Oldest Staff' AS Category."], ['WHERE StaffDOB = (SELECT MIN(StaffDOB) FROM MsStaff)', 'WHERE StaffDOB = (SELECT MIN(StaffDOB) FROM MsStaff)']],
      explain: ['You cannot write WHERE StaffDOB = MIN(StaffDOB); the aggregate has to be inside a subquery.', 'Tidak bisa menulis WHERE StaffDOB = MIN(StaffDOB); agregat harus di dalam subquery.']
    },
    {
      topic: 'union', tables: ['MsWallet', 'TransactionDetail'], keys: ['CONCAT', 'IN', 'HAVING', 'UNION'],
      task: ["Display Wallet (obtained from WalletID followed by ' - ' and WalletColor, e.g. 'WA001 - Black') and Status (obtained from the text 'Premium') for every wallet whose WalletPrice is more than 400000. Then, combine it with Wallet and Status (obtained from the text 'Best Seller') for every wallet whose total Quantity sold is more than 5.",
        "Tampilkan Wallet (didapat dari WalletID diikuti ' - ' dan WalletColor, contoh 'WA001 - Black') dan Status (didapat dari teks 'Premium') untuk setiap dompet yang WalletPrice-nya lebih dari 400000. Lalu, gabungkan dengan Wallet dan Status (didapat dari teks 'Best Seller') untuk setiap dompet yang total Quantity terjualnya lebih dari 5."],
      sql: `SELECT CONCAT(WalletID, ' - ', WalletColor) AS Wallet, 'Premium' AS Status
FROM MsWallet
WHERE WalletPrice > 400000
UNION
SELECT CONCAT(WalletID, ' - ', WalletColor), 'Best Seller'
FROM MsWallet
WHERE WalletID IN (SELECT WalletID FROM TransactionDetail GROUP BY WalletID HAVING SUM(Quantity) > 5);`,
      hints: [["CONCAT(WalletID, ' - ', WalletColor)", "CONCAT(WalletID, ' - ', WalletColor)"],
        ['Best sellers: WalletID IN (SELECT WalletID FROM TransactionDetail GROUP BY WalletID HAVING SUM(Quantity) > 5)', 'Best seller: WalletID IN (SELECT WalletID FROM TransactionDetail GROUP BY WalletID HAVING SUM(Quantity) > 5)']],
      explain: ["WA008 appears twice because its Status differs ('Premium' and 'Best Seller'); UNION only removes rows that are completely equal.",
        "WA008 muncul dua kali karena Status-nya berbeda ('Premium' dan 'Best Seller'); UNION hanya membuang baris yang sama persis."]
    },
    {
      topic: 'union', tables: ['MsStaff', 'MsCustomer'], keys: ['YEAR', 'UNION'],
      task: ["Display Year (obtained from the year of StaffDOB) for every staff. Then, combine it with Year (obtained from the year of CustomerDOB) for every customer whose CustomerGender is 'Female'.",
        "Tampilkan Year (didapat dari tahun StaffDOB) untuk setiap staff. Lalu, gabungkan dengan Year (didapat dari tahun CustomerDOB) untuk setiap customer yang CustomerGender-nya 'Female'."],
      sql: `SELECT YEAR(StaffDOB) AS Year
FROM MsStaff
UNION
SELECT YEAR(CustomerDOB)
FROM MsCustomer
WHERE CustomerGender = 'Female';`,
      hints: [['YEAR(date) returns the year as a number.', 'YEAR(tanggal) menghasilkan tahun berupa angka.'], ['SELECT YEAR(StaffDOB) AS Year FROM MsStaff UNION ...', 'SELECT YEAR(StaffDOB) AS Year FROM MsStaff UNION ...']],
      explain: ['UNION removes repeated years, so a year shared by a staff and a customer (1993, 1996) appears once.', 'UNION membuang tahun yang berulang, jadi tahun yang sama untuk staff dan customer (1993, 1996) muncul sekali.']
    },
    {
      topic: 'order', tables: ['TransactionDetail', 'MsWallet'], keys: ['SELECT', 'LOWER', 'ORDER BY', 'IN'], ordered: true,
      task: ["Display TransactionID (obtained from TransactionID in lowercase format), WalletColor, and WalletPrice for every transaction whose TransactionID is 'TR003', 'TR006', or 'TR009'. Then, sort it based on the quantity bought in ascending format.",
        "Tampilkan TransactionID (didapat dari TransactionID dalam format huruf kecil), WalletColor, dan WalletPrice untuk setiap transaksi yang TransactionID-nya 'TR003', 'TR006', atau 'TR009'. Lalu, urutkan berdasarkan jumlah yang dibeli secara menaik."],
      sql: `SELECT LOWER(td.TransactionID) AS TransactionID, WalletColor, WalletPrice
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE td.TransactionID IN ('TR003', 'TR006', 'TR009')
ORDER BY Quantity ASC;`,
      hints: [['Quantity is in TransactionDetail and the color/price are in MsWallet, so JOIN them.', 'Quantity ada di TransactionDetail, warna/harga ada di MsWallet, jadi JOIN keduanya.'],
        ['ORDER BY may use a column you do not display: ORDER BY Quantity ASC', 'ORDER BY boleh memakai kolom yang tidak ditampilkan: ORDER BY Quantity ASC']],
      explain: ['LOWER() turns text into lowercase. Sorting by Quantity works even though Quantity is not in the SELECT list.',
        'LOWER() mengubah teks menjadi huruf kecil. Mengurutkan dengan Quantity tetap bisa walau Quantity tidak ditampilkan.']
    },
    {
      topic: 'order', tables: ['MsStaff', 'TransactionHeader'], keys: ['COUNT', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT'], ordered: true,
      task: ['Display StaffName and Transactions Handled (obtained from the number of transactions) for the top 3 staff. Then, sort it based on Transactions Handled from the most, then by StaffName alphabetically.',
        'Tampilkan StaffName dan Transactions Handled (didapat dari jumlah transaksi) untuk 3 staff teratas. Lalu, urutkan berdasarkan Transactions Handled dari yang terbanyak, lalu StaffName sesuai abjad.'],
      sql: `SELECT StaffName, COUNT(TransactionID) AS \`Transactions Handled\`
FROM MsStaff ms
JOIN TransactionHeader th ON ms.StaffID = th.StaffID
GROUP BY ms.StaffID, StaffName
ORDER BY \`Transactions Handled\` DESC, StaffName ASC
LIMIT 3;`,
      hints: [['Count per staff with GROUP BY, sort, then LIMIT 3.', 'Hitung per staff dengan GROUP BY, urutkan, lalu LIMIT 3.'], ['ORDER BY `Transactions Handled` DESC, StaffName ASC LIMIT 3', 'ORDER BY `Transactions Handled` DESC, StaffName ASC LIMIT 3']],
      explain: ['Budi and Citra both handled 2 transactions; sorting by name makes the result the same every time.', 'Budi dan Citra sama-sama menangani 2 transaksi; urutan nama membuat hasilnya selalu sama.']
    },
    {
      topic: 'alter', tables: ['MsCustomer'], keys: ['ALTER TABLE', 'LIKE'],
      task: ["Add CustomerEmail as a new column on the MsCustomer table with VARCHAR(50) data type and add a constraint named 'checkCustomerEmail' on the MsCustomer table to validate that CustomerEmail must end with '.com'.",
        "Tambahkan CustomerEmail sebagai kolom baru pada tabel MsCustomer dengan tipe data VARCHAR(50) dan tambahkan constraint bernama 'checkCustomerEmail' pada tabel MsCustomer untuk memvalidasi bahwa CustomerEmail harus diakhiri '.com'."],
      sql: `ALTER TABLE MsCustomer ADD CustomerEmail VARCHAR(50);
ALTER TABLE MsCustomer ADD CONSTRAINT checkCustomerEmail CHECK (CustomerEmail LIKE '%.com');`,
      hints: [['Two ALTER TABLE statements: first ADD the column, then ADD CONSTRAINT ... CHECK.', 'Dua perintah ALTER TABLE: ADD kolom dulu, lalu ADD CONSTRAINT ... CHECK.'],
        ["\"Ends with '.com'\" is LIKE '%.com'.", "\"Diakhiri '.com'\" adalah LIKE '%.com'."]],
      explain: ["Writing both in one statement (ADD ..., ADD CONSTRAINT ...) is not run together by the lab's older MariaDB, so split them.",
        'Menulis keduanya dalam satu perintah (ADD ..., ADD CONSTRAINT ...) tidak dijalankan bersamaan oleh MariaDB versi lama di lab, jadi pisahkan.']
    },
    {
      topic: 'alter', tables: ['MsStaff'], keys: ['ALTER TABLE', 'CHANGE'],
      task: ['Rename the StaffPhone column on the MsStaff table to StaffPhoneNumber with VARCHAR(15) data type.', 'Ganti nama kolom StaffPhone pada tabel MsStaff menjadi StaffPhoneNumber dengan tipe data VARCHAR(15).'],
      sql: 'ALTER TABLE MsStaff CHANGE StaffPhone StaffPhoneNumber VARCHAR(15);',
      hints: [['CHANGE old_name new_name data_type renames a column.', 'CHANGE nama_lama nama_baru tipe_data mengganti nama kolom.'], ['ALTER TABLE MsStaff CHANGE StaffPhone StaffPhoneNumber VARCHAR(15);', 'ALTER TABLE MsStaff CHANGE StaffPhone StaffPhoneNumber VARCHAR(15);']],
      explain: ['The older MariaDB in the lab has no RENAME COLUMN, so use CHANGE, which also needs the data type.', 'MariaDB versi lama di lab tidak punya RENAME COLUMN, jadi gunakan CHANGE yang juga butuh tipe data.']
    },
    {
      topic: 'view', tables: ['MsWallet'], keys: ['CREATE VIEW', 'COUNT', 'GROUP BY', 'HAVING'],
      task: ["Create a view named 'ViewPopularColor' to display WalletColor and Total Wallet (obtained from the number of wallets) for every wallet color that has more than 1 wallet.",
        "Buat view bernama 'ViewPopularColor' untuk menampilkan WalletColor dan Total Wallet (didapat dari jumlah dompet) untuk setiap warna dompet yang memiliki lebih dari 1 dompet."],
      sql: `CREATE VIEW ViewPopularColor AS
SELECT WalletColor, COUNT(WalletID) AS \`Total Wallet\`
FROM MsWallet
GROUP BY WalletColor
HAVING COUNT(WalletID) > 1;`,
      hints: [['GROUP BY WalletColor, COUNT the wallets.', 'GROUP BY WalletColor, COUNT dompetnya.'], ['... HAVING COUNT(WalletID) > 1', '... HAVING COUNT(WalletID) > 1']],
      explain: ['Only Black (3 wallets) and Brown (2 wallets) have more than one wallet.', 'Hanya Black (3 dompet) dan Brown (2 dompet) yang punya lebih dari satu dompet.']
    },
    {
      topic: 'view', tables: ['MsCustomer'], keys: ['CREATE VIEW', 'CONCAT', 'IFNULL'],
      task: ["Create a view named 'ViewCustomerContact' to display Customer (obtained from CustomerName followed by CustomerID in brackets, e.g. 'Ayu Kartika (CU001)') and Phone (obtained from CustomerPhone, or the text 'No Phone' when it is empty) for every customer.",
        "Buat view bernama 'ViewCustomerContact' untuk menampilkan Customer (didapat dari CustomerName diikuti CustomerID dalam kurung, contoh 'Ayu Kartika (CU001)') dan Phone (didapat dari CustomerPhone, atau teks 'No Phone' jika kosong) untuk setiap customer."],
      sql: `CREATE VIEW ViewCustomerContact AS
SELECT CONCAT(CustomerName, ' (', CustomerID, ')') AS Customer, IFNULL(CustomerPhone, 'No Phone') AS Phone
FROM MsCustomer;`,
      hints: [["CONCAT(CustomerName, ' (', CustomerID, ')')", "CONCAT(CustomerName, ' (', CustomerID, ')')"], ["IFNULL(x, 'No Phone') returns 'No Phone' when x is NULL.", "IFNULL(x, 'No Phone') mengembalikan 'No Phone' jika x NULL."]],
      explain: ["COALESCE(CustomerPhone, 'No Phone') also works. Without IFNULL, CONCAT with a NULL value would return NULL.",
        "COALESCE(CustomerPhone, 'No Phone') juga benar. Tanpa IFNULL, CONCAT dengan nilai NULL akan menghasilkan NULL."]
    },
    {
      topic: 'view', tables: ['TransactionDetail', 'MsWallet'], keys: ['CREATE VIEW', 'SUM', 'JOIN', 'GROUP BY'],
      task: ["Create a view named 'ViewTransactionTotal' to display TransactionID and Total Price (obtained from the sum of Quantity multiplied by WalletPrice) for every transaction.",
        "Buat view bernama 'ViewTransactionTotal' untuk menampilkan TransactionID dan Total Price (didapat dari jumlah Quantity dikali WalletPrice) untuk setiap transaksi."],
      sql: `CREATE VIEW ViewTransactionTotal AS
SELECT TransactionID, SUM(Quantity * WalletPrice) AS \`Total Price\`
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
GROUP BY TransactionID;`,
      hints: [['TransactionDetail has Quantity, MsWallet has WalletPrice.', 'TransactionDetail punya Quantity, MsWallet punya WalletPrice.'], ['SUM(Quantity * WalletPrice) ... GROUP BY TransactionID', 'SUM(Quantity * WalletPrice) ... GROUP BY TransactionID']],
      explain: ['Each detail row is multiplied first, then SUM adds the rows of the same transaction.', 'Setiap baris detail dikalikan dulu, lalu SUM menjumlahkan baris dari transaksi yang sama.']
    },
    {
      topic: 'view', tables: ['MsCustomer', 'TransactionHeader'], keys: ['CREATE VIEW', 'IN', 'GROUP BY', 'HAVING'],
      task: ["Create a view named 'ViewLoyalCustomer' to display CustomerID and CustomerName for every customer who has made at least 2 transactions.",
        "Buat view bernama 'ViewLoyalCustomer' untuk menampilkan CustomerID dan CustomerName untuk setiap customer yang sudah melakukan minimal 2 transaksi."],
      sql: `CREATE VIEW ViewLoyalCustomer AS
SELECT CustomerID, CustomerName
FROM MsCustomer
WHERE CustomerID IN (SELECT CustomerID FROM TransactionHeader GROUP BY CustomerID HAVING COUNT(TransactionID) >= 2);`,
      hints: [['Find the CustomerIDs with 2 or more transactions in a subquery.', 'Cari CustomerID dengan 2 transaksi atau lebih di subquery.'],
        ['WHERE CustomerID IN (SELECT CustomerID FROM TransactionHeader GROUP BY CustomerID HAVING COUNT(TransactionID) >= 2)', 'WHERE CustomerID IN (SELECT CustomerID FROM TransactionHeader GROUP BY CustomerID HAVING COUNT(TransactionID) >= 2)']],
      explain: ['IN + a grouped subquery gives one row per customer. A JOIN with GROUP BY and HAVING also works.', 'IN + subquery yang dikelompokkan memberi satu baris per customer. JOIN dengan GROUP BY dan HAVING juga bisa.']
    },
    {
      topic: 'update', tables: ['MsWallet', 'TransactionDetail', 'TransactionHeader', 'MsStaff'], keys: ['UPDATE', 'JOIN'],
      task: ["Update wallet data from MsWallet by decreasing its price by 15% for every wallet that has been sold by the staff named 'Citra Lestari'.",
        "Ubah data dompet di MsWallet dengan menurunkan harganya sebesar 15% untuk setiap dompet yang pernah dijual oleh staff bernama 'Citra Lestari'."],
      sql: `UPDATE MsWallet mw
JOIN TransactionDetail td ON mw.WalletID = td.WalletID
JOIN TransactionHeader th ON td.TransactionID = th.TransactionID
JOIN MsStaff ms ON th.StaffID = ms.StaffID
SET WalletPrice = WalletPrice * 0.85
WHERE StaffName = 'Citra Lestari';`,
      hints: [['MariaDB can JOIN inside an UPDATE: UPDATE a JOIN b ON ... SET ... WHERE ...', 'MariaDB bisa JOIN di dalam UPDATE: UPDATE a JOIN b ON ... SET ... WHERE ...'], ['-15% is multiplying by 0.85.', '-15% sama dengan dikali 0.85.']],
      explain: ['The JOINs come before SET. A WHERE WalletID IN (subquery with the same JOINs) works too.', 'JOIN ditulis sebelum SET. WHERE WalletID IN (subquery dengan JOIN yang sama) juga benar.']
    },
    {
      topic: 'update', tables: ['MsCustomer', 'TransactionHeader'], keys: ['UPDATE', 'CONCAT', 'IN', 'HAVING'],
      task: ["Update customer data from MsCustomer by adding the text ' (VIP)' at the end of CustomerName for every customer who has made more than 2 transactions.",
        "Ubah data customer di MsCustomer dengan menambahkan teks ' (VIP)' di akhir CustomerName untuk setiap customer yang sudah melakukan lebih dari 2 transaksi."],
      sql: `UPDATE MsCustomer
SET CustomerName = CONCAT(CustomerName, ' (VIP)')
WHERE CustomerID IN (SELECT CustomerID FROM TransactionHeader GROUP BY CustomerID HAVING COUNT(TransactionID) > 2);`,
      hints: [["CONCAT(CustomerName, ' (VIP)')", "CONCAT(CustomerName, ' (VIP)')"], ['Find the customers with a subquery using GROUP BY and HAVING.', 'Cari customer-nya dengan subquery yang memakai GROUP BY dan HAVING.']],
      explain: ["CustomerName + ' (VIP)' does not work in MariaDB: + converts both sides to numbers.", "CustomerName + ' (VIP)' tidak berfungsi di MariaDB: + mengubah kedua sisi menjadi angka."]
    },
    {
      topic: 'delete', tables: ['TransactionDetail', 'MsWallet'], keys: ['DELETE', 'IN'],
      task: ["Delete transaction detail data from TransactionDetail for every wallet whose WalletColor is 'Black'.", "Hapus data detail transaksi dari TransactionDetail untuk setiap dompet yang WalletColor-nya 'Black'."],
      sql: `DELETE FROM TransactionDetail
WHERE WalletID IN (SELECT WalletID FROM MsWallet WHERE WalletColor = 'Black');`,
      hints: [['WalletColor is in MsWallet; find the WalletIDs with a subquery.', 'WalletColor ada di MsWallet; cari WalletID-nya dengan subquery.'], ["WHERE WalletID IN (SELECT WalletID FROM MsWallet WHERE WalletColor = 'Black')", "WHERE WalletID IN (SELECT WalletID FROM MsWallet WHERE WalletColor = 'Black')"]],
      explain: ['Only TransactionDetail rows are deleted; MsWallet is only read by the subquery.', 'Hanya baris TransactionDetail yang terhapus; MsWallet hanya dibaca oleh subquery.']
    },
    {
      topic: 'delete', tables: ['MsCustomer', 'TransactionHeader'], keys: ['DELETE', 'NOT IN'],
      task: ['Delete customer data from MsCustomer for every customer who has never made a transaction.', 'Hapus data customer dari MsCustomer untuk setiap customer yang belum pernah melakukan transaksi.'],
      sql: `DELETE FROM MsCustomer
WHERE CustomerID NOT IN (SELECT CustomerID FROM TransactionHeader);`,
      hints: [['Customers with transactions appear in TransactionHeader.', 'Customer yang punya transaksi ada di TransactionHeader.'], ['WHERE CustomerID NOT IN (SELECT CustomerID FROM TransactionHeader)', 'WHERE CustomerID NOT IN (SELECT CustomerID FROM TransactionHeader)']],
      explain: ['Tip: run the SELECT version first to see which rows will be deleted.', 'Tips: jalankan versi SELECT dulu untuk melihat baris yang akan terhapus.']
    }
  ]
});
