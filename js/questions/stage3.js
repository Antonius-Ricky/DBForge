// Stage 3 · Iron: string and date functions, joins, IN subqueries, CHANGE, JOIN update.
// Includes lab practice questions (CONCAT/YEAR, REPLACE/UNION/LIKE, email CHECK, LOWER/IN/ORDER BY).
DBF.stages.push({
  key: 'iron',
  name: ['Iron Forge', 'Tempa Besi'],
  blurb: ['Heat it up: joins, string and date functions.', 'Panaskan: JOIN, fungsi teks dan tanggal.'],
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
      topic: 'select', tables: ['TransactionHeader', 'MsCustomer'], keys: ['JOIN', 'UPPER', 'DATE_FORMAT', 'LIKE'],
      task: ['Display TransactionID, Customer Name (obtained from CustomerName in uppercase format), and Transaction Date (obtained from TransactionDate in \'dd Mon yyyy\' format, e.g. \'10 Jan 2025\') for every transaction made by a customer whose CustomerAddress contains \'Street\'.',
        'Tampilkan TransactionID, Customer Name (didapat dari CustomerName dalam huruf besar), dan Transaction Date (didapat dari TransactionDate dengan format \'dd Mon yyyy\', contoh \'10 Jan 2025\') untuk setiap transaksi yang dibuat customer dengan CustomerAddress mengandung \'Street\'.'],
      sql: `SELECT TransactionID, UPPER(CustomerName) AS \`Customer Name\`, DATE_FORMAT(TransactionDate, '%d %b %Y') AS \`Transaction Date\`
FROM TransactionHeader th
JOIN MsCustomer mc ON th.CustomerID = mc.CustomerID
WHERE CustomerAddress LIKE '%Street%';`,
      hints: [['In DATE_FORMAT, %d is the day, %b the short month name and %Y the year.',
        'Di DATE_FORMAT, %d adalah hari, %b nama bulan singkat, dan %Y tahun.'],
        ['UPPER(CustomerName) AS `Customer Name` ... WHERE CustomerAddress LIKE \'%Street%\'',
        'UPPER(CustomerName) AS `Customer Name` ... WHERE CustomerAddress LIKE \'%Street%\'']],
      explain: ['%b gives \'Jan\', %M gives \'January\', %m gives \'01\'. The filter uses a column that is not displayed, which is fine.',
        '%b menghasilkan \'Jan\', %M menghasilkan \'January\', %m menghasilkan \'01\'. Filter boleh memakai kolom yang tidak ditampilkan.']
    },
    {
      topic: 'select', tables: ['TransactionDetail', 'MsWallet'], keys: ['JOIN', 'CEILING', 'CONCAT'],
      task: ['Display TransactionID, WalletColor, Quantity, and Price Level (obtained from WalletPrice divided by 100000, rounded up, and followed by the text \' Star\') for every transaction detail whose Quantity is at least 3.',
        'Tampilkan TransactionID, WalletColor, Quantity, dan Price Level (didapat dari WalletPrice dibagi 100000, dibulatkan ke atas, lalu diikuti teks \' Star\') untuk setiap detail transaksi yang Quantity-nya minimal 3.'],
      sql: `SELECT TransactionID, WalletColor, Quantity, CONCAT(CEILING(WalletPrice / 100000), ' Star') AS \`Price Level\`
FROM TransactionDetail td
JOIN MsWallet mw ON td.WalletID = mw.WalletID
WHERE Quantity >= 3;`,
      hints: [['CEILING(x) rounds a number up.',
        'CEILING(x) membulatkan angka ke atas.'],
        ['CONCAT(CEILING(WalletPrice / 100000), \' Star\')',
        'CONCAT(CEILING(WalletPrice / 100000), \' Star\')']],
      explain: ['CEILING(1.2) is 2, while FLOOR(1.2) is 1 and ROUND(1.2) is 1.',
        'CEILING(1.2) hasilnya 2, sedangkan FLOOR(1.2) hasilnya 1 dan ROUND(1.2) hasilnya 1.']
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
      topic: 'union', tables: ['MsCustomer', 'MsStaff', 'TransactionHeader'], keys: ['LEFT', 'LOCATE', 'DATE_FORMAT', 'JOIN', 'UNION'],
      task: ['Display Name (obtained from the first name of CustomerName) and Transaction Date (obtained from TransactionDate in \'dd/mm/yyyy\' format) for every customer who made a transaction in January. Then, combine it with Name (obtained from the first name of StaffName) and Transaction Date for every staff who handled a transaction in June.',
        'Tampilkan Name (didapat dari nama depan CustomerName) dan Transaction Date (didapat dari TransactionDate dengan format \'dd/mm/yyyy\') untuk setiap customer yang bertransaksi di bulan Januari. Lalu, gabungkan dengan Name (didapat dari nama depan StaffName) dan Transaction Date untuk setiap staff yang menangani transaksi di bulan Juni.'],
      sql: `SELECT LEFT(CustomerName, LOCATE(' ', CustomerName) - 1) AS Name, DATE_FORMAT(TransactionDate, '%d/%m/%Y') AS \`Transaction Date\`
FROM MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
WHERE MONTH(TransactionDate) = 1
UNION
SELECT LEFT(StaffName, LOCATE(' ', StaffName) - 1), DATE_FORMAT(TransactionDate, '%d/%m/%Y')
FROM MsStaff ms
JOIN TransactionHeader th ON ms.StaffID = th.StaffID
WHERE MONTH(TransactionDate) = 6;`,
      hints: [['LOCATE(\' \', name) gives the position of the first space.',
        'LOCATE(\' \', nama) memberi posisi spasi pertama.'],
        ['First name: LEFT(CustomerName, LOCATE(\' \', CustomerName) - 1)',
        'Nama depan: LEFT(CustomerName, LOCATE(\' \', CustomerName) - 1)']],
      explain: ['The - 1 drops the space itself. SUBSTRING_INDEX(CustomerName, \' \', 1) also works.',
        '- 1 membuang spasinya. SUBSTRING_INDEX(CustomerName, \' \', 1) juga bisa.']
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
      topic: 'view', tables: ['MsCustomer'], keys: ['CREATE VIEW', 'UPPER', 'LEFT', 'LOCATE', 'LIKE'],
      task: ['Create a view named \'ViewCustomerStreet\' to display CustomerName (obtained from CustomerName in uppercase format) and Street Name (obtained from CustomerAddress before the text \' No.\') for every customer whose CustomerAddress contains \'Street\'.',
        'Buat view bernama \'ViewCustomerStreet\' untuk menampilkan CustomerName (didapat dari CustomerName dalam huruf besar) dan Street Name (didapat dari CustomerAddress sebelum teks \' No.\') untuk setiap customer yang CustomerAddress-nya mengandung \'Street\'.'],
      sql: `CREATE VIEW ViewCustomerStreet AS
SELECT UPPER(CustomerName) AS CustomerName, LEFT(CustomerAddress, LOCATE(' No.', CustomerAddress) - 1) AS \`Street Name\`
FROM MsCustomer
WHERE CustomerAddress LIKE '%Street%';`,
      hints: [['LOCATE(\' No.\', CustomerAddress) finds where \' No.\' starts.',
        'LOCATE(\' No.\', CustomerAddress) mencari posisi awal \' No.\'.'],
        ['LEFT(CustomerAddress, LOCATE(\' No.\', CustomerAddress) - 1)',
        'LEFT(CustomerAddress, LOCATE(\' No.\', CustomerAddress) - 1)']],
      explain: ['LOCATE returns the position of the first match, or 0 when the text is not found.',
        'LOCATE mengembalikan posisi kecocokan pertama, atau 0 jika teks tidak ditemukan.']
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
      topic: 'view', tables: ['TransactionHeader', 'MsStaff'], keys: ['CREATE VIEW', 'JOIN', 'DATE_FORMAT', 'LIKE'],
      task: ['Create a view named \'ViewMaleStaffTransaction\' to display TransactionID, StaffName, and Day (obtained from the day name of TransactionDate) for every transaction handled by a male staff whose StaffName contains \'a\'.',
        'Buat view bernama \'ViewMaleStaffTransaction\' untuk menampilkan TransactionID, StaffName, dan Day (didapat dari nama hari TransactionDate) untuk setiap transaksi yang ditangani staff laki-laki yang StaffName-nya mengandung \'a\'.'],
      sql: `CREATE VIEW ViewMaleStaffTransaction AS
SELECT TransactionID, StaffName, DATE_FORMAT(TransactionDate, '%W') AS Day
FROM TransactionHeader th
JOIN MsStaff ms ON th.StaffID = ms.StaffID
WHERE StaffGender = 'Male' AND StaffName LIKE '%a%';`,
      hints: [['DATE_FORMAT(date, \'%W\') gives the day name.',
        'DATE_FORMAT(tanggal, \'%W\') menghasilkan nama hari.'],
        ['WHERE StaffGender = \'Male\' AND StaffName LIKE \'%a%\'',
        'WHERE StaffGender = \'Male\' AND StaffName LIKE \'%a%\'']],
      explain: ['DAYNAME(TransactionDate) gives the same result.',
        'DAYNAME(TransactionDate) memberi hasil yang sama.']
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
      topic: 'update', tables: ['MsCustomer', 'TransactionHeader', 'MsStaff'], keys: ['UPDATE', 'UPPER', 'JOIN'],
      task: ['Update customer data from MsCustomer by changing CustomerName into uppercase format for every customer whose transaction was handled by the staff named \'Andi Pratama\'.',
        'Ubah data customer di MsCustomer dengan mengganti CustomerName menjadi huruf besar untuk setiap customer yang transaksinya ditangani staff bernama \'Andi Pratama\'.'],
      sql: `UPDATE MsCustomer mc
JOIN TransactionHeader th ON mc.CustomerID = th.CustomerID
JOIN MsStaff ms ON th.StaffID = ms.StaffID
SET CustomerName = UPPER(CustomerName)
WHERE StaffName = 'Andi Pratama';`,
      hints: [['Join MsCustomer → TransactionHeader → MsStaff inside the UPDATE.',
        'JOIN MsCustomer → TransactionHeader → MsStaff di dalam UPDATE.'],
        ['SET CustomerName = UPPER(CustomerName) WHERE StaffName = \'Andi Pratama\'',
        'SET CustomerName = UPPER(CustomerName) WHERE StaffName = \'Andi Pratama\'']],
      explain: ['The JOINs come before SET. A customer matched twice is still changed only once.',
        'JOIN ditulis sebelum SET. Customer yang cocok dua kali tetap diubah sekali.']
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
