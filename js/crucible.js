// The Crucible: in-depth topics with visual explanations, exercises, and a full practice test.
// Text is [English, Bahasa Indonesia]. SQL stays in English. In text, **bold** and `code` are formatted.
(function (g) {
  const DBF = (g.DBF = g.DBF || {});
  const kp = (en, id, ...match) => ({ text: [en, id], match });

  /* ======================= exercises ======================= */
  const ex = {};
  const add = (o) => { ex[o.id] = o; };

  /* ---------- queries (10 points each in the practice test) ---------- */
  add({
    id: 'q_join_houston', kind: 'query', data: 'company', keys: ['JOIN', 'CONCAT', 'ORDER BY'], ordered: true,
    task: ["Create a report of every employee who works on a project located in 'Houston', using the output format below. Sort it by Project, then by Employee.",
      "Buat laporan setiap karyawan yang bekerja pada proyek yang berlokasi di 'Houston', dengan format output di bawah. Urutkan berdasarkan Project, lalu Employee."],
    note: ['Employee is Fname and Lname separated by a space.', 'Employee adalah gabungan Fname dan Lname dipisah spasi.'],
    sql: `SELECT p.Pname AS Project, CONCAT(e.Fname, ' ', e.Lname) AS Employee, w.Hours
FROM Works_On w
JOIN Project p ON w.Pno = p.Pnumber
JOIN Employee e ON w.Essn = e.Ssn
WHERE p.Plocation = 'Houston'
ORDER BY Project, Employee;`,
    hints: [['Three tables: Works_On links Employee and Project.', 'Tiga tabel: Works_On menghubungkan Employee dan Project.'], ["Works_On.Pno = Project.Pnumber and Works_On.Essn = Employee.Ssn", "Works_On.Pno = Project.Pnumber dan Works_On.Essn = Employee.Ssn"]],
    explain: ['Works_On is the bridge table of a many-to-many relationship, so you join through it. The NULL hours of James Borg stay in the result because only the location is filtered.',
      'Works_On adalah tabel penghubung relasi many-to-many, jadi JOIN melewatinya. Hours NULL milik James Borg tetap muncul karena yang disaring hanya lokasinya.']
  });
  add({
    id: 'q_join_super', kind: 'query', data: 'company', keys: ['LEFT JOIN', 'CONCAT'],
    task: ['Create a report showing every employee together with the name of their supervisor. Employees without a supervisor must still appear.',
      'Buat laporan yang menampilkan setiap karyawan beserta nama supervisornya. Karyawan tanpa supervisor tetap harus muncul.'],
    note: ['Employee and Supervisor are Fname and Lname separated by a space. Super_ssn refers to the Ssn of another employee.', 'Employee dan Supervisor adalah gabungan Fname dan Lname dipisah spasi. Super_ssn merujuk ke Ssn karyawan lain.'],
    sql: `SELECT CONCAT(e.Fname, ' ', e.Lname) AS Employee, CONCAT(s.Fname, ' ', s.Lname) AS Supervisor
FROM Employee e
LEFT JOIN Employee s ON e.Super_ssn = s.Ssn;`,
    hints: [['Join Employee to itself with two aliases: e (employee) and s (supervisor).', 'JOIN Employee dengan dirinya sendiri memakai dua alias: e (karyawan) dan s (supervisor).'], ['LEFT JOIN keeps James Borg, who has no supervisor.', 'LEFT JOIN menyimpan James Borg yang tidak punya supervisor.']],
    explain: ['A self join reads the same table twice in two roles. With an inner JOIN the top manager would disappear.', 'Self join membaca tabel yang sama dua kali dengan dua peran. Dengan JOIN biasa, manajer teratas akan hilang.']
  });
  add({
    id: 'q_join_cust', kind: 'query', data: 'store', keys: ['LEFT JOIN', 'CONCAT', 'ORDER BY'], ordered: true,
    task: ['Create a report of every customer and the products they ordered, including customers who have never ordered. Sort it by Customer, then by ProductName.',
      'Buat laporan setiap pelanggan dan produk yang pernah dipesannya, termasuk pelanggan yang belum pernah memesan. Urutkan berdasarkan Customer, lalu ProductName.'],
    note: ['Customer is FirstName and LastName separated by a space.', 'Customer adalah gabungan FirstName dan LastName dipisah spasi.'],
    sql: `SELECT CONCAT(c.FirstName, ' ', c.LastName) AS Customer, p.ProductName
FROM Customers c
LEFT JOIN Orders o ON c.CustomerID = o.CustomerID
LEFT JOIN Products p ON o.ProductID = p.ProductID
ORDER BY Customer, p.ProductName;`,
    hints: [['Start from Customers so every customer is kept.', 'Mulai dari Customers agar semua pelanggan tetap ada.'], ['Both joins must be LEFT JOIN; an inner join on the second table would remove the customer without orders again.', 'Kedua JOIN harus LEFT JOIN; JOIN biasa pada tabel kedua akan membuang lagi pelanggan tanpa pesanan.']],
    explain: ['Once a chain starts with LEFT JOIN, the following joins usually need to be LEFT JOIN too, or the NULL rows are dropped again.', 'Jika rantai JOIN dimulai dengan LEFT JOIN, JOIN berikutnya biasanya juga harus LEFT JOIN, atau baris NULL terbuang lagi.']
  });
  add({
    id: 'q_join_manager', kind: 'query', data: 'company', keys: ['JOIN', 'CONCAT', 'ORDER BY'], ordered: true,
    task: ['Create a report of employees who earn less than the manager of their department, using the output format below. Sort it by Department, then by Employee.',
      'Buat laporan karyawan yang gajinya lebih kecil dari manajer departemennya, dengan format output di bawah. Urutkan berdasarkan Department, lalu Employee.'],
    note: ['Employee and Manager are Fname and Lname separated by a space. The manager of a department is found through Department.Mgr_ssn.', 'Employee dan Manager adalah gabungan Fname dan Lname dipisah spasi. Manajer departemen didapat melalui Department.Mgr_ssn.'],
    sql: `SELECT CONCAT(e.Fname, ' ', e.Lname) AS Employee, d.Dname AS Department, CONCAT(m.Fname, ' ', m.Lname) AS Manager
FROM Employee e
JOIN Department d ON e.Dno = d.Dnumber
JOIN Employee m ON d.Mgr_ssn = m.Ssn
WHERE e.Salary < m.Salary
ORDER BY Department, Employee;`,
    hints: [['Employee appears twice: once as the worker (e) and once as the manager (m).', 'Employee muncul dua kali: sebagai pekerja (e) dan sebagai manajer (m).'], ['Employee e → Department d (Dno) → Employee m (Mgr_ssn)', 'Employee e → Department d (Dno) → Employee m (Mgr_ssn)']],
    explain: ['The same table can be joined as many times as you need, as long as each copy has its own alias.', 'Tabel yang sama boleh di-JOIN berkali-kali, asalkan setiap salinan punya alias sendiri.']
  });
  add({
    id: 'q_join_dependents', kind: 'query', data: 'company', keys: ['LEFT JOIN', 'COUNT', 'GROUP BY'], ordered: true,
    task: ["Create a report of the number of dependents of every employee in department 5, including employees with no dependents. Sort it by Dependents from the most, then by Employee.",
      "Buat laporan jumlah tanggungan setiap karyawan di departemen 5, termasuk karyawan tanpa tanggungan. Urutkan berdasarkan Dependents dari yang terbanyak, lalu Employee."],
    note: ['Employee is Fname and Lname separated by a space.', 'Employee adalah gabungan Fname dan Lname dipisah spasi.'],
    sql: `SELECT CONCAT(e.Fname, ' ', e.Lname) AS Employee, COUNT(d.Essn) AS Dependents
FROM Employee e
LEFT JOIN Dependent d ON e.Ssn = d.Essn
WHERE e.Dno = 5
GROUP BY e.Ssn, e.Fname, e.Lname
ORDER BY Dependents DESC, Employee;`,
    hints: [['LEFT JOIN keeps employees without dependents.', 'LEFT JOIN menyimpan karyawan tanpa tanggungan.'], ['Count a column of Dependent, not *: COUNT(d.Essn) gives 0 for them.', 'Hitung kolom milik Dependent, bukan *: COUNT(d.Essn) menghasilkan 0 untuk mereka.']],
    explain: ['COUNT(*) would count the NULL row of an employee without dependents as 1.', 'COUNT(*) akan menghitung baris NULL karyawan tanpa tanggungan sebagai 1.']
  });
  add({
    id: 'q_agg_dept', kind: 'query', data: 'company', keys: ['COUNT', 'AVG', 'GROUP BY', 'HAVING'], ordered: true,
    task: ['Create a report of the number of employees and the average salary per department, only for departments whose average salary is above 32000. Sort it by AverageSalary from the highest.',
      'Buat laporan jumlah karyawan dan rata-rata gaji per departemen, hanya untuk departemen yang rata-rata gajinya di atas 32000. Urutkan berdasarkan AverageSalary dari yang tertinggi.'],
    sql: `SELECT d.Dname AS Department, COUNT(e.Ssn) AS Employees, AVG(e.Salary) AS AverageSalary
FROM Employee e
JOIN Department d ON e.Dno = d.Dnumber
GROUP BY d.Dname
HAVING AVG(e.Salary) > 32000
ORDER BY AverageSalary DESC;`,
    hints: [['GROUP BY the department name.', 'GROUP BY nama departemen.'], ['A condition on AVG goes in HAVING, not WHERE.', 'Kondisi pada AVG ditulis di HAVING, bukan WHERE.']],
    explain: ['Administration (average 31000) is removed by HAVING after the groups are calculated.', 'Administration (rata-rata 31000) dibuang oleh HAVING setelah grup dihitung.']
  });
  add({
    id: 'q_agg_product', kind: 'query', data: 'store', keys: ['COUNT', 'SUM', 'GROUP BY', 'HAVING'], ordered: true,
    task: ['Create a report of the revenue per product, only for products that were ordered at least twice. Sort it by Revenue from the highest.',
      'Buat laporan pendapatan per produk, hanya untuk produk yang dipesan minimal dua kali. Urutkan berdasarkan Revenue dari yang tertinggi.'],
    note: ['Orders is the number of orders; Revenue is the sum of TotalAmount.', 'Orders adalah jumlah pesanan; Revenue adalah jumlah TotalAmount.'],
    sql: `SELECT p.ProductName, COUNT(o.OrderID) AS Orders, SUM(o.TotalAmount) AS Revenue
FROM Products p
JOIN Orders o ON p.ProductID = o.ProductID
GROUP BY p.ProductID, p.ProductName
HAVING COUNT(o.OrderID) >= 2
ORDER BY Revenue DESC;`,
    hints: [['Join Products with Orders and group per product.', 'JOIN Products dengan Orders dan kelompokkan per produk.'], ['HAVING COUNT(o.OrderID) >= 2', 'HAVING COUNT(o.OrderID) >= 2']],
    explain: ['COUNT counts the orders, SUM adds their amounts, and HAVING keeps only groups with two or more orders.', 'COUNT menghitung pesanan, SUM menjumlahkan nilainya, dan HAVING hanya menyimpan grup dengan dua pesanan atau lebih.']
  });
  add({
    id: 'q_agg_date', kind: 'query', data: 'store', keys: ['COUNT', 'SUM', 'GROUP BY', 'DATE_FORMAT'], ordered: true,
    task: ["Create a daily sales report with the number of orders and the total amount per order date. Sort it by date from the oldest.",
      "Buat laporan penjualan harian berisi jumlah pesanan dan total nilai per tanggal pesanan. Urutkan berdasarkan tanggal dari yang terlama."],
    note: ["OrderDate is shown in 'dd/mm/yyyy' format.", "OrderDate ditampilkan dengan format 'dd/mm/yyyy'."],
    sql: `SELECT DATE_FORMAT(OrderDate, '%d/%m/%Y') AS OrderDate, COUNT(OrderID) AS Orders, SUM(TotalAmount) AS Total
FROM Orders
GROUP BY Orders.OrderDate
ORDER BY Orders.OrderDate;`,
    hints: [['Group by the real date column.', 'Kelompokkan dengan kolom tanggal aslinya.'], ["Sort by the real date, not by the formatted text (a 'dd/mm/yyyy' text sorts by day first).", "Urutkan dengan tanggal asli, bukan teks hasil format (teks 'dd/mm/yyyy' terurut berdasarkan hari dulu)."]],
    explain: ['Formatting is only for display. Grouping and sorting should use the original date.', 'Format hanya untuk tampilan. Pengelompokan dan pengurutan sebaiknya memakai tanggal asli.']
  });
  add({
    id: 'q_agg_customer', kind: 'query', data: 'store', keys: ['COUNT', 'SUM', 'DISTINCT', 'GROUP BY'], ordered: true,
    task: ['Create a report of every customer who has ordered, with the number of different products and the total quantity bought. Sort it by TotalQuantity from the most.',
      'Buat laporan setiap pelanggan yang pernah memesan, berisi jumlah produk yang berbeda dan total kuantitas yang dibeli. Urutkan berdasarkan TotalQuantity dari yang terbanyak.'],
    sql: `SELECT c.FirstName, COUNT(DISTINCT o.ProductID) AS Products, SUM(o.Quantity) AS TotalQuantity
FROM Customers c
JOIN Orders o ON c.CustomerID = o.CustomerID
GROUP BY c.CustomerID, c.FirstName
ORDER BY TotalQuantity DESC;`,
    hints: [['COUNT(DISTINCT column) counts each different value once.', 'COUNT(DISTINCT kolom) menghitung setiap nilai berbeda sekali.'], ['SUM(o.Quantity) for the total quantity.', 'SUM(o.Quantity) untuk total kuantitas.']],
    explain: ['If a customer bought the same product twice, COUNT(DISTINCT) still counts that product once.', 'Jika pelanggan membeli produk yang sama dua kali, COUNT(DISTINCT) tetap menghitung produk itu sekali.']
  });
  add({
    id: 'q_sub_price', kind: 'query', data: 'store', keys: ['AVG', 'SUBQUERY'],
    task: ['Display the products whose price is above the average price of all products.', 'Tampilkan produk yang harganya di atas rata-rata harga semua produk.'],
    sql: `SELECT ProductName, Price
FROM Products
WHERE Price > (SELECT AVG(Price) FROM Products);`,
    hints: [['WHERE Price > AVG(Price) is not allowed: compute the average in a subquery.', 'WHERE Price > AVG(Price) tidak boleh: hitung rata-ratanya di subquery.'], ['(SELECT AVG(Price) FROM Products)', '(SELECT AVG(Price) FROM Products)']],
    explain: ['The inner query returns one value (486). The outer query compares every product with it.', 'Query dalam menghasilkan satu nilai (486). Query luar membandingkan setiap produk dengan nilai itu.']
  });
  add({
    id: 'q_sub_research', kind: 'query', data: 'company', keys: ['IN', 'SUBQUERY', 'CONCAT'], ordered: true,
    task: ["Display the name of every employee who works on at least one project controlled by the 'Research' department. Sort it by Name.",
      "Tampilkan nama setiap karyawan yang bekerja pada minimal satu proyek milik departemen 'Research'. Urutkan berdasarkan Name."],
    note: ['Name is Fname and Lname separated by a space. Each employee appears once.', 'Name adalah gabungan Fname dan Lname dipisah spasi. Setiap karyawan muncul sekali.'],
    sql: `SELECT CONCAT(Fname, ' ', Lname) AS Name
FROM Employee
WHERE Ssn IN (
  SELECT w.Essn
  FROM Works_On w
  JOIN Project p ON w.Pno = p.Pnumber
  JOIN Department d ON p.Dnum = d.Dnumber
  WHERE d.Dname = 'Research'
)
ORDER BY Name;`,
    hints: [['The subquery returns the Ssn list of people on Research projects.', 'Subquery menghasilkan daftar Ssn orang yang bekerja di proyek Research.'], ['WHERE Ssn IN (SELECT w.Essn FROM Works_On w JOIN Project p ... JOIN Department d ...)', 'WHERE Ssn IN (SELECT w.Essn FROM Works_On w JOIN Project p ... JOIN Department d ...)']],
    explain: ['IN lists each employee once even if they work on several Research projects. A plain JOIN would need DISTINCT.', 'IN menampilkan setiap karyawan sekali walaupun bekerja di beberapa proyek Research. JOIN biasa butuh DISTINCT.']
  });
  add({
    id: 'q_sub_total', kind: 'query', data: 'store', keys: ['SUM', 'AVG', 'SUBQUERY'],
    task: ['Display the customers whose total spending is greater than the average total spending of all customers who have ordered.', 'Tampilkan pelanggan yang total belanjanya lebih besar dari rata-rata total belanja semua pelanggan yang pernah memesan.'],
    note: ['TotalSpent is the sum of TotalAmount of the customer.', 'TotalSpent adalah jumlah TotalAmount milik pelanggan tersebut.'],
    sql: `SELECT c.FirstName, c.LastName, SUM(o.TotalAmount) AS TotalSpent
FROM Customers c
JOIN Orders o ON c.CustomerID = o.CustomerID
GROUP BY c.CustomerID, c.FirstName, c.LastName
HAVING SUM(o.TotalAmount) > (
  SELECT AVG(x.Total)
  FROM (SELECT SUM(TotalAmount) AS Total FROM Orders GROUP BY CustomerID) AS x
);`,
    hints: [['First build the total per customer as a derived table, then take its AVG.', 'Buat dulu total per pelanggan sebagai tabel turunan, lalu ambil AVG-nya.'], ['HAVING SUM(o.TotalAmount) > (SELECT AVG(x.Total) FROM (SELECT SUM(TotalAmount) AS Total ... GROUP BY CustomerID) AS x)', 'HAVING SUM(o.TotalAmount) > (SELECT AVG(x.Total) FROM (SELECT SUM(TotalAmount) AS Total ... GROUP BY CustomerID) AS x)']],
    explain: ['AVG(SUM(...)) is not allowed; the derived table x holds one total per customer so AVG can work on it.', 'AVG(SUM(...)) tidak boleh; tabel turunan x berisi satu total per pelanggan sehingga AVG bisa dipakai.']
  });
  add({
    id: 'q_sub_maxdept', kind: 'query', data: 'company', keys: ['MAX', 'SUBQUERY', 'CONCAT'], ordered: true,
    task: ['Display the employee with the highest salary in each department. Sort it by Department.', 'Tampilkan karyawan dengan gaji tertinggi di setiap departemen. Urutkan berdasarkan Department.'],
    note: ['Employee is Fname and Lname separated by a space.', 'Employee adalah gabungan Fname dan Lname dipisah spasi.'],
    sql: `SELECT d.Dname AS Department, CONCAT(e.Fname, ' ', e.Lname) AS Employee, e.Salary
FROM Employee e
JOIN Department d ON e.Dno = d.Dnumber
WHERE e.Salary = (SELECT MAX(e2.Salary) FROM Employee e2 WHERE e2.Dno = e.Dno)
ORDER BY Department;`,
    hints: [['The maximum must be of the same department as the current row: a correlated subquery.', 'Nilai maksimum harus dari departemen yang sama dengan baris saat ini: subquery berkorelasi.'], ['WHERE e.Salary = (SELECT MAX(e2.Salary) FROM Employee e2 WHERE e2.Dno = e.Dno)', 'WHERE e.Salary = (SELECT MAX(e2.Salary) FROM Employee e2 WHERE e2.Dno = e.Dno)']],
    explain: ['The inner query runs again for every outer row, each time with that row’s department.', 'Query dalam dijalankan ulang untuk setiap baris luar, setiap kali dengan departemen baris tersebut.']
  });
  add({
    id: 'q_sub_expensive', kind: 'query', data: 'store', keys: ['EXISTS', 'SUBQUERY'], ordered: true,
    task: ['Display the customers who have at least one order with a TotalAmount above 1000. Sort it by FirstName.', 'Tampilkan pelanggan yang memiliki minimal satu pesanan dengan TotalAmount di atas 1000. Urutkan berdasarkan FirstName.'],
    sql: `SELECT c.FirstName, c.LastName
FROM Customers c
WHERE EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID AND o.TotalAmount > 1000)
ORDER BY c.FirstName;`,
    hints: [['EXISTS is true when the subquery returns at least one row.', 'EXISTS bernilai benar jika subquery mengembalikan minimal satu baris.'], ['WHERE EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID AND ...)', 'WHERE EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID AND ...)']],
    explain: ['IN (SELECT CustomerID FROM Orders WHERE TotalAmount > 1000) gives the same result.', 'IN (SELECT CustomerID FROM Orders WHERE TotalAmount > 1000) memberi hasil yang sama.']
  });

  /* ---------- multiple choice ---------- */
  add({
    id: 'c_left_rows', kind: 'choice',
    q: ['Customers has 4 rows and Orders has 8 rows. One customer has no orders; every order belongs to a customer. How many rows does this return?', 'Customers punya 4 baris dan Orders 8 baris. Satu pelanggan tidak punya pesanan; setiap pesanan milik seorang pelanggan. Berapa baris hasilnya?'],
    code: 'SELECT c.FirstName, o.OrderID\nFROM Customers c\nLEFT JOIN Orders o ON c.CustomerID = o.CustomerID;',
    options: [['4', '4'], ['8', '8'], ['9', '9'], ['32', '32']], answer: 2,
    explain: ['8 matched rows plus 1 row for the customer without orders, with OrderID NULL. 32 would be a cross join without ON.', '8 baris yang cocok ditambah 1 baris untuk pelanggan tanpa pesanan, dengan OrderID NULL. 32 adalah cross join tanpa ON.']
  });
  add({
    id: 'c_left_where', kind: 'choice',
    q: ['Why does this query no longer show customers without orders?', 'Mengapa query ini tidak lagi menampilkan pelanggan tanpa pesanan?'],
    code: "SELECT c.FirstName, o.OrderID\nFROM Customers c\nLEFT JOIN Orders o ON c.CustomerID = o.CustomerID\nWHERE o.OrderDate = '2023-05-10';",
    options: [['LEFT JOIN cannot be used with WHERE.', 'LEFT JOIN tidak bisa dipakai dengan WHERE.'], ['For those customers o.OrderDate is NULL, so the WHERE removes them; move the condition into ON.', 'Untuk pelanggan itu o.OrderDate bernilai NULL, jadi WHERE membuangnya; pindahkan kondisi ke ON.'], ['The date must be written without quotes.', 'Tanggal harus ditulis tanpa kutip.'], ['ORDER BY is missing.', 'ORDER BY tidak ada.']], answer: 1,
    explain: ['A WHERE on the right table runs after the join and throws away the NULL rows, turning the LEFT JOIN into an inner join.', 'WHERE pada tabel kanan dijalankan setelah JOIN dan membuang baris NULL, sehingga LEFT JOIN berubah menjadi inner join.']
  });
  add({
    id: 'c_having', kind: 'choice',
    q: ['Which query correctly lists departments with more than 2 employees?', 'Query mana yang benar untuk menampilkan departemen dengan lebih dari 2 karyawan?'],
    options: [['SELECT Dno, COUNT(*) FROM Employee WHERE COUNT(*) > 2 GROUP BY Dno;', 'SELECT Dno, COUNT(*) FROM Employee WHERE COUNT(*) > 2 GROUP BY Dno;'],
      ['SELECT Dno, COUNT(*) FROM Employee GROUP BY Dno HAVING COUNT(*) > 2;', 'SELECT Dno, COUNT(*) FROM Employee GROUP BY Dno HAVING COUNT(*) > 2;'],
      ['SELECT Dno, COUNT(*) FROM Employee HAVING COUNT(*) > 2;', 'SELECT Dno, COUNT(*) FROM Employee HAVING COUNT(*) > 2;'],
      ['SELECT Dno FROM Employee GROUP BY COUNT(*) > 2;', 'SELECT Dno FROM Employee GROUP BY COUNT(*) > 2;']], answer: 1,
    explain: ['Aggregates are not allowed in WHERE because WHERE runs before grouping. HAVING filters the groups.', 'Agregat tidak boleh di WHERE karena WHERE dijalankan sebelum pengelompokan. HAVING menyaring grupnya.']
  });
  add({
    id: 'c_count_null', kind: 'choice',
    q: ['The Hours column of Works_On has 16 rows and one of them is NULL. What do COUNT(*) and COUNT(Hours) return?', 'Kolom Hours di Works_On punya 16 baris dan salah satunya NULL. Apa hasil COUNT(*) dan COUNT(Hours)?'],
    options: [['16 and 16', '16 dan 16'], ['15 and 15', '15 dan 15'], ['16 and 15', '16 dan 15'], ['15 and 16', '15 dan 16']], answer: 2,
    explain: ['COUNT(*) counts rows; COUNT(column) skips NULL values.', 'COUNT(*) menghitung baris; COUNT(kolom) melewati nilai NULL.']
  });
  add({
    id: 'c_not_in_null', kind: 'choice',
    q: ['Super_ssn is NULL for one employee. What does this query return?', 'Super_ssn bernilai NULL untuk satu karyawan. Apa hasil query ini?'],
    code: 'SELECT Fname FROM Employee\nWHERE Ssn NOT IN (SELECT Super_ssn FROM Employee);',
    options: [['Employees who supervise nobody.', 'Karyawan yang tidak menyupervisi siapa pun.'], ['No rows at all.', 'Tidak ada baris sama sekali.'], ['Every employee.', 'Semua karyawan.'], ['An error.', 'Error.']], answer: 1,
    explain: ['x NOT IN (…, NULL) is never true, because comparing with NULL is unknown. Add WHERE Super_ssn IS NOT NULL inside, or use NOT EXISTS.', 'x NOT IN (…, NULL) tidak pernah benar, karena perbandingan dengan NULL hasilnya unknown. Tambahkan WHERE Super_ssn IS NOT NULL di dalam, atau pakai NOT EXISTS.']
  });
  add({
    id: 'c_correlated', kind: 'choice',
    q: ['Which statement about a correlated subquery is true?', 'Pernyataan mana yang benar tentang subquery berkorelasi?'],
    options: [['It runs once before the outer query.', 'Dijalankan sekali sebelum query luar.'], ['It refers to a column of the outer query and is evaluated for each outer row.', 'Merujuk kolom dari query luar dan dievaluasi untuk setiap baris luar.'], ['It can only be used in FROM.', 'Hanya bisa dipakai di FROM.'], ['It must return more than one column.', 'Harus mengembalikan lebih dari satu kolom.']], answer: 1,
    explain: ['Because it depends on the outer row, its result can be different for every row.', 'Karena bergantung pada baris luar, hasilnya bisa berbeda untuk setiap baris.']
  });
  add({
    id: 'c_call', kind: 'choice',
    q: ['ShowOrders is a stored procedure and TotalSpent is a stored function. Which statement is valid?', 'ShowOrders adalah stored procedure dan TotalSpent adalah stored function. Perintah mana yang valid?'],
    options: [['SELECT ShowOrders(1);', 'SELECT ShowOrders(1);'], ['CALL TotalSpent(1);', 'CALL TotalSpent(1);'], ['SELECT FirstName, TotalSpent(CustomerID) FROM Customers;', 'SELECT FirstName, TotalSpent(CustomerID) FROM Customers;'], ['EXEC ShowOrders 1;', 'EXEC ShowOrders 1;']], answer: 2,
    explain: ['A function is used inside an expression; a procedure is run with CALL ShowOrders(1). EXEC is SQL Server syntax.', 'Function dipakai di dalam ekspresi; procedure dijalankan dengan CALL ShowOrders(1). EXEC adalah sintaks SQL Server.']
  });
  add({
    id: 'c_out', kind: 'choice',
    q: ['After running these two lines, what does SELECT @n show?', 'Setelah menjalankan dua baris ini, apa yang ditampilkan SELECT @n?'],
    code: 'CALL CountOrders(2, @n);  -- CountOrders(IN pCustomer INT, OUT pTotal INT)\nSELECT @n;',
    options: [['Nothing: procedures cannot return values.', 'Kosong: procedure tidak bisa mengembalikan nilai.'], ['The number of orders of customer 2, written into @n by the OUT parameter.', 'Jumlah pesanan pelanggan 2, yang ditulis ke @n melalui parameter OUT.'], ['The number 2.', 'Angka 2.'], ['An error, because @n was not declared.', 'Error, karena @n belum dideklarasikan.']], answer: 1,
    explain: ['OUT parameters let a procedure hand values back through user variables such as @n, which need no declaration.', 'Parameter OUT memungkinkan procedure mengembalikan nilai melalui variabel pengguna seperti @n, yang tidak perlu dideklarasikan.']
  });
  add({
    id: 'c_func_bug', kind: 'choice',
    q: ['What is wrong with this function?', 'Apa yang salah pada function ini?'],
    code: "CREATE FUNCTION Grade(score INT)\nRETURNS VARCHAR(5)\nBEGIN\n  DECLARE g VARCHAR(5);\n  IF score >= 80 THEN SET g = 'A';\n  ELSE SET g = 'B';\n  END IF;\nEND;",
    options: [['IF cannot be used in a function.', 'IF tidak bisa dipakai di function.'], ['It never returns the value: RETURN g; is missing before END.', 'Nilainya tidak pernah dikembalikan: RETURN g; tidak ada sebelum END.'], ['DECLARE must come after IF.', 'DECLARE harus setelah IF.'], ['Functions cannot have parameters.', 'Function tidak boleh punya parameter.']], answer: 1,
    explain: ['A function must end its work with RETURN. Also remember DELIMITER, and DETERMINISTIC when binary logging is on.', 'Function harus diakhiri dengan RETURN. Ingat juga DELIMITER, dan DETERMINISTIC jika binary logging aktif.']
  });
  add({
    id: 'c_func_use', kind: 'choice',
    q: ['Which of these can a stored function NOT do?', 'Manakah yang TIDAK bisa dilakukan stored function?'],
    options: [['Be used in a WHERE clause.', 'Dipakai di klausa WHERE.'], ['Read data with SELECT ... INTO.', 'Membaca data dengan SELECT ... INTO.'], ['Run COMMIT or ROLLBACK.', 'Menjalankan COMMIT atau ROLLBACK.'], ['Return a VARCHAR value.', 'Mengembalikan nilai VARCHAR.']], answer: 2,
    explain: ['Functions run inside another statement, so they are not allowed to end or undo a transaction.', 'Function berjalan di dalam perintah lain, jadi tidak boleh mengakhiri atau membatalkan transaksi.']
  });
  add({
    id: 'c_trigger_timing', kind: 'choice',
    q: ['A trigger must reject an order whose quantity is larger than the stock, before anything is saved. Which timing fits?', 'Trigger harus menolak pesanan yang kuantitasnya melebihi stok, sebelum apa pun tersimpan. Timing mana yang tepat?'],
    options: [['AFTER INSERT', 'AFTER INSERT'], ['BEFORE INSERT', 'BEFORE INSERT'], ['AFTER DELETE', 'AFTER DELETE'], ['BEFORE DELETE', 'BEFORE DELETE']], answer: 1,
    explain: ['BEFORE INSERT runs before the row is written, so SIGNAL can stop it. AFTER triggers are for follow-up work.', 'BEFORE INSERT dijalankan sebelum baris ditulis, jadi SIGNAL bisa menghentikannya. Trigger AFTER untuk pekerjaan lanjutan.']
  });
  add({
    id: 'c_old_new', kind: 'choice',
    q: ['Inside a DELETE trigger, which row values can you read?', 'Di dalam trigger DELETE, nilai baris mana yang bisa dibaca?'],
    options: [['Only NEW', 'Hanya NEW'], ['Only OLD', 'Hanya OLD'], ['Both OLD and NEW', 'OLD dan NEW'], ['Neither', 'Tidak keduanya']], answer: 1,
    explain: ['A deleted row has no new version. INSERT has only NEW; UPDATE has both.', 'Baris yang dihapus tidak punya versi baru. INSERT hanya punya NEW; UPDATE punya keduanya.']
  });
  add({
    id: 'c_acid', kind: 'choice',
    q: ['The server crashes right after COMMIT. After restarting, the committed data is still there. Which ACID property is this?', 'Server mati tepat setelah COMMIT. Setelah dinyalakan ulang, data yang sudah di-commit masih ada. Sifat ACID mana ini?'],
    options: [['Atomicity', 'Atomicity'], ['Consistency', 'Consistency'], ['Isolation', 'Isolation'], ['Durability', 'Durability']], answer: 3,
    explain: ['Durability: committed changes survive failures, thanks to the redo/transaction log written before COMMIT finishes.', 'Durability: perubahan yang sudah di-commit bertahan dari kegagalan, berkat redo/transaction log yang ditulis sebelum COMMIT selesai.']
  });
  add({
    id: 'c_rollback', kind: 'choice',
    q: ['What are the balances after this runs? (A starts at 5,000,000 and B at 2,000,000.)', 'Berapa saldo setelah ini dijalankan? (A awalnya 5.000.000 dan B 2.000.000.)'],
    code: "START TRANSACTION;\nUPDATE Accounts SET Balance = Balance - 1000000 WHERE Id = 'A';\nUPDATE Accounts SET Balance = Balance + 1000000 WHERE Id = 'B';\nROLLBACK;",
    options: [['A 4,000,000 and B 3,000,000', 'A 4.000.000 dan B 3.000.000'], ['A 4,000,000 and B 2,000,000', 'A 4.000.000 dan B 2.000.000'], ['A 5,000,000 and B 2,000,000', 'A 5.000.000 dan B 2.000.000'], ['A 5,000,000 and B 3,000,000', 'A 5.000.000 dan B 3.000.000']], answer: 2,
    explain: ['ROLLBACK undoes every change since START TRANSACTION.', 'ROLLBACK membatalkan semua perubahan sejak START TRANSACTION.']
  });
  add({
    id: 'c_index', kind: 'choice',
    q: ['Products(product_id PRIMARY KEY, name, price, stock) uses InnoDB. Which index should you add for searches by name?', 'Products(product_id PRIMARY KEY, name, price, stock) memakai InnoDB. Index apa yang ditambahkan untuk pencarian berdasarkan name?'],
    options: [['A clustered index on name.', 'Clustered index pada name.'], ['A non-clustered (secondary) index on name.', 'Non-clustered (secondary) index pada name.'], ['No index can help.', 'Tidak ada index yang membantu.'], ['A second primary key on name.', 'Primary key kedua pada name.']], answer: 1,
    explain: ['A table has only one clustered index, and in InnoDB that is the primary key. Other searches use secondary (non-clustered) indexes.', 'Satu tabel hanya punya satu clustered index, dan di InnoDB itu adalah primary key. Pencarian lain memakai secondary (non-clustered) index.']
  });

  /* ---------- essays ---------- */
  add({
    id: 'e_call_return', kind: 'essay', size: 'short',
    q: ['Explain the basic difference between a function and a stored procedure, especially in how they are called and what they return.', 'Jelaskan perbedaan mendasar antara function dan stored procedure, terutama dari cara pemanggilan dan hasil yang dikembalikan.'],
    keys: [
      kp('A function is used inside a SQL statement such as SELECT or WHERE.', 'Function dipakai di dalam perintah SQL seperti SELECT atau WHERE.', 'select', 'where', 'expression', 'ekspresi', 'dalam (query|perintah|statement)', 'inside'),
      kp('A procedure is run on its own with CALL.', 'Procedure dijalankan sendiri dengan CALL.', '\\bcall\\b'),
      kp('A function always returns exactly one value with RETURN.', 'Function selalu mengembalikan tepat satu nilai dengan RETURN.', 'return', 'one value', 'single value', 'satu nilai', 'sebuah nilai'),
      kp('A procedure returns result sets or values through OUT parameters, or nothing.', 'Procedure mengembalikan result set atau nilai melalui parameter OUT, atau tidak sama sekali.', '\\bout\\b', 'result set', 'tabel hasil', 'tidak (harus )?mengembalikan', 'no return', 'nothing')
    ],
    model: ['A stored function is called inside a SQL statement, for example SELECT FirstName, TotalSpent(CustomerID) FROM Customers, and it must return exactly one value with RETURN. A stored procedure is run as its own statement with CALL ShowOrders(1); it does not have to return anything, but it can produce result sets (from SELECT statements in its body) and hand values back through OUT or INOUT parameters.',
      'Stored function dipanggil di dalam perintah SQL, misalnya SELECT FirstName, TotalSpent(CustomerID) FROM Customers, dan wajib mengembalikan tepat satu nilai dengan RETURN. Stored procedure dijalankan sebagai perintah sendiri dengan CALL ShowOrders(1); tidak wajib mengembalikan apa pun, tetapi bisa menghasilkan result set (dari SELECT di dalamnya) dan mengembalikan nilai melalui parameter OUT atau INOUT.']
  });
  add({
    id: 'e_three_diff', kind: 'essay', size: 'short',
    q: ['Name three basic differences between a function and a stored procedure.', 'Sebutkan tiga perbedaan mendasar antara function dan stored procedure.'],
    keys: [
      kp('Calling: function inside an expression/SELECT, procedure with CALL.', 'Pemanggilan: function di dalam ekspresi/SELECT, procedure dengan CALL.', '\\bcall\\b', 'select'),
      kp('Return: function returns one value; procedure returns none, result sets or OUT values.', 'Nilai balik: function satu nilai; procedure tidak ada, result set, atau nilai OUT.', 'return', 'satu nilai', 'one value', 'result set'),
      kp('Parameters: function only IN; procedure IN, OUT and INOUT.', 'Parameter: function hanya IN; procedure IN, OUT, dan INOUT.', '\\bout\\b', 'inout'),
      kp('Data changes and transactions: procedures can change data and COMMIT/ROLLBACK; functions should not.', 'Perubahan data dan transaksi: procedure bisa mengubah data dan COMMIT/ROLLBACK; function sebaiknya tidak.', 'commit', 'rollback', 'transaction', 'transaksi', 'insert', 'update', 'delete', 'mengubah data', 'modify')
    ],
    model: ['(1) Calling: a function is used inside an expression (SELECT, WHERE, SET), a procedure is run with CALL. (2) Result: a function must RETURN exactly one value; a procedure may return nothing, one or more result sets, or values through OUT/INOUT parameters. (3) Parameters: function parameters are input only; procedures support IN, OUT and INOUT. (4) Side effects: procedures can freely INSERT/UPDATE/DELETE and control transactions with COMMIT/ROLLBACK, while functions should only calculate and cannot commit or roll back.',
      '(1) Pemanggilan: function dipakai di dalam ekspresi (SELECT, WHERE, SET), procedure dijalankan dengan CALL. (2) Hasil: function wajib RETURN tepat satu nilai; procedure boleh tidak mengembalikan apa pun, satu atau beberapa result set, atau nilai melalui parameter OUT/INOUT. (3) Parameter: parameter function hanya input; procedure mendukung IN, OUT, dan INOUT. (4) Efek samping: procedure bebas INSERT/UPDATE/DELETE dan mengatur transaksi dengan COMMIT/ROLLBACK, sedangkan function sebaiknya hanya menghitung dan tidak bisa commit atau rollback.']
  });
  add({
    id: 'e_old_new', kind: 'essay', size: 'short',
    q: ['Explain the difference between OLD and NEW in a trigger.', 'Jelaskan perbedaan penggunaan OLD dan NEW dalam trigger.'],
    keys: [
      kp('OLD is the row as it was before the change.', 'OLD adalah baris sebelum perubahan.', 'before', 'sebelum', 'lama', 'previous', 'original'),
      kp('NEW is the row as it will be after the change.', 'NEW adalah baris setelah perubahan.', 'after', 'sesudah', 'setelah', 'baru'),
      kp('INSERT has only NEW, DELETE has only OLD, UPDATE has both.', 'INSERT hanya NEW, DELETE hanya OLD, UPDATE keduanya.', 'insert', 'delete'),
      kp('NEW can be changed in a BEFORE trigger; OLD is read-only.', 'NEW bisa diubah di trigger BEFORE; OLD hanya bisa dibaca.', 'set new', 'read.?only', 'hanya (bisa )?dibaca', 'tidak (bisa|dapat) diubah', 'cannot be changed', 'modify new', 'mengubah new')
    ],
    model: ['OLD holds the column values of the row before the statement changed it, NEW holds the values the row will have afterwards. An INSERT trigger only has NEW (there was no row before), a DELETE trigger only has OLD (there is no row afterwards), and an UPDATE trigger has both, so you can compare OLD.Price with NEW.Price. OLD is always read-only; NEW can be changed with SET NEW.column = … but only in a BEFORE trigger.',
      'OLD berisi nilai kolom baris sebelum diubah oleh perintah, NEW berisi nilai yang akan dimiliki baris setelahnya. Trigger INSERT hanya punya NEW (sebelumnya belum ada baris), trigger DELETE hanya punya OLD (setelahnya tidak ada baris), dan trigger UPDATE punya keduanya, sehingga bisa membandingkan OLD.Price dengan NEW.Price. OLD selalu hanya bisa dibaca; NEW bisa diubah dengan SET NEW.kolom = … tetapi hanya di trigger BEFORE.']
  });
  add({
    id: 'e_func_error', kind: 'essay', size: 'short',
    q: ['This function should return a shipping label. When it is created and used, it fails. Analyse why.', 'Function ini seharusnya mengembalikan label pengiriman. Saat dibuat dan dipakai, terjadi error. Analisis mengapa.'],
    code: "CREATE FUNCTION ShippingLabel(weight DECIMAL)\nRETURNS VARCHAR\nBEGIN\n  DECLARE label VARCHAR(10);\n  IF weight > 10 THEN\n    SET label = 'Heavy';\n  ELSE\n    SET label = 'Light';\n  END IF;\nEND;",
    keys: [
      kp('RETURN label; is missing, so no value is returned.', 'RETURN label; tidak ada, jadi tidak ada nilai yang dikembalikan.', 'return'),
      kp('RETURNS VARCHAR needs a length, e.g. VARCHAR(10).', 'RETURNS VARCHAR butuh panjang, contoh VARCHAR(10).', 'length', 'panjang', 'varchar\\s*\\(', 'ukuran', 'size'),
      kp('The body contains ; so DELIMITER must be changed first.', 'Body berisi ; jadi DELIMITER harus diganti dulu.', 'delimiter'),
      kp('DETERMINISTIC (or NO SQL) may be required when binary logging is on.', 'DETERMINISTIC (atau NO SQL) mungkin wajib jika binary logging aktif.', 'deterministic', 'no sql', 'binary log')
    ],
    model: ['First, the function never runs RETURN, so it has no value to give back (error: "No RETURN found in FUNCTION"); add RETURN label; before END. Second, RETURNS VARCHAR has no length, which is a syntax error; write RETURNS VARCHAR(10). Third, because the body contains semicolons, the client must use a different delimiter (DELIMITER $$ … END$$ DELIMITER ;) or the CREATE statement is cut at the first ;. Finally, with binary logging enabled MariaDB also asks for DETERMINISTIC or NO SQL.',
      'Pertama, function tidak pernah menjalankan RETURN, jadi tidak ada nilai yang dikembalikan (error: "No RETURN found in FUNCTION"); tambahkan RETURN label; sebelum END. Kedua, RETURNS VARCHAR tidak punya panjang, sehingga sintaks salah; tulis RETURNS VARCHAR(10). Ketiga, karena body berisi titik koma, client harus memakai delimiter lain (DELIMITER $$ … END$$ DELIMITER ;) atau perintah CREATE terpotong di ; pertama. Terakhir, jika binary logging aktif MariaDB juga meminta DETERMINISTIC atau NO SQL.']
  });
  add({
    id: 'e_clustered', kind: 'essay', size: 'short',
    q: ['A table products(product_id PRIMARY KEY, name, price, stock) in MySQL/MariaDB is often searched by name. Which kind of index fits name, clustered or non-clustered? Explain.', 'Tabel products(product_id PRIMARY KEY, name, price, stock) di MySQL/MariaDB sering dicari berdasarkan name. Index jenis apa yang cocok untuk name, clustered atau non-clustered? Jelaskan.'],
    keys: [
      kp('Non-clustered (secondary) index on name.', 'Non-clustered (secondary) index pada name.', 'non.?clustered', 'secondary'),
      kp('A table can have only one clustered index.', 'Satu tabel hanya punya satu clustered index.', 'only one', 'hanya (satu|1)', 'one clustered', 'satu clustered'),
      kp('In InnoDB the primary key (product_id) is already the clustered index.', 'Di InnoDB primary key (product_id) sudah menjadi clustered index.', 'primary key', 'innodb', 'product_id'),
      kp('The secondary index stores name with the primary key to find the row.', 'Secondary index menyimpan name beserta primary key untuk menemukan barisnya.', 'pointer', 'penunjuk', 'lookup', 'menunjuk', 'refer', 'together with', 'beserta', 'fetch', 'mengambil')
    ],
    model: ['Use a non-clustered (secondary) index: CREATE INDEX idx_products_name ON products(name). A table can have only one clustered index because the rows themselves can be stored in only one order, and in InnoDB that order is the primary key, product_id. A secondary index keeps the names sorted together with each row’s primary key, so a search by name finds the key quickly and then fetches the row.',
      'Gunakan non-clustered (secondary) index: CREATE INDEX idx_products_name ON products(name). Satu tabel hanya bisa punya satu clustered index karena baris hanya bisa disimpan dalam satu urutan, dan di InnoDB urutan itu adalah primary key, product_id. Secondary index menyimpan name yang terurut beserta primary key setiap baris, sehingga pencarian berdasarkan name cepat menemukan key lalu mengambil barisnya.']
  });
  add({
    id: 'e_acid', kind: 'essay', size: 'short',
    q: ['Explain the four ACID properties of a transaction in one sentence each.', 'Jelaskan empat sifat ACID transaksi masing-masing dalam satu kalimat.'],
    keys: [
      kp('Atomicity: all or nothing.', 'Atomicity: semua atau tidak sama sekali.', 'atomi[ck]'),
      kp('Consistency: rules and constraints hold before and after.', 'Consistency: aturan dan constraint tetap terpenuhi.', 'consisten', 'konsisten'),
      kp('Isolation: concurrent transactions do not see each other’s unfinished work.', 'Isolation: transaksi bersamaan tidak melihat pekerjaan yang belum selesai.', 'isolat'),
      kp('Durability: committed changes survive crashes.', 'Durability: perubahan yang di-commit bertahan saat crash.', 'durab')
    ],
    model: ['Atomicity: every step of the transaction succeeds or none of them is kept. Consistency: a transaction moves the database from one valid state to another, so constraints and business rules always hold. Isolation: transactions running at the same time do not see each other’s unfinished changes. Durability: once COMMIT succeeds, the changes survive a crash or power loss.',
      'Atomicity: semua langkah transaksi berhasil atau tidak ada satu pun yang disimpan. Consistency: transaksi memindahkan database dari satu keadaan valid ke keadaan valid lain, sehingga constraint dan aturan bisnis selalu terpenuhi. Isolation: transaksi yang berjalan bersamaan tidak melihat perubahan yang belum selesai satu sama lain. Durability: setelah COMMIT berhasil, perubahan tetap ada walaupun terjadi crash atau listrik padam.']
  });
  add({
    id: 'e_where_having', kind: 'essay', size: 'short',
    q: ['Explain the difference between WHERE and HAVING, and give an example where you need HAVING.', 'Jelaskan perbedaan WHERE dan HAVING, dan beri contoh kapan HAVING dibutuhkan.'],
    keys: [
      kp('WHERE filters rows before grouping.', 'WHERE menyaring baris sebelum dikelompokkan.', 'before', 'sebelum', '\\brow', 'baris'),
      kp('HAVING filters groups after GROUP BY.', 'HAVING menyaring grup setelah GROUP BY.', 'after', 'setelah', 'group'),
      kp('Aggregates such as SUM/COUNT can be used in HAVING but not in WHERE.', 'Agregat seperti SUM/COUNT bisa dipakai di HAVING tetapi tidak di WHERE.', 'sum', 'count', 'avg', 'aggregat', 'agregat'),
      kp('An example with HAVING and an aggregate condition.', 'Contoh dengan HAVING dan kondisi agregat.', 'having\\s+(sum|count|avg|max|min)')
    ],
    model: ['WHERE is applied to individual rows before they are grouped, so it cannot use aggregate functions. HAVING is applied to the groups produced by GROUP BY, so it can test aggregates. Example: departments whose total salary is above 100000 need SELECT Dno, SUM(Salary) FROM Employee GROUP BY Dno HAVING SUM(Salary) > 100000, because the total only exists after grouping.',
      'WHERE diterapkan pada setiap baris sebelum dikelompokkan, jadi tidak bisa memakai fungsi agregat. HAVING diterapkan pada grup hasil GROUP BY, jadi bisa menguji agregat. Contoh: departemen dengan total gaji di atas 100000 butuh SELECT Dno, SUM(Salary) FROM Employee GROUP BY Dno HAVING SUM(Salary) > 100000, karena totalnya baru ada setelah pengelompokan.']
  });
  add({
    id: 'e_correlated', kind: 'essay', size: 'short',
    q: ['Explain the difference between a non-correlated and a correlated subquery, with an example of each.', 'Jelaskan perbedaan subquery biasa (non-correlated) dan subquery berkorelasi, beserta contoh masing-masing.'],
    keys: [
      kp('A non-correlated subquery runs once, independently of the outer query.', 'Subquery biasa dijalankan sekali, tidak bergantung pada query luar.', 'once', 'sekali', 'independ', 'tidak bergantung', 'berdiri sendiri'),
      kp('A correlated subquery refers to a column of the outer query.', 'Subquery berkorelasi merujuk kolom dari query luar.', 'outer', 'luar', 'refer', 'merujuk'),
      kp('A correlated subquery is evaluated for each outer row.', 'Subquery berkorelasi dievaluasi untuk setiap baris luar.', 'each row', 'every row', 'setiap baris', 'per row', 'tiap baris', 'for each', 'for every', '(each|every) outer row'),
      kp('Examples of both.', 'Contoh keduanya.', 'select.*\\(\\s*select')
    ],
    model: ['A non-correlated subquery can run on its own, so it is evaluated once and its result is reused: SELECT * FROM Products WHERE Price > (SELECT AVG(Price) FROM Products). A correlated subquery refers to a column of the outer query, so it is evaluated again for every outer row: SELECT * FROM Employee e WHERE Salary > (SELECT AVG(Salary) FROM Employee e2 WHERE e2.Dno = e.Dno) compares each employee with the average of their own department.',
      'Subquery biasa bisa dijalankan sendiri, jadi dievaluasi sekali dan hasilnya dipakai ulang: SELECT * FROM Products WHERE Price > (SELECT AVG(Price) FROM Products). Subquery berkorelasi merujuk kolom query luar, jadi dievaluasi ulang untuk setiap baris luar: SELECT * FROM Employee e WHERE Salary > (SELECT AVG(Salary) FROM Employee e2 WHERE e2.Dno = e.Dno) membandingkan setiap karyawan dengan rata-rata departemennya sendiri.']
  });
  add({
    id: 'e_cashback', kind: 'essay', size: 'long',
    q: ['A marketplace wants two new features: calculating a customer’s cashback, and a monthly transaction report. (a) What happens if both are built as functions? (b) What if both are built as stored procedures? (c) Compare and conclude which approach fits each feature.',
      'Sebuah marketplace ingin dua fitur baru: menghitung cashback pelanggan, dan laporan transaksi bulanan. (a) Apa yang terjadi jika keduanya dibuat sebagai function? (b) Bagaimana jika keduanya dibuat sebagai stored procedure? (c) Bandingkan dan simpulkan pendekatan yang tepat untuk masing-masing fitur.'],
    keys: [
      kp('Cashback is one value per customer, so a function fits and can be used in SELECT.', 'Cashback adalah satu nilai per pelanggan, jadi function cocok dan bisa dipakai di SELECT.', 'cashback.*function|function.*cashback'),
      kp('A report returns many rows/a result set, which a function cannot return.', 'Laporan mengembalikan banyak baris/result set, yang tidak bisa dikembalikan function.', 'result set', 'many rows', 'banyak baris', 'tabel', 'table', 'one value', 'satu nilai'),
      kp('The report fits a procedure called with CALL, possibly with parameters such as month and year.', 'Laporan cocok sebagai procedure yang dipanggil dengan CALL, misalnya dengan parameter bulan dan tahun.', 'report.*procedure|procedure.*report|laporan.*procedure|procedure.*laporan', '\\bcall\\b'),
      kp('Cashback as a procedure would need CALL/OUT and cannot be used inside queries.', 'Cashback sebagai procedure butuh CALL/OUT dan tidak bisa dipakai di dalam query.', '\\bout\\b', 'cannot be used in', 'tidak bisa dipakai di (dalam )?(query|select)'),
      kp('Conclusion: function for cashback, procedure for the report.', 'Kesimpulan: function untuk cashback, procedure untuk laporan.', 'conclu', 'kesimpulan', 'simpul')
    ],
    model: ['(a) As functions: cashback works well, because it is one value per customer and can be used directly, e.g. SELECT Name, Cashback(CustomerID) FROM Customers. The monthly report does not fit: a function returns only one value, so it cannot return the list of transactions. (b) As procedures: the report works well, e.g. CALL MonthlyReport(5, 2025) can run several queries and return result sets. Cashback also works but is awkward: it needs CALL Cashback(1, @c) with an OUT parameter, one call per customer, and cannot be used inside a SELECT. (c) Functions are best for reusable calculations that return one value and must be usable in queries; procedures are best for tasks that return many rows, run several statements, or change data. Conclusion: build cashback as a function and the monthly report as a stored procedure.',
      '(a) Sebagai function: cashback cocok karena satu nilai per pelanggan dan bisa langsung dipakai, misalnya SELECT Name, Cashback(CustomerID) FROM Customers. Laporan bulanan tidak cocok: function hanya mengembalikan satu nilai, jadi tidak bisa mengembalikan daftar transaksi. (b) Sebagai procedure: laporan cocok, misalnya CALL MonthlyReport(5, 2025) bisa menjalankan beberapa query dan mengembalikan result set. Cashback juga bisa tetapi kurang praktis: butuh CALL Cashback(1, @c) dengan parameter OUT, satu panggilan per pelanggan, dan tidak bisa dipakai di dalam SELECT. (c) Function terbaik untuk perhitungan yang dipakai ulang, mengembalikan satu nilai, dan harus bisa dipakai di query; procedure terbaik untuk tugas yang mengembalikan banyak baris, menjalankan beberapa perintah, atau mengubah data. Kesimpulan: cashback sebagai function dan laporan bulanan sebagai stored procedure.']
  });
  add({
    id: 'e_trigger_after', kind: 'essay', size: 'long',
    q: ['A warehouse has a shipments table. The number of items shipped must never be larger than the available stock. A programmer wrote an AFTER INSERT trigger to check this, but in testing a shipment larger than the stock was still stored before the error appeared. Explain why this happens and which trigger timing should be used.',
      'Sebuah gudang memiliki tabel shipments. Jumlah barang yang dikirim tidak boleh melebihi stok yang tersedia. Programmer menulis trigger AFTER INSERT untuk memeriksanya, tetapi saat diuji, pengiriman yang melebihi stok tetap tersimpan sebelum error muncul. Jelaskan mengapa ini terjadi dan timing trigger apa yang seharusnya dipakai.'],
    keys: [
      kp('An AFTER INSERT trigger runs after the row has already been written.', 'Trigger AFTER INSERT dijalankan setelah baris sudah ditulis.', 'after.*(written|saved|insert)|setelah.*(tersimpan|disimpan|ditulis|insert)', 'already', 'sudah'),
      kp('Validation belongs in a BEFORE INSERT trigger.', 'Validasi seharusnya di trigger BEFORE INSERT.', 'before insert', 'before'),
      kp('BEFORE can stop the insert with SIGNAL SQLSTATE before anything is stored.', 'BEFORE bisa menghentikan insert dengan SIGNAL SQLSTATE sebelum apa pun tersimpan.', 'signal', 'sqlstate', 'stop', 'hentikan', 'tolak', 'reject', 'cancel', 'batal'),
      kp('Compare NEW.quantity with the stock.', 'Bandingkan NEW.quantity dengan stok.', 'new\\.'),
      kp('On non-transactional tables the row stays; AFTER is meant for follow-up work such as updating stock or logging.', 'Pada tabel non-transaksional baris tetap ada; AFTER untuk pekerjaan lanjutan seperti update stok atau logging.', 'myisam', 'non.?transaction', 'log', 'follow', 'lanjutan', 'update stok', 'update stock')
    ],
    model: ['An AFTER INSERT trigger only runs once the new row has already been written to the table, so the check comes too late: the invalid shipment is stored first and only then does the trigger complain. On a non-transactional table (e.g. MyISAM) the row even stays there, because nothing can undo it. Validation should be done in a BEFORE INSERT trigger, which runs before the row is written and can stop the statement: IF NEW.quantity > (SELECT stock FROM products WHERE id = NEW.product_id) THEN SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'Not enough stock\'; END IF;. AFTER triggers are meant for follow-up actions on valid data, such as reducing the stock or writing a log.',
      'Trigger AFTER INSERT baru berjalan setelah baris baru sudah ditulis ke tabel, jadi pemeriksaannya terlambat: pengiriman yang tidak valid tersimpan dulu, baru kemudian trigger memberi error. Pada tabel non-transaksional (misalnya MyISAM) baris itu bahkan tetap ada, karena tidak ada yang bisa membatalkannya. Validasi seharusnya dilakukan di trigger BEFORE INSERT, yang berjalan sebelum baris ditulis dan bisa menghentikan perintah: IF NEW.quantity > (SELECT stock FROM products WHERE id = NEW.product_id) THEN SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'Stok tidak cukup\'; END IF;. Trigger AFTER dipakai untuk tindakan lanjutan pada data yang valid, seperti mengurangi stok atau menulis log.']
  });
  add({
    id: 'e_many_index', kind: 'essay', size: 'long',
    q: ['A database administrator added an index to almost every column of the users table. At first searches became faster, but over time the system became slow whenever many new users registered. Explain why.',
      'Seorang database administrator menambahkan index pada hampir semua kolom tabel users. Awalnya pencarian menjadi lebih cepat, tetapi lama-kelamaan sistem melambat saat banyak user baru mendaftar. Jelaskan mengapa.'],
    keys: [
      kp('Indexes speed up reads/searches.', 'Index mempercepat pembacaan/pencarian.', 'read', 'search', 'select', 'cari', 'baca'),
      kp('Every INSERT must also update every index.', 'Setiap INSERT juga harus memperbarui setiap index.', 'insert', 'every index', 'setiap index', 'semua index', 'update.*index', 'index.*diperbarui'),
      kp('More indexes mean more write work (B-tree changes, page splits), so writes slow down.', 'Makin banyak index makin banyak pekerjaan tulis (perubahan B-tree, page split), sehingga penulisan melambat.', 'write', 'tulis', 'b.?tree', 'split', 'overhead', 'lambat'),
      kp('Indexes also use storage and memory.', 'Index juga memakan ruang penyimpanan dan memori.', 'storage', 'space', 'memory', 'ruang', 'penyimpanan', 'memori', 'disk'),
      kp('Index only columns used in searches, joins or sorting.', 'Index hanya kolom yang dipakai untuk pencarian, join, atau pengurutan.', 'only', 'hanya', 'selective', 'selektif', 'needed', 'dibutuhkan', 'perlu')
    ],
    model: ['An index makes reads faster because the database can jump to matching rows instead of scanning the table. But every index is a separate sorted structure (usually a B-tree) that must be kept up to date: each INSERT has to add an entry to every index, each UPDATE of an indexed column has to move entries, and each DELETE has to remove them. With an index on almost every column, one registration means many extra writes, page splits and locks, and the indexes also take disk space and memory. As registrations grow, this overhead slows the system down. The fix is to index only the columns that are really used in WHERE, JOIN or ORDER BY, and remove unused ones.',
      'Index mempercepat pembacaan karena database bisa langsung menuju baris yang cocok tanpa memindai seluruh tabel. Tetapi setiap index adalah struktur terurut terpisah (biasanya B-tree) yang harus selalu diperbarui: setiap INSERT harus menambah entri di setiap index, setiap UPDATE kolom yang ber-index harus memindahkan entri, dan setiap DELETE harus menghapusnya. Dengan index di hampir semua kolom, satu pendaftaran berarti banyak penulisan tambahan, page split, dan lock, dan index juga memakan ruang disk dan memori. Saat pendaftaran bertambah, beban ini memperlambat sistem. Solusinya adalah memberi index hanya pada kolom yang benar-benar dipakai di WHERE, JOIN, atau ORDER BY, dan menghapus yang tidak dipakai.']
  });
  add({
    id: 'e_transfer', kind: 'essay', size: 'long',
    q: ['A customer transfers 1,000,000 from account A to account B. The process has two steps: (a) reduce the balance of A, (b) increase the balance of B. Why must both steps run in one transaction, and what is the role of COMMIT at the end?',
      'Seorang nasabah mentransfer 1.000.000 dari rekening A ke rekening B. Prosesnya dua langkah: (a) mengurangi saldo A, (b) menambah saldo B. Mengapa kedua langkah harus dijalankan dalam satu transaksi, dan apa peran COMMIT di akhir proses?'],
    keys: [
      kp('Without a transaction a failure between the steps loses money (A reduced, B not increased).', 'Tanpa transaksi, kegagalan di antara langkah membuat uang hilang (A berkurang, B tidak bertambah).', 'fail', 'crash', 'gagal', 'error', 'hilang', 'lost', 'between', 'di antara'),
      kp('Atomicity: both steps happen or neither does.', 'Atomicity: kedua langkah terjadi atau tidak sama sekali.', 'atomi[ck]', 'all or nothing', 'semua atau tidak'),
      kp('ROLLBACK undoes the first step if something goes wrong.', 'ROLLBACK membatalkan langkah pertama jika ada masalah.', 'rollback', 'undo', 'batal'),
      kp('COMMIT makes both changes permanent at once.', 'COMMIT membuat kedua perubahan permanen sekaligus.', 'commit.*(permanent|save|simpan|permanen)|(permanent|permanen).*commit', 'permanen', 'permanent'),
      kp('Before COMMIT other sessions do not see the changes; after COMMIT they are durable.', 'Sebelum COMMIT sesi lain tidak melihat perubahan; setelah COMMIT perubahan tahan lama.', 'visible', 'terlihat', 'other (user|session|transaction)', 'durab', 'isolat')
    ],
    model: ['The two steps only make sense together. If they ran separately and the system crashed after step (a), A would already be reduced while B never received the money, so 1,000,000 would disappear and the data would be inconsistent. Inside one transaction (START TRANSACTION … COMMIT) the steps are atomic: either both are kept or, if anything fails, ROLLBACK (or automatic recovery after a crash) undoes step (a) as well. COMMIT is the point where the transaction ends successfully: both changes become permanent together, become visible to other users, and are guaranteed to survive a crash (durability). Until COMMIT, the changes are only temporary.',
      'Kedua langkah hanya masuk akal jika dilakukan bersama. Jika dijalankan terpisah dan sistem mati setelah langkah (a), saldo A sudah berkurang sementara B tidak pernah menerima uang, sehingga 1.000.000 hilang dan data tidak konsisten. Di dalam satu transaksi (START TRANSACTION … COMMIT) langkah-langkahnya atomik: keduanya disimpan, atau jika ada yang gagal, ROLLBACK (atau pemulihan otomatis setelah crash) ikut membatalkan langkah (a). COMMIT adalah titik transaksi selesai dengan sukses: kedua perubahan menjadi permanen bersamaan, terlihat oleh pengguna lain, dan dijamin bertahan saat crash (durability). Sebelum COMMIT, perubahan masih sementara.']
  });
  add({
    id: 'e_checkout', kind: 'essay', size: 'long',
    q: ['A customer buys an item online. The process updates the stock, inserts the order, and updates the customer’s balance. If any step fails, the whole process must be cancelled. Which ACID property is this, and how does the database guarantee it?',
      'Seorang pelanggan membeli barang secara online. Prosesnya mengubah stok, menambah data pesanan, dan mengubah saldo pelanggan. Jika salah satu langkah gagal, seluruh proses harus dibatalkan. Sifat ACID apa ini, dan bagaimana database menjaminnya?'],
    keys: [
      kp('Atomicity (all or nothing).', 'Atomicity (semua atau tidak sama sekali).', 'atomi[ck]'),
      kp('The steps are wrapped in START TRANSACTION … COMMIT.', 'Langkah-langkah dibungkus START TRANSACTION … COMMIT.', 'start transaction', 'begin', 'commit'),
      kp('On failure, ROLLBACK undoes the steps already done.', 'Jika gagal, ROLLBACK membatalkan langkah yang sudah dijalankan.', 'rollback'),
      kp('The database keeps an undo/transaction log to reverse changes, also after a crash.', 'Database menyimpan undo/transaction log untuk membalikkan perubahan, juga setelah crash.', 'log', 'undo', 'journal', 'recovery', 'pemulihan'),
      kp('Locks/isolation keep other users from seeing half-finished work.', 'Lock/isolation mencegah pengguna lain melihat pekerjaan setengah jadi.', 'lock', 'isolat', 'kunci')
    ],
    model: ['This is atomicity: the three steps form one unit that either completes entirely or has no effect. The application runs them inside START TRANSACTION … COMMIT. If any step fails (for example the stock is insufficient or the balance update errors), it issues ROLLBACK and every change made so far is undone. The database makes this possible with a transaction (undo) log: before changing data it records how to reverse the change, so it can roll back on request and, after a crash, automatically undo transactions that never committed. Meanwhile locks and isolation keep other sessions from seeing the half-finished changes, and COMMIT makes all three changes permanent together.',
      'Ini adalah atomicity: ketiga langkah membentuk satu kesatuan yang selesai seluruhnya atau tidak berpengaruh sama sekali. Aplikasi menjalankannya di dalam START TRANSACTION … COMMIT. Jika salah satu langkah gagal (misalnya stok tidak cukup atau update saldo error), aplikasi menjalankan ROLLBACK dan semua perubahan yang sudah dilakukan dibatalkan. Database memungkinkan ini dengan transaction (undo) log: sebelum mengubah data, database mencatat cara membalikkan perubahan, sehingga bisa rollback saat diminta dan, setelah crash, otomatis membatalkan transaksi yang belum di-commit. Sementara itu lock dan isolation mencegah sesi lain melihat perubahan setengah jadi, dan COMMIT membuat ketiga perubahan permanen bersamaan.']
  });
  add({
    id: 'e_inner_left', kind: 'essay', size: 'long',
    q: ['Explain the difference between INNER JOIN and LEFT JOIN. Use the Customers and Orders tables to give a case where the two return a different result, and say which one fits a report of "every customer and how many orders they made".',
      'Jelaskan perbedaan INNER JOIN dan LEFT JOIN. Gunakan tabel Customers dan Orders untuk memberi kasus di mana keduanya menghasilkan hasil berbeda, dan sebutkan mana yang cocok untuk laporan "setiap pelanggan dan berapa pesanan yang dibuatnya".'],
    keys: [
      kp('INNER JOIN keeps only rows that have a match in both tables.', 'INNER JOIN hanya menyimpan baris yang punya pasangan di kedua tabel.', 'match', 'both', 'kedua', 'pasangan', 'cocok'),
      kp('LEFT JOIN keeps every row of the left table, with NULL where there is no match.', 'LEFT JOIN menyimpan semua baris tabel kiri, dengan NULL jika tidak ada pasangan.', 'null', 'all rows', 'every row', 'semua baris', 'left table', 'tabel kiri'),
      kp('A customer without orders appears only with LEFT JOIN.', 'Pelanggan tanpa pesanan hanya muncul dengan LEFT JOIN.', 'without order', 'no order', 'tanpa pesanan', 'belum pernah', 'never', 'alic'),
      kp('For the report use LEFT JOIN with COUNT(o.OrderID) and GROUP BY so such customers show 0.', 'Untuk laporan pakai LEFT JOIN dengan COUNT(o.OrderID) dan GROUP BY agar pelanggan itu bernilai 0.', 'count\\s*\\(\\s*o\\.', 'count\\(orderid\\)', 'count.*orderid', '\\b0\\b', 'zero', 'nol')
    ],
    model: ['INNER JOIN returns only the rows that have a matching partner in both tables. LEFT JOIN returns every row of the left table; when there is no match, the columns of the right table are NULL. In the sample data, Alice Williams has never ordered: Customers INNER JOIN Orders returns 8 rows and no Alice, while Customers LEFT JOIN Orders returns 9 rows, including Alice with OrderID NULL. For "every customer and how many orders they made", use the LEFT JOIN: SELECT c.FirstName, COUNT(o.OrderID) FROM Customers c LEFT JOIN Orders o ON c.CustomerID = o.CustomerID GROUP BY c.CustomerID, c.FirstName. COUNT(o.OrderID) skips the NULL, so Alice shows 0 instead of disappearing.',
      'INNER JOIN hanya mengembalikan baris yang punya pasangan di kedua tabel. LEFT JOIN mengembalikan semua baris tabel kiri; jika tidak ada pasangan, kolom tabel kanan bernilai NULL. Di data contoh, Alice Williams belum pernah memesan: Customers INNER JOIN Orders menghasilkan 8 baris tanpa Alice, sedangkan Customers LEFT JOIN Orders menghasilkan 9 baris, termasuk Alice dengan OrderID NULL. Untuk "setiap pelanggan dan berapa pesanan yang dibuatnya", gunakan LEFT JOIN: SELECT c.FirstName, COUNT(o.OrderID) FROM Customers c LEFT JOIN Orders o ON c.CustomerID = o.CustomerID GROUP BY c.CustomerID, c.FirstName. COUNT(o.OrderID) melewati NULL, sehingga Alice bernilai 0, bukan hilang.']
  });

  /* ---------- concurrency control ---------- */
  add({
    id: 'c_cc_conflict', kind: 'choice',
    q: ['Which pair of operations is a conflict?', 'Pasangan operasi mana yang berkonflik?'],
    options: [['R1(B) and R3(B)', 'R1(B) dan R3(B)'], ['W2(B) and R2(B)', 'W2(B) dan R2(B)'], ['R1(C) and W3(C)', 'R1(C) dan W3(C)'], ['W1(A) and W2(C)', 'W1(A) dan W2(C)']], answer: 2,
    explain: ['A conflict needs all three: different transactions, the same object, and at least one write. R1(C)–W3(C) meets all three. Two reads never conflict, one transaction never conflicts with itself, and A and C are different objects.',
      'Konflik butuh ketiganya: transaksi berbeda, objek sama, dan minimal satu write. R1(C)–W3(C) memenuhi semuanya. Dua read tidak pernah berkonflik, satu transaksi tidak berkonflik dengan dirinya sendiri, dan A dan C adalah objek berbeda.']
  });
  add({
    id: 'c_cc_graph', kind: 'choice',
    q: ['Schedule: R2(X) W1(X) W2(Y) R1(Y). What can you conclude?', 'Schedule: R2(X) W1(X) W2(Y) R1(Y). Apa kesimpulannya?'],
    options: [['Conflict serializable, same as T1 → T2', 'Conflict serializable, sama dengan T1 → T2'], ['Conflict serializable, same as T2 → T1', 'Conflict serializable, sama dengan T2 → T1'], ['Not serializable: there is a cycle', 'Tidak serializable: ada siklus'], ['Not serializable: there are no conflicts', 'Tidak serializable: tidak ada konflik']], answer: 1,
    explain: ['R2(X)–W1(X) and W2(Y)–R1(Y) both have T2 first, so the only edge is T2 → T1. No cycle: the schedule is equivalent to running T2, then T1.',
      'R2(X)–W1(X) dan W2(Y)–R1(Y) sama-sama T2 duluan, jadi satu-satunya panah adalah T2 → T1. Tidak ada siklus: schedule ini setara dengan menjalankan T2, lalu T1.']
  });
  add({
    id: 'c_cc_strict', kind: 'choice',
    q: ['What does Strict 2PL add to the basic two-phase locking rule?', 'Apa yang ditambahkan Strict 2PL pada aturan two-phase locking biasa?'],
    options: [['A transaction may not request two locks at the same time.', 'Transaksi tidak boleh meminta dua lock sekaligus.'], ['Every lock is held until the transaction commits or aborts.', 'Semua lock ditahan sampai transaksi commit atau abort.'], ['Only exclusive locks are used.', 'Hanya exclusive lock yang dipakai.'], ['Older transactions are always aborted first.', 'Transaksi yang lebih tua selalu dibatalkan dulu.']], answer: 1,
    explain: ['Releasing nothing before the end means no one can read a value that might still be rolled back, so cascading aborts cannot happen.', 'Karena tidak ada lock yang dilepas sebelum selesai, tidak ada yang bisa membaca nilai yang masih mungkin di-rollback, sehingga cascading abort tidak terjadi.']
  });
  add({
    id: 'c_cc_compat', kind: 'choice',
    q: ['T1 and T2 both hold an S lock on row 201. T3 asks for an X lock on row 201, and T4 asks for an X lock on row 305. What happens?', 'T1 dan T2 sama-sama memegang S lock pada baris 201. T3 meminta X lock pada baris 201, dan T4 meminta X lock pada baris 305. Apa yang terjadi?'],
    options: [['Both T3 and T4 wait.', 'T3 dan T4 sama-sama menunggu.'], ['T3 waits until T1 and T2 release their locks; T4 gets its lock at once.', 'T3 menunggu sampai T1 dan T2 melepas lock; T4 langsung mendapat lock.'], ['T3 gets its lock because S and X are compatible.', 'T3 mendapat lock karena S dan X kompatibel.'], ['T1 and T2 are aborted so T3 can continue.', 'T1 dan T2 dibatalkan agar T3 bisa lanjut.']], answer: 1,
    explain: ['X is incompatible with any other lock on the same object, so T3 waits for both readers. Locks are per object: row 305 is free, so T4 is not affected.', 'X tidak kompatibel dengan lock lain pada objek yang sama, jadi T3 menunggu kedua pembaca. Lock berlaku per objek: baris 305 bebas, jadi T4 tidak terpengaruh.']
  });
  add({
    id: 'c_cc_waitdie', kind: 'choice',
    q: ['TS(T3) = 10 and TS(T6) = 4. T3 asks for a lock that T6 holds. With Wait-Die, what happens?', 'TS(T3) = 10 dan TS(T6) = 4. T3 meminta lock yang dipegang T6. Dengan Wait-Die, apa yang terjadi?'],
    options: [['T3 waits.', 'T3 menunggu.'], ['T3 is aborted and restarted later with the same timestamp.', 'T3 dibatalkan dan diulang nanti dengan timestamp yang sama.'], ['T6 is aborted.', 'T6 dibatalkan.'], ['Both are aborted.', 'Keduanya dibatalkan.']], answer: 1,
    explain: ['A smaller timestamp means older. T3 (10) is younger than T6 (4), and in Wait-Die a younger requester "dies". It keeps its original timestamp, so it becomes relatively older over time and will eventually get through.',
      'Timestamp lebih kecil berarti lebih tua. T3 (10) lebih muda dari T6 (4), dan di Wait-Die peminta yang lebih muda "mati". Ia tetap memakai timestamp aslinya, sehingga lama-kelamaan relatif lebih tua dan akhirnya bisa lewat.']
  });
  add({
    id: 'c_cc_woundwait', kind: 'choice',
    q: ['TS(T2) = 3 and TS(T8) = 9. T2 asks for a lock that T8 holds. With Wound-Wait, what happens?', 'TS(T2) = 3 dan TS(T8) = 9. T2 meminta lock yang dipegang T8. Dengan Wound-Wait, apa yang terjadi?'],
    options: [['T2 waits for T8.', 'T2 menunggu T8.'], ['T2 is aborted.', 'T2 dibatalkan.'], ['T8 is aborted ("wounded") and T2 gets the lock.', 'T8 dibatalkan ("dilukai") dan T2 mendapat lock.'], ['Nothing: Wound-Wait only applies to S locks.', 'Tidak ada: Wound-Wait hanya untuk S lock.']], answer: 2,
    explain: ['T2 is older. In Wound-Wait an older requester takes the lock by aborting the younger holder; a younger requester would wait instead.', 'T2 lebih tua. Di Wound-Wait peminta yang lebih tua mengambil lock dengan membatalkan pemegang yang lebih muda; peminta yang lebih muda akan menunggu.']
  });
  add({
    id: 'c_cc_intention', kind: 'choice',
    q: ['A transaction updates the price of three products in the Products table. Which locks does it take on the table and on the three rows?', 'Sebuah transaksi mengubah harga tiga produk di tabel Products. Lock apa yang dipasang pada tabel dan pada tiga baris itu?'],
    options: [['X on the table only', 'X pada tabel saja'], ['IS on the table, S on the rows', 'IS pada tabel, S pada baris'], ['IX on the table, X on the rows', 'IX pada tabel, X pada baris'], ['SIX on the table, X on the rows', 'SIX pada tabel, X pada baris']], answer: 2,
    explain: ['Writing means X where the work happens (the rows) and IX on every level above. X on the whole table would block everyone else; SIX is only needed when the transaction also reads the whole table.',
      'Menulis berarti X di tempat kerja (baris) dan IX di semua level di atasnya. X pada seluruh tabel akan memblokir semua orang; SIX hanya diperlukan jika transaksi juga membaca seluruh tabel.']
  });
  add({
    id: 'c_cc_ts', kind: 'choice',
    q: ['Timestamp ordering: TS(T) = 7. Object Q has RTS(Q) = 9 and WTS(Q) = 4. T wants to write Q. What happens?', 'Timestamp ordering: TS(T) = 7. Objek Q memiliki RTS(Q) = 9 dan WTS(Q) = 4. T ingin menulis Q. Apa yang terjadi?'],
    options: [['The write is allowed and WTS(Q) becomes 7.', 'Write diizinkan dan WTS(Q) menjadi 7.'], ['The write is ignored (Thomas Write Rule).', 'Write diabaikan (Thomas Write Rule).'], ['T is aborted and restarted with a new timestamp.', 'T dibatalkan dan diulang dengan timestamp baru.'], ['T waits until the reader with timestamp 9 commits.', 'T menunggu sampai pembaca dengan timestamp 9 commit.']], answer: 2,
    explain: ['Check RTS first: 7 < 9, so a younger transaction has already read Q. It should have seen T’s value, so T’s write comes too late and T restarts.', 'Periksa RTS dulu: 7 < 9, jadi transaksi yang lebih muda sudah membaca Q. Seharusnya ia melihat nilai dari T, jadi write T terlambat dan T diulang.']
  });
  add({
    id: 'c_cc_thomas', kind: 'choice',
    q: ['TS(T) = 6. Object Q has RTS(Q) = 3 and WTS(Q) = 10. T wants to write Q. With the Thomas Write Rule, what happens?', 'TS(T) = 6. Objek Q memiliki RTS(Q) = 3 dan WTS(Q) = 10. T ingin menulis Q. Dengan Thomas Write Rule, apa yang terjadi?'],
    options: [['T is aborted.', 'T dibatalkan.'], ['The write is skipped and T continues.', 'Write dilewati dan T melanjutkan.'], ['The write happens and WTS(Q) becomes 6.', 'Write terjadi dan WTS(Q) menjadi 6.'], ['T waits for the writer with timestamp 10.', 'T menunggu penulis dengan timestamp 10.']], answer: 1,
    explain: ['6 ≥ RTS 3, so no younger transaction has read Q. But 6 < WTS 10: a younger write already exists and would overwrite T’s value in the serial order anyway, so T’s write is simply ignored.', '6 ≥ RTS 3, jadi belum ada transaksi lebih muda yang membaca Q. Tetapi 6 < WTS 10: sudah ada write yang lebih muda yang pada urutan serial akan menimpa nilai T, jadi write T cukup diabaikan.']
  });
  add({
    id: 'e_cc_why', kind: 'essay', size: 'short',
    q: ['Why does a database used by many people at once need concurrency control? Give one example of a problem that happens without it.', 'Mengapa database yang dipakai banyak orang sekaligus membutuhkan concurrency control? Berikan satu contoh masalah yang terjadi tanpanya.'],
    keys: [
      kp('Many transactions run at the same time and their operations interleave.', 'Banyak transaksi berjalan bersamaan dan operasinya saling berselang.', 'same time', 'at once', 'concurren', 'bersamaan', 'sekaligus', 'interleav', 'berselang'),
      kp('A concrete problem, e.g. lost update, dirty read or inconsistent read.', 'Masalah konkret, misalnya lost update, dirty read, atau pembacaan tidak konsisten.', 'lost update', 'dirty read', 'tertimpa', 'overwrit', 'non.?repeatable', 'phantom', 'cascad'),
      kp('The goal: the result must equal some serial (one-after-another) execution.', 'Tujuannya: hasil harus sama dengan suatu eksekusi serial (satu per satu).', 'serial', 'one after another', 'satu per satu', 'bergantian'),
      kp('It is done with locks or timestamps.', 'Dilakukan dengan lock atau timestamp.', 'lock', 'timestamp', 'kunci')
    ],
    model: ['Many users run transactions at the same time, and to stay fast the database interleaves their operations. Without rules the interleaving can produce results that no correct order would give. Example, a lost update: the stock of a product is 10; T1 sells 3 and T2 sells 2. Both read 10, T1 writes 7, then T2 writes 8, overwriting T1. The stock should be 5. Concurrency control (locks such as Strict 2PL, or timestamp ordering) only allows interleavings whose result is the same as some serial schedule, where the transactions run one after another.',
      'Banyak pengguna menjalankan transaksi bersamaan, dan agar cepat database membuat operasinya saling berselang. Tanpa aturan, urutan itu bisa menghasilkan hasil yang tidak mungkin muncul dari urutan yang benar. Contoh lost update: stok sebuah produk 10; T1 menjual 3 dan T2 menjual 2. Keduanya membaca 10, T1 menulis 7, lalu T2 menulis 8 sehingga tulisan T1 tertimpa. Stok seharusnya 5. Concurrency control (lock seperti Strict 2PL, atau timestamp ordering) hanya mengizinkan urutan yang hasilnya sama dengan suatu schedule serial, yaitu transaksi dijalankan satu per satu.']
  });
  add({
    id: 'e_cc_strict', kind: 'essay', size: 'short',
    q: ['Explain the difference between 2PL and Strict 2PL, and why Strict 2PL prevents cascading aborts.', 'Jelaskan perbedaan 2PL dan Strict 2PL, dan mengapa Strict 2PL mencegah cascading abort.'],
    keys: [
      kp('2PL: a growing phase, then a shrinking phase; no new lock after the first release.', '2PL: fase growing lalu shrinking; tidak ada lock baru setelah pelepasan pertama.', 'growing', 'shrinking', 'no new lock', 'tidak (boleh )?(ada )?(meminta )?lock baru', 'two.?phase', 'dua fase'),
      kp('Strict 2PL holds all locks until COMMIT/ABORT.', 'Strict 2PL menahan semua lock sampai COMMIT/ABORT.', 'until (the )?(end|commit)', 'sampai (akhir|commit|selesai)', 'hold', 'tahan'),
      kp('With 2PL another transaction can read uncommitted data (dirty read).', 'Dengan 2PL transaksi lain bisa membaca data yang belum di-commit (dirty read).', 'dirty', 'uncommitted', 'belum di.?commit'),
      kp('If the writer aborts, the reader must abort too (cascading abort); Strict 2PL prevents this.', 'Jika penulis abort, pembaca ikut abort (cascading abort); Strict 2PL mencegahnya.', 'cascad', 'ikut (dibatalkan|abort)', 'also abort')
    ],
    model: ['Under 2PL a transaction first only acquires locks (growing phase) and, once it releases any lock, it may not request a new one (shrinking phase); this guarantees conflict serializability. It may still release a lock before it commits. Strict 2PL adds one rule: hold every lock until the transaction ends with COMMIT or ABORT. With plain 2PL, T1 can write A, release its X lock, and T2 can read A before T1 commits: a dirty read. If T1 then aborts, T2 has used a value that never existed and must abort as well, a cascading abort. Under Strict 2PL T2 cannot read A until T1 has finished, so this chain cannot start.',
      'Pada 2PL transaksi awalnya hanya mengambil lock (fase growing) dan setelah melepas satu lock ia tidak boleh meminta lock baru (fase shrinking); ini menjamin conflict serializability. Namun lock masih boleh dilepas sebelum commit. Strict 2PL menambah satu aturan: tahan semua lock sampai transaksi berakhir dengan COMMIT atau ABORT. Dengan 2PL biasa, T1 bisa menulis A, melepas X lock-nya, lalu T2 membaca A sebelum T1 commit: dirty read. Jika T1 kemudian abort, T2 telah memakai nilai yang tidak pernah ada dan ikut dibatalkan, yaitu cascading abort. Dengan Strict 2PL T2 tidak bisa membaca A sampai T1 selesai, jadi rantai itu tidak bisa terjadi.']
  });
  add({
    id: 'e_cc_serial', kind: 'essay', size: 'long',
    q: ['What is a conflict serializable schedule, and how do you check whether a schedule is conflict serializable? Use the schedule R1(A) W2(A) R2(B) W1(B) to show the steps.', 'Apa yang dimaksud schedule conflict serializable, dan bagaimana cara memeriksa apakah sebuah schedule conflict serializable? Gunakan schedule R1(A) W2(A) R2(B) W1(B) untuk menunjukkan langkah-langkahnya.'],
    keys: [
      kp('Two operations conflict when they are from different transactions, on the same object, and at least one is a write.', 'Dua operasi berkonflik jika dari transaksi berbeda, pada objek sama, dan minimal satu write.', 'same object', 'objek (yang )?sama', 'at least one write', 'minimal satu write', 'different transaction', 'transaksi berbeda'),
      kp('Conflict serializable = conflict equivalent to a serial schedule (same order of every conflicting pair).', 'Conflict serializable = conflict equivalent dengan schedule serial (urutan semua pasangan konflik sama).', 'equivalent', 'setara', 'serial schedule', 'schedule serial'),
      kp('Draw a dependency (precedence) graph: an edge Ti → Tj when Ti’s operation comes first.', 'Gambar dependency (precedence) graph: panah Ti → Tj jika operasi Ti lebih dulu.', 'graph', 'graf', 'edge', 'panah', 'arrow'),
      kp('Serializable if and only if the graph has no cycle; the order is read from the graph.', 'Serializable jika dan hanya jika graph tidak punya siklus; urutannya dibaca dari graph.', 'cycle', 'siklus', 'acyclic'),
      kp('For the example: T1 → T2 (A) and T2 → T1 (B) form a cycle, so it is not serializable.', 'Untuk contoh: T1 → T2 (A) dan T2 → T1 (B) membentuk siklus, jadi tidak serializable.', 'not (conflict )?serializable', 'tidak (conflict )?serializable', 'bukan (conflict )?serializable')
    ],
    model: ['Two operations conflict when they belong to different transactions, use the same object, and at least one of them is a write; swapping such a pair can change the result. A schedule is conflict serializable when it is conflict equivalent to some serial schedule: it contains the same operations and every conflicting pair is in the same order as in that serial schedule. To check it, list every conflicting pair, draw a dependency (precedence) graph with one node per transaction and an edge Ti → Tj when Ti’s operation comes first, and look for a cycle. The schedule is conflict serializable if and only if the graph is acyclic; the serial order is found by repeatedly taking a transaction with no incoming edge. Example R1(A) W2(A) R2(B) W1(B): on A, R1(A)–W2(A) gives T1 → T2; on B, R2(B)–W1(B) gives T2 → T1. The two edges form a cycle, so the schedule is not conflict serializable.',
      'Dua operasi berkonflik jika berasal dari transaksi berbeda, memakai objek yang sama, dan minimal satu di antaranya write; menukar pasangan seperti itu bisa mengubah hasil. Sebuah schedule conflict serializable jika conflict equivalent (setara) dengan suatu schedule serial: operasinya sama dan setiap pasangan konflik urutannya sama dengan schedule serial tersebut. Cara memeriksanya: daftar semua pasangan konflik, gambar dependency (precedence) graph dengan satu node per transaksi dan panah Ti → Tj jika operasi Ti lebih dulu, lalu cari siklus. Schedule conflict serializable jika dan hanya jika graph tidak punya siklus (acyclic); urutan serialnya didapat dengan terus mengambil transaksi tanpa panah masuk. Contoh R1(A) W2(A) R2(B) W1(B): pada A, R1(A)–W2(A) memberi T1 → T2; pada B, R2(B)–W1(B) memberi T2 → T1. Kedua panah membentuk siklus, jadi schedule ini tidak conflict serializable.']
  });
  add({
    id: 'e_cc_deadlock', kind: 'essay', size: 'long',
    q: ['Two transactions each hold a lock the other one needs, and both wait forever. Explain what this situation is called and compare the two ways a database can deal with it: prevention (Wait-Die, Wound-Wait) and detection. Which one is usually preferred, and why?', 'Dua transaksi masing-masing memegang lock yang dibutuhkan yang lain, dan keduanya menunggu selamanya. Jelaskan nama situasi ini dan bandingkan dua cara database menanganinya: prevention (Wait-Die, Wound-Wait) dan detection. Mana yang biasanya dipilih, dan mengapa?'],
    keys: [
      kp('It is a deadlock: a cycle of transactions waiting for each other’s locks.', 'Ini deadlock: siklus transaksi yang saling menunggu lock.', 'deadlock'),
      kp('Prevention uses timestamps (older = higher priority) so a cycle can never form.', 'Prevention memakai timestamp (lebih tua = prioritas lebih tinggi) sehingga siklus tidak pernah terbentuk.', 'timestamp', 'older', 'tua', 'priorit'),
      kp('Wait-Die: an older requester waits, a younger one aborts. Wound-Wait: an older requester aborts the younger holder, a younger one waits.', 'Wait-Die: peminta tua menunggu, yang muda abort. Wound-Wait: peminta tua membatalkan pemegang muda, yang muda menunggu.', 'wait.?die', 'wound'),
      kp('Detection builds a waits-for graph and aborts one transaction in a cycle (or uses time-outs).', 'Detection membuat waits-for graph dan membatalkan satu transaksi dalam siklus (atau memakai time-out).', 'waits.?for', 'time.?out', 'graph', 'graf'),
      kp('Detection is usually preferred because deadlocks are rare; prevention may abort transactions that would not deadlock.', 'Detection biasanya dipilih karena deadlock jarang; prevention bisa membatalkan transaksi yang sebenarnya tidak deadlock.', 'rare', 'jarang', 'too many', 'terlalu banyak', 'unnecessar', 'tidak perlu')
    ],
    model: ['This is a deadlock: a cycle of transactions in which each one waits for a lock held by the next. Prevention gives every transaction a timestamp when it starts; an older transaction (smaller timestamp) has priority, and the rules make a cycle impossible. In Wait-Die an older requester waits and a younger requester aborts (dies). In Wound-Wait an older requester aborts the younger holder (wounds it) and a younger requester waits. A restarted transaction keeps its original timestamp, so it is not starved. Detection lets transactions wait, keeps a waits-for graph (edge Ti → Tj when Ti waits for Tj), checks it periodically for a cycle, and aborts one transaction in the cycle; a simpler variant aborts a transaction that has waited longer than a time-out. Detection is usually preferred: deadlocks are rare, while prevention may abort many transactions that would never have deadlocked. MariaDB InnoDB, for example, detects deadlocks and rolls back one of the transactions.',
      'Ini adalah deadlock: siklus transaksi yang masing-masing menunggu lock yang dipegang transaksi berikutnya. Prevention memberi setiap transaksi timestamp saat mulai; transaksi yang lebih tua (timestamp lebih kecil) punya prioritas, dan aturannya membuat siklus tidak mungkin terbentuk. Pada Wait-Die peminta yang lebih tua menunggu dan peminta yang lebih muda abort (mati). Pada Wound-Wait peminta yang lebih tua membatalkan pemegang yang lebih muda (melukainya) dan peminta yang lebih muda menunggu. Transaksi yang diulang tetap memakai timestamp aslinya, jadi tidak kelaparan. Detection membiarkan transaksi menunggu, menyimpan waits-for graph (panah Ti → Tj jika Ti menunggu Tj), memeriksanya berkala untuk mencari siklus, lalu membatalkan satu transaksi dalam siklus; versi sederhananya membatalkan transaksi yang menunggu lebih lama dari time-out. Detection biasanya dipilih: deadlock jarang terjadi, sedangkan prevention bisa membatalkan terlalu banyak transaksi yang sebenarnya tidak akan deadlock. MariaDB InnoDB, misalnya, mendeteksi deadlock dan me-rollback salah satu transaksinya.']
  });

  /* ======================= topics ======================= */
  const P = (en, id) => ({ t: 'p', text: [en, id] });
  const H = (en, id) => ({ t: 'h', text: [en, id] });
  const TIP = (en, id) => ({ t: 'tip', text: [en, id] });
  const LIST = (...items) => ({ t: 'list', items });
  const RUN = (data, sql, en, id) => ({ t: 'run', data, sql, note: en ? [en, id] : null });
  const CODE = (code, en, id) => ({ t: 'code', code, note: en ? [en, id] : null });
  const TABLE = (head, rows) => ({ t: 'table', head, rows });

  const topics = [
    {
      id: 'joins', name: ['Complex Joins', 'Complex Join'], data: ['company', 'store'],
      tagline: ['Combine three or more tables, join a table to itself, keep rows that have no match.', 'Gabungkan tiga tabel atau lebih, JOIN tabel dengan dirinya sendiri, simpan baris tanpa pasangan.'],
      blocks: [
        P('A well-designed database splits data over several tables so nothing is stored twice: an order only stores the **CustomerID**, not the customer’s name. A **join** puts the related rows back side by side. The rows are matched with a condition in `ON`, almost always *foreign key = primary key*.',
          'Database yang dirancang baik memecah data ke beberapa tabel agar tidak ada yang disimpan dua kali: pesanan hanya menyimpan **CustomerID**, bukan nama pelanggan. **JOIN** menyandingkan kembali baris-baris yang berhubungan. Baris dicocokkan dengan kondisi di `ON`, hampir selalu *foreign key = primary key*.'),
        { t: 'viz', kind: 'join', data: 'store',
          left: { table: 'Customers', alias: 'c', cols: ['CustomerID', 'FirstName'], key: 'CustomerID' },
          right: { table: 'Orders', alias: 'o', cols: ['OrderID', 'CustomerID', 'TotalAmount'], key: 'CustomerID' },
          modes: [
            { name: 'INNER JOIN', sql: 'SELECT c.CustomerID, c.FirstName, o.OrderID, o.TotalAmount\nFROM Customers c\nINNER JOIN Orders o ON c.CustomerID = o.CustomerID;',
              note: ['Only pairs that match. Alice has no order, so Alice is gone.', 'Hanya pasangan yang cocok. Alice tidak punya pesanan, jadi Alice hilang.'] },
            { name: 'LEFT JOIN', sql: 'SELECT c.CustomerID, c.FirstName, o.OrderID, o.TotalAmount\nFROM Customers c\nLEFT JOIN Orders o ON c.CustomerID = o.CustomerID;',
              note: ['Every row of the left table stays. Alice gets NULL for the order columns.', 'Semua baris tabel kiri tetap ada. Alice mendapat NULL di kolom pesanan.'] }
          ] },
        H('The kinds of join', 'Jenis-jenis JOIN'),
        TABLE([['Join', 'JOIN'], ['Keeps', 'Yang disimpan'], ['Typical use', 'Kegunaan umum']], [
          [['INNER JOIN (or JOIN)', 'INNER JOIN (atau JOIN)'], ['Only rows with a match on both sides', 'Hanya baris yang punya pasangan di kedua sisi'], ['Orders with their customer’s name', 'Pesanan beserta nama pelanggan']],
          [['LEFT JOIN', 'LEFT JOIN'], ['All rows of the left table, NULL where the right has no match', 'Semua baris tabel kiri, NULL jika kanan tidak punya pasangan'], ['Every customer, also those without orders', 'Semua pelanggan, juga yang belum memesan']],
          [['RIGHT JOIN', 'RIGHT JOIN'], ['All rows of the right table', 'Semua baris tabel kanan'], ['Same as LEFT JOIN with the tables swapped', 'Sama dengan LEFT JOIN dengan tabel ditukar']],
          [['CROSS JOIN', 'CROSS JOIN'], ['Every left row with every right row', 'Setiap baris kiri dengan setiap baris kanan'], ['All combinations; also what you get by forgetting ON', 'Semua kombinasi; juga yang terjadi jika lupa ON']],
          [['Self join', 'Self join'], ['A table joined to itself under two aliases', 'Tabel di-JOIN dengan dirinya sendiri memakai dua alias'], ['Employee and their supervisor', 'Karyawan dan supervisornya']]
        ]),
        H('Joining three or more tables', 'JOIN tiga tabel atau lebih'),
        P('Add one `JOIN … ON …` per extra table. Follow the relationships like a path: each new table must connect to one that is already in the query. When two tables have a column with the same name, prefix it with the alias (`w.Hours`, `p.Pname`).',
          'Tambahkan satu `JOIN … ON …` untuk setiap tabel tambahan. Ikuti relasinya seperti jalur: setiap tabel baru harus terhubung ke tabel yang sudah ada di query. Jika dua tabel punya kolom dengan nama sama, beri awalan alias (`w.Hours`, `p.Pname`).'),
        { t: 'viz', kind: 'path', steps: [['Employee', 'e.Ssn = w.Essn'], ['Works_On', 'w.Pno = p.Pnumber'], ['Project', 'p.Dnum = d.Dnumber'], ['Department', '']] },
        RUN('company', "SELECT CONCAT(e.Fname, ' ', e.Lname) AS Employee, p.Pname AS Project, d.Dname AS Department, w.Hours\nFROM Employee e\nJOIN Works_On w ON e.Ssn = w.Essn\nJOIN Project p ON w.Pno = p.Pnumber\nJOIN Department d ON p.Dnum = d.Dnumber\nWHERE w.Hours >= 20\nORDER BY w.Hours DESC;",
          'Four tables, three joins. Works_On is a bridge table: it links employees and projects (many-to-many).', 'Empat tabel, tiga JOIN. Works_On adalah tabel penghubung: menghubungkan karyawan dan proyek (many-to-many).'),
        H('Self join: a table joined to itself', 'Self join: tabel di-JOIN dengan dirinya sendiri'),
        P('`Employee.Super_ssn` points to the `Ssn` of another row in the **same** table. To show both names, read the table twice and give each copy its own alias: `e` for the employee and `s` for the supervisor.',
          '`Employee.Super_ssn` menunjuk ke `Ssn` baris lain di tabel yang **sama**. Untuk menampilkan kedua nama, baca tabel dua kali dan beri setiap salinan alias sendiri: `e` untuk karyawan dan `s` untuk supervisor.'),
        { t: 'viz', kind: 'join', data: 'company',
          left: { table: 'Employee', alias: 'e', label: ['e (employee)', 'e (karyawan)'], cols: ['Fname', 'Super_ssn'], key: 'Super_ssn' },
          right: { table: 'Employee', alias: 's', label: ['s (supervisor)', 's (supervisor)'], cols: ['Ssn', 'Fname'], key: 'Ssn' },
          modes: [{ name: 'LEFT JOIN', sql: "SELECT e.Fname AS Employee, s.Fname AS Supervisor\nFROM Employee e\nLEFT JOIN Employee s ON e.Super_ssn = s.Ssn;",
            note: ['James has no supervisor (Super_ssn is NULL); LEFT JOIN keeps him with NULL.', 'James tidak punya supervisor (Super_ssn NULL); LEFT JOIN tetap menampilkannya dengan NULL.'] }] },
        H('One table in two roles', 'Satu tabel dengan dua peran'),
        P('The manager of a department is also an employee. To show an employee next to the manager of their department, Employee is joined twice: once as the worker and once as the manager, with Department in between.',
          'Manajer departemen juga seorang karyawan. Untuk menampilkan karyawan di samping manajer departemennya, Employee di-JOIN dua kali: sebagai pekerja dan sebagai manajer, dengan Department di tengah.'),
        RUN('company', "SELECT CONCAT(e.Fname, ' ', e.Lname) AS Employee, d.Dname AS Department, CONCAT(m.Fname, ' ', m.Lname) AS Manager\nFROM Employee e\nJOIN Department d ON e.Dno = d.Dnumber\nJOIN Employee m ON d.Mgr_ssn = m.Ssn\nORDER BY Department, Employee;"),
        H('Finding rows without a match', 'Mencari baris tanpa pasangan'),
        P('A LEFT JOIN gives NULL on the right side when there is no partner. Keeping only those rows answers "which … have no …" questions.',
          'LEFT JOIN memberi NULL di sisi kanan jika tidak ada pasangan. Menyimpan baris itu saja menjawab pertanyaan "mana yang tidak punya …".'),
        RUN('company', "SELECT e.Fname, e.Lname\nFROM Employee e\nLEFT JOIN Dependent d ON e.Ssn = d.Essn\nWHERE d.Essn IS NULL;", 'Employees without dependents.', 'Karyawan tanpa tanggungan.'),
        TIP('Common mistakes: (1) forgetting `ON` gives every combination of rows; (2) a column found in two tables without an alias gives "ambiguous column"; (3) a `WHERE` condition on the right table of a LEFT JOIN removes the NULL rows again; put that condition in `ON` instead.',
          'Kesalahan umum: (1) lupa `ON` menghasilkan semua kombinasi baris; (2) kolom yang ada di dua tabel tanpa alias menghasilkan "ambiguous column"; (3) kondisi `WHERE` pada tabel kanan LEFT JOIN membuang lagi baris NULL; taruh kondisi itu di `ON`.')
      ],
      exercises: ['c_left_rows', 'q_join_houston', 'q_join_super', 'c_left_where', 'q_join_cust', 'e_inner_left']
    },
    {
      id: 'aggregate', name: ['Aggregate Functions', 'Fungsi Agregat'], data: ['company', 'store'],
      tagline: ['Summarise many rows into totals, counts and averages, per group.', 'Ringkas banyak baris menjadi total, jumlah, dan rata-rata, per grup.'],
      blocks: [
        P('An **aggregate function** reads many rows and returns one value. Without `GROUP BY` the whole table is one group, so you get one result row.',
          '**Fungsi agregat** membaca banyak baris dan mengembalikan satu nilai. Tanpa `GROUP BY` seluruh tabel adalah satu grup, jadi hasilnya satu baris.'),
        TABLE([['Function', 'Fungsi'], ['Returns', 'Hasil'], ['NULL values', 'Nilai NULL']], [
          [['COUNT(*)', 'COUNT(*)'], ['Number of rows', 'Jumlah baris'], ['Counted', 'Dihitung']],
          [['COUNT(column)', 'COUNT(kolom)'], ['Number of non-NULL values', 'Jumlah nilai yang bukan NULL'], ['Skipped', 'Dilewati']],
          [['COUNT(DISTINCT column)', 'COUNT(DISTINCT kolom)'], ['Number of different values', 'Jumlah nilai yang berbeda'], ['Skipped', 'Dilewati']],
          [['SUM / AVG', 'SUM / AVG'], ['Total / average', 'Total / rata-rata'], ['Skipped (AVG divides by the non-NULL count)', 'Dilewati (AVG dibagi jumlah yang bukan NULL)']],
          [['MIN / MAX', 'MIN / MAX'], ['Smallest / largest', 'Terkecil / terbesar'], ['Skipped', 'Dilewati']]
        ]),
        RUN('company', 'SELECT COUNT(*) AS AllRows, COUNT(Hours) AS WithHours, SUM(Hours) AS Total, AVG(Hours) AS Average, MIN(Hours) AS Lowest, MAX(Hours) AS Highest\nFROM Works_On;',
          'One row of Works_On has Hours NULL: COUNT(*) is 16 but COUNT(Hours) is 15.', 'Satu baris Works_On punya Hours NULL: COUNT(*) bernilai 16 tetapi COUNT(Hours) 15.'),
        H('GROUP BY: one result row per group', 'GROUP BY: satu baris hasil per grup'),
        P('`GROUP BY` puts rows with the same value into one bucket, then the aggregate is calculated once per bucket. Every column in `SELECT` must either be in `GROUP BY` or be inside an aggregate.',
          '`GROUP BY` memasukkan baris dengan nilai sama ke satu kelompok, lalu agregat dihitung sekali per kelompok. Setiap kolom di `SELECT` harus ada di `GROUP BY` atau berada di dalam agregat.'),
        { t: 'viz', kind: 'group', data: 'company',
          rows: 'SELECT d.Dname AS Department, e.Fname, e.Salary FROM Employee e JOIN Department d ON e.Dno = d.Dnumber ORDER BY d.Dname, e.Fname',
          result: 'SELECT d.Dname AS Department, COUNT(*) AS Employees, SUM(e.Salary) AS TotalSalary FROM Employee e JOIN Department d ON e.Dno = d.Dnumber GROUP BY d.Dname ORDER BY d.Dname',
          sql: 'SELECT d.Dname AS Department, COUNT(*) AS Employees, SUM(e.Salary) AS TotalSalary\nFROM Employee e\nJOIN Department d ON e.Dno = d.Dnumber\nGROUP BY d.Dname;' },
        H('HAVING: filtering groups', 'HAVING: menyaring grup'),
        P('`WHERE` filters **rows** before they are grouped, so it cannot use `SUM` or `COUNT`. `HAVING` filters **groups** after they are calculated. The diagram follows one query through the order in which the database actually processes it.',
          '`WHERE` menyaring **baris** sebelum dikelompokkan, jadi tidak bisa memakai `SUM` atau `COUNT`. `HAVING` menyaring **grup** setelah dihitung. Diagram mengikuti satu query sesuai urutan database memprosesnya.'),
        { t: 'viz', kind: 'pipeline', data: 'company',
          sql: "SELECT d.Dname, COUNT(*) AS Men\nFROM Employee e JOIN Department d ON e.Dno = d.Dnumber\nWHERE e.Sex = 'M'\nGROUP BY d.Dname\nHAVING COUNT(*) >= 2\nORDER BY d.Dname;",
          steps: [
            { clause: 'FROM … JOIN', text: ['All employee rows with their department', 'Semua baris karyawan beserta departemennya'], count: 'SELECT COUNT(*) FROM Employee e JOIN Department d ON e.Dno = d.Dnumber', unit: 'rows' },
            { clause: 'WHERE', text: ["Keep rows with Sex = 'M'", "Simpan baris dengan Sex = 'M'"], count: "SELECT COUNT(*) FROM Employee e JOIN Department d ON e.Dno = d.Dnumber WHERE e.Sex = 'M'", unit: 'rows' },
            { clause: 'GROUP BY', text: ['One bucket per department', 'Satu kelompok per departemen'], count: "SELECT COUNT(*) FROM (SELECT d.Dname FROM Employee e JOIN Department d ON e.Dno = d.Dnumber WHERE e.Sex = 'M' GROUP BY d.Dname) AS x", unit: 'groups' },
            { clause: 'HAVING', text: ['Keep groups with at least 2 rows', 'Simpan grup dengan minimal 2 baris'], count: "SELECT COUNT(*) FROM (SELECT d.Dname FROM Employee e JOIN Department d ON e.Dno = d.Dnumber WHERE e.Sex = 'M' GROUP BY d.Dname HAVING COUNT(*) >= 2) AS x", unit: 'groups' },
            { clause: 'SELECT', text: ['Calculate the output columns', 'Hitung kolom output'], count: null },
            { clause: 'ORDER BY', text: ['Sort the result', 'Urutkan hasil'], count: null }
          ] },
        TIP('Because `SELECT` runs after `WHERE`, an alias made in `SELECT` cannot be used in `WHERE`. `ORDER BY` runs last, so it can use the alias.',
          'Karena `SELECT` dijalankan setelah `WHERE`, alias yang dibuat di `SELECT` tidak bisa dipakai di `WHERE`. `ORDER BY` dijalankan terakhir, jadi bisa memakai alias.'),
        H('Aggregating across joins', 'Agregat setelah JOIN'),
        RUN('store', 'SELECT c.FirstName, c.LastName, COUNT(o.OrderID) AS Orders, SUM(o.TotalAmount) AS TotalSpent\nFROM Customers c\nJOIN Orders o ON c.CustomerID = o.CustomerID\nGROUP BY c.CustomerID, c.FirstName, c.LastName\nORDER BY TotalSpent DESC;',
          'Grouping by the key (CustomerID) as well as the names keeps two customers with the same name apart.', 'Mengelompokkan dengan key (CustomerID) beserta nama menjaga dua pelanggan dengan nama sama tetap terpisah.'),
        TIP('Watch out for double counting: joining a table with several matches per row repeats that row, so `COUNT(*)` grows. Use `COUNT(DISTINCT key)` when you want to count each item once.',
          'Hati-hati menghitung ganda: JOIN dengan tabel yang punya beberapa pasangan per baris akan mengulang baris itu, sehingga `COUNT(*)` membesar. Pakai `COUNT(DISTINCT key)` untuk menghitung setiap item sekali.')
      ],
      exercises: ['c_count_null', 'q_agg_dept', 'c_having', 'q_agg_product', 'q_agg_date', 'q_agg_customer', 'e_where_having']
    },
    {
      id: 'subquery', name: ['Subqueries', 'Subquery'], data: ['company', 'store'],
      tagline: ['Use the result of one query inside another: a value, a list, a table, or a row-by-row check.', 'Pakai hasil satu query di dalam query lain: sebuah nilai, daftar, tabel, atau pengecekan per baris.'],
      blocks: [
        P('A **subquery** is a `SELECT` written inside another statement, between brackets. The inner query answers a helper question ("what is the average salary?") and the outer query uses that answer.',
          '**Subquery** adalah `SELECT` yang ditulis di dalam perintah lain, di antara kurung. Query dalam menjawab pertanyaan bantu ("berapa rata-rata gaji?") dan query luar memakai jawabannya.'),
        TABLE([['Kind', 'Jenis'], ['Returns', 'Hasil'], ['Used with', 'Dipakai dengan']], [
          [['Scalar', 'Skalar'], ['One value', 'Satu nilai'], ['=, <, >, in SELECT', '=, <, >, di SELECT']],
          [['Multi-row', 'Banyak baris'], ['A list of values', 'Daftar nilai'], ['IN, NOT IN, ANY, ALL', 'IN, NOT IN, ANY, ALL']],
          [['Derived table', 'Tabel turunan'], ['A whole table', 'Satu tabel utuh'], ['FROM (…) AS alias', 'FROM (…) AS alias']],
          [['Correlated', 'Berkorelasi'], ['Depends on the current outer row', 'Bergantung pada baris luar saat ini'], ['EXISTS, or a comparison per row', 'EXISTS, atau perbandingan per baris']]
        ]),
        H('Scalar subquery: one value', 'Subquery skalar: satu nilai'),
        { t: 'viz', kind: 'subquery', data: 'company',
          inner: 'SELECT AVG(Salary) FROM Employee',
          outer: 'SELECT Fname, Lname, Salary\nFROM Employee\nWHERE Salary > {value};',
          final: 'SELECT Fname, Lname, Salary FROM Employee WHERE Salary > (SELECT AVG(Salary) FROM Employee)' },
        H('Multi-row subquery: a list', 'Subquery banyak baris: sebuah daftar'),
        { t: 'viz', kind: 'subquery', data: 'company',
          inner: 'SELECT DISTINCT Essn FROM Dependent',
          outer: 'SELECT Fname, Lname\nFROM Employee\nWHERE Ssn IN ({value});',
          final: 'SELECT Fname, Lname FROM Employee WHERE Ssn IN (SELECT Essn FROM Dependent)' },
        TIP('`NOT IN` and NULL do not mix. If the list contains a NULL, `x NOT IN (…)` is never true and the query returns nothing. Filter NULLs inside the subquery or use `NOT EXISTS`.',
          '`NOT IN` dan NULL tidak cocok. Jika daftar berisi NULL, `x NOT IN (…)` tidak pernah benar dan query tidak mengembalikan apa pun. Saring NULL di dalam subquery atau pakai `NOT EXISTS`.'),
        RUN('company', 'SELECT Fname FROM Employee\nWHERE Ssn NOT IN (SELECT Super_ssn FROM Employee);', 'No rows: one Super_ssn is NULL.', 'Tidak ada baris: satu Super_ssn bernilai NULL.'),
        RUN('company', 'SELECT Fname FROM Employee\nWHERE Ssn NOT IN (SELECT Super_ssn FROM Employee WHERE Super_ssn IS NOT NULL);', 'With the NULL removed: employees who supervise nobody.', 'Setelah NULL dibuang: karyawan yang tidak menyupervisi siapa pun.'),
        H('Correlated subquery: checked row by row', 'Subquery berkorelasi: diperiksa per baris'),
        P('A **correlated** subquery refers to a column of the outer query (`e.Dno` below). It cannot run on its own; the database evaluates it again for every outer row. Here each employee is compared with the average of **their own** department.',
          'Subquery **berkorelasi** merujuk kolom query luar (`e.Dno` di bawah). Tidak bisa dijalankan sendiri; database mengevaluasinya ulang untuk setiap baris luar. Di sini setiap karyawan dibandingkan dengan rata-rata departemen **miliknya sendiri**.'),
        { t: 'viz', kind: 'trace', data: 'company',
          sql: 'SELECT Fname, Dno, Salary FROM Employee e\nWHERE Salary > (SELECT AVG(Salary) FROM Employee e2 WHERE e2.Dno = e.Dno);',
          trace: "SELECT e.Fname, e.Dno, e.Salary, (SELECT AVG(Salary) FROM Employee e2 WHERE e2.Dno = e.Dno) AS DeptAverage, CASE WHEN e.Salary > (SELECT AVG(Salary) FROM Employee e2 WHERE e2.Dno = e.Dno) THEN 'kept' ELSE 'dropped' END AS Result FROM Employee e ORDER BY e.Dno, e.Fname" },
        H('EXISTS and NOT EXISTS', 'EXISTS dan NOT EXISTS'),
        P('`EXISTS (subquery)` is true as soon as the subquery returns at least one row; the selected columns do not matter, so `SELECT 1` is common. `NOT EXISTS` is the safe way to find rows without a partner.',
          '`EXISTS (subquery)` bernilai benar begitu subquery mengembalikan minimal satu baris; kolom yang dipilih tidak penting, jadi `SELECT 1` umum dipakai. `NOT EXISTS` adalah cara aman mencari baris tanpa pasangan.'),
        RUN('store', 'SELECT FirstName, LastName\nFROM Customers c\nWHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID);', 'Customers who have never ordered.', 'Pelanggan yang belum pernah memesan.'),
        H('Derived table: a subquery in FROM', 'Tabel turunan: subquery di FROM'),
        P('A subquery in `FROM` acts as a temporary table and **must have an alias**. It is the way to aggregate twice, for example the average of totals.',
          'Subquery di `FROM` berperan sebagai tabel sementara dan **wajib punya alias**. Ini cara melakukan agregat dua kali, misalnya rata-rata dari total.'),
        RUN('store', 'SELECT AVG(x.Total) AS AverageCustomerTotal\nFROM (SELECT CustomerID, SUM(TotalAmount) AS Total\n      FROM Orders\n      GROUP BY CustomerID) AS x;')
      ],
      exercises: ['c_correlated', 'q_sub_price', 'q_sub_research', 'c_not_in_null', 'q_sub_maxdept', 'q_sub_total', 'q_sub_expensive', 'e_correlated']
    },
    {
      id: 'procedure', name: ['Stored Procedures', 'Stored Procedure'], data: ['store'],
      tagline: ['Save a named sequence of statements in the database and run it with CALL.', 'Simpan rangkaian perintah bernama di database dan jalankan dengan CALL.'],
      blocks: [
        P('A **stored procedure** is a named block of SQL kept inside the database. Instead of sending the same statements from the application every time, you send one short `CALL`. A procedure can take parameters, run several statements, return result sets, change data, and control transactions.',
          '**Stored procedure** adalah blok SQL bernama yang disimpan di dalam database. Daripada mengirim perintah yang sama dari aplikasi setiap kali, cukup kirim satu `CALL` singkat. Procedure bisa menerima parameter, menjalankan beberapa perintah, mengembalikan result set, mengubah data, dan mengatur transaksi.'),
        { t: 'viz', kind: 'call', mode: 'procedure' },
        H('Creating and calling a procedure', 'Membuat dan memanggil procedure'),
        CODE('DELIMITER $$\nCREATE PROCEDURE ShowOrders(IN pCustomerID INT)\nBEGIN\n  SELECT o.OrderID, p.ProductName, o.Quantity, o.TotalAmount\n  FROM Orders o\n  JOIN Products p ON o.ProductID = p.ProductID\n  WHERE o.CustomerID = pCustomerID;\nEND$$\nDELIMITER ;'),
        P('The body uses `;` between statements, but `;` also ends the `CREATE` statement for the client. `DELIMITER $$` temporarily changes the end marker, so the whole procedure is sent as one statement, then `DELIMITER ;` switches back.',
          'Body memakai `;` di antara perintah, tetapi `;` juga mengakhiri perintah `CREATE` bagi client. `DELIMITER $$` sementara mengganti penanda akhir, sehingga seluruh procedure dikirim sebagai satu perintah, lalu `DELIMITER ;` mengembalikannya.'),
        { t: 'callrun', data: 'store', call: 'CALL ShowOrders(1);', sql: 'SELECT o.OrderID, p.ProductName, o.Quantity, o.TotalAmount FROM Orders o JOIN Products p ON o.ProductID = p.ProductID WHERE o.CustomerID = 1' },
        H('Parameters: IN, OUT, INOUT', 'Parameter: IN, OUT, INOUT'),
        TABLE([['Mode', 'Mode'], ['Direction', 'Arah'], ['Example', 'Contoh']], [
          [['IN (default)', 'IN (default)'], ['Value goes into the procedure', 'Nilai masuk ke procedure'], ['IN pCustomerID INT', 'IN pCustomerID INT']],
          [['OUT', 'OUT'], ['Procedure writes a value back to the caller', 'Procedure menulis nilai kembali ke pemanggil'], ['OUT pTotal INT', 'OUT pTotal INT']],
          [['INOUT', 'INOUT'], ['Goes in, can be changed, comes back', 'Masuk, bisa diubah, lalu kembali'], ['INOUT pCounter INT', 'INOUT pCounter INT']]
        ]),
        CODE('DELIMITER $$\nCREATE PROCEDURE CountOrders(IN pCustomer INT, OUT pTotal INT)\nBEGIN\n  SELECT COUNT(*) INTO pTotal\n  FROM Orders\n  WHERE CustomerID = pCustomer;\nEND$$\nDELIMITER ;'),
        { t: 'callrun', data: 'store', call: 'CALL CountOrders(2, @n);\nSELECT @n;', sql: 'SELECT COUNT(*) AS `@n` FROM Orders WHERE CustomerID = 2',
          note: ['@n is a user variable: it needs no declaration and keeps its value in the session.', '@n adalah variabel pengguna: tidak perlu dideklarasikan dan nilainya tersimpan selama sesi.'] },
        H('Logic inside a procedure', 'Logika di dalam procedure'),
        LIST(['`DECLARE name TYPE [DEFAULT value];` creates a local variable (at the top of BEGIN).', '`DECLARE nama TIPE [DEFAULT nilai];` membuat variabel lokal (di awal BEGIN).'],
          ['`SET name = expression;` and `SELECT … INTO name` give it a value.', '`SET nama = ekspresi;` dan `SELECT … INTO nama` memberi nilai.'],
          ['`IF … THEN … ELSEIF … ELSE … END IF;` chooses a branch.', '`IF … THEN … ELSEIF … ELSE … END IF;` memilih cabang.'],
          ['`WHILE condition DO … END WHILE;` repeats.', '`WHILE kondisi DO … END WHILE;` mengulang.'],
          ['`SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'…\';` stops with an error.', '`SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'…\';` berhenti dengan error.']),
        CODE("DELIMITER $$\nCREATE PROCEDURE PlaceOrder(IN pCustomer INT, IN pProduct INT, IN pQty INT)\nBEGIN\n  DECLARE vStock INT;\n  DECLARE vPrice DECIMAL(10,2);\n\n  START TRANSACTION;\n  SELECT Quantity, Price INTO vStock, vPrice\n  FROM Products WHERE ProductID = pProduct FOR UPDATE;\n\n  IF vStock < pQty THEN\n    ROLLBACK;\n    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock';\n  END IF;\n\n  INSERT INTO Orders (CustomerID, ProductID, OrderDate, Quantity, TotalAmount)\n  VALUES (pCustomer, pProduct, CURDATE(), pQty, pQty * vPrice);\n  UPDATE Products SET Quantity = Quantity - pQty WHERE ProductID = pProduct;\n  COMMIT;\nEND$$\nDELIMITER ;",
          'A business operation in one place: check stock, insert the order, reduce the stock, all inside one transaction.', 'Satu operasi bisnis di satu tempat: cek stok, tambah pesanan, kurangi stok, semuanya dalam satu transaksi.'),
        H('Why use procedures', 'Mengapa memakai procedure'),
        LIST(['**Reuse and consistency**: the rule lives in one place for every application.', '**Dipakai ulang dan konsisten**: aturan ada di satu tempat untuk semua aplikasi.'],
          ['**Less network traffic**: one CALL instead of many statements.', '**Lalu lintas jaringan lebih sedikit**: satu CALL, bukan banyak perintah.'],
          ['**Security**: users can be allowed to EXECUTE the procedure without direct access to the tables.', '**Keamanan**: pengguna bisa diberi hak EXECUTE procedure tanpa akses langsung ke tabel.'],
          ['**Downsides**: harder to debug and version, and logic is split between the app and the database.', '**Kekurangan**: lebih sulit di-debug dan dikelola versinya, dan logika terbagi antara aplikasi dan database.']),
        TIP('To change a procedure, drop and create it again: `DROP PROCEDURE IF EXISTS ShowOrders;`. Procedures are run with `CALL`, never inside a SELECT.',
          'Untuk mengubah procedure, hapus dan buat ulang: `DROP PROCEDURE IF EXISTS ShowOrders;`. Procedure dijalankan dengan `CALL`, tidak pernah di dalam SELECT.')
      ],
      exercises: ['c_call', 'c_out', 'e_call_return', 'e_cashback']
    },
    {
      id: 'function', name: ['Stored Functions', 'Stored Function'], data: ['store'],
      tagline: ['Write your own function that returns one value and use it inside queries.', 'Buat function sendiri yang mengembalikan satu nilai dan pakai di dalam query.'],
      blocks: [
        P('A **stored function** is like the built-in functions (`UPPER`, `ROUND`, …) but written by you. It takes input parameters and **must return exactly one value** with `RETURN`. Because it returns a value, it is used inside expressions: in `SELECT`, `WHERE`, `ORDER BY` or `SET`.',
          '**Stored function** seperti function bawaan (`UPPER`, `ROUND`, …) tetapi dibuat sendiri. Menerima parameter input dan **wajib mengembalikan tepat satu nilai** dengan `RETURN`. Karena mengembalikan nilai, function dipakai di dalam ekspresi: di `SELECT`, `WHERE`, `ORDER BY`, atau `SET`.'),
        { t: 'viz', kind: 'call', mode: 'function' },
        H('A function that calculates', 'Function yang menghitung'),
        CODE("DELIMITER $$\nCREATE FUNCTION PriceLevel(pPrice DECIMAL(10,2))\nRETURNS VARCHAR(10)\nDETERMINISTIC\nBEGIN\n  IF pPrice >= 1000 THEN\n    RETURN 'High';\n  ELSEIF pPrice >= 300 THEN\n    RETURN 'Medium';\n  END IF;\n  RETURN 'Low';\nEND$$\nDELIMITER ;"),
        { t: 'callrun', data: 'store', call: 'SELECT ProductName, Price, PriceLevel(Price) AS Level\nFROM Products;',
          sql: "SELECT ProductName, Price, CASE WHEN Price >= 1000 THEN 'High' WHEN Price >= 300 THEN 'Medium' ELSE 'Low' END AS Level FROM Products",
          note: ['The function runs once per row and its value becomes a column.', 'Function dijalankan sekali per baris dan nilainya menjadi sebuah kolom.'] },
        H('A function that reads data', 'Function yang membaca data'),
        CODE('DELIMITER $$\nCREATE FUNCTION TotalSpent(pCustomer INT)\nRETURNS DECIMAL(10,2)\nREADS SQL DATA\nBEGIN\n  DECLARE vTotal DECIMAL(10,2);\n  SELECT IFNULL(SUM(TotalAmount), 0) INTO vTotal\n  FROM Orders\n  WHERE CustomerID = pCustomer;\n  RETURN vTotal;\nEND$$\nDELIMITER ;'),
        { t: 'callrun', data: 'store', call: 'SELECT FirstName, TotalSpent(CustomerID) AS Spent\nFROM Customers\nWHERE TotalSpent(CustomerID) > 2000;',
          sql: 'SELECT FirstName, (SELECT IFNULL(SUM(TotalAmount), 0) FROM Orders o WHERE o.CustomerID = c.CustomerID) AS Spent FROM Customers c WHERE (SELECT IFNULL(SUM(TotalAmount), 0) FROM Orders o WHERE o.CustomerID = c.CustomerID) > 2000' },
        H('Characteristics', 'Karakteristik'),
        LIST(['`DETERMINISTIC`: the same input always gives the same output (PriceLevel).', '`DETERMINISTIC`: input yang sama selalu memberi output yang sama (PriceLevel).'],
          ['`READS SQL DATA`: the function reads tables but does not change them (TotalSpent).', '`READS SQL DATA`: function membaca tabel tetapi tidak mengubahnya (TotalSpent).'],
          ['`NO SQL`: no SQL inside at all. With binary logging on, MariaDB refuses to create a function that declares none of these (error 1418).', '`NO SQL`: tidak ada SQL sama sekali. Jika binary logging aktif, MariaDB menolak membuat function yang tidak menyatakan salah satunya (error 1418).']),
        H('Function or procedure?', 'Function atau procedure?'),
        TABLE([['', ''], ['Function', 'Function'], ['Procedure', 'Procedure']], [
          [['Called with', 'Dipanggil dengan'], ['Inside an expression: SELECT f(x)', 'Di dalam ekspresi: SELECT f(x)'], ['CALL p(x);', 'CALL p(x);']],
          [['Returns', 'Mengembalikan'], ['Exactly one value (RETURN)', 'Tepat satu nilai (RETURN)'], ['Nothing, result sets, or OUT values', 'Tidak ada, result set, atau nilai OUT']],
          [['Parameters', 'Parameter'], ['IN only', 'Hanya IN'], ['IN, OUT, INOUT', 'IN, OUT, INOUT']],
          [['Change data / transactions', 'Ubah data / transaksi'], ['Should not; cannot COMMIT or ROLLBACK', 'Sebaiknya tidak; tidak bisa COMMIT atau ROLLBACK'], ['Yes', 'Ya']],
          [['Best for', 'Paling cocok untuk'], ['Reusable calculations', 'Perhitungan yang dipakai ulang'], ['Reports and multi-step operations', 'Laporan dan operasi bertahap']]
        ]),
        H('Errors to look for', 'Error yang perlu dicari'),
        LIST(['Missing `RETURN`: error "No RETURN found in FUNCTION".', '`RETURN` tidak ada: error "No RETURN found in FUNCTION".'],
          ['`VARCHAR` without a length in `RETURNS` or parameters.', '`VARCHAR` tanpa panjang di `RETURNS` atau parameter.'],
          ['No `DELIMITER` change, so the CREATE stops at the first `;`.', 'Tidak mengganti `DELIMITER`, sehingga CREATE berhenti di `;` pertama.'],
          ['Missing `DETERMINISTIC` / `READS SQL DATA` / `NO SQL` when binary logging is on.', 'Tidak ada `DETERMINISTIC` / `READS SQL DATA` / `NO SQL` saat binary logging aktif.'],
          ['Calling it with `CALL` instead of using it inside a query.', 'Memanggilnya dengan `CALL`, bukan memakainya di dalam query.'])
      ],
      exercises: ['c_func_bug', 'c_func_use', 'e_func_error', 'e_three_diff']
    },
    {
      id: 'trigger', name: ['Triggers', 'Trigger'], data: ['store'],
      tagline: ['Code that runs by itself when rows are inserted, updated or deleted.', 'Kode yang berjalan sendiri saat baris ditambah, diubah, atau dihapus.'],
      blocks: [
        P('A **trigger** is attached to a table and runs automatically for **each row** affected by an `INSERT`, `UPDATE` or `DELETE`. Nobody calls it: the event fires it. It has a **timing** (`BEFORE` or `AFTER`) and an **event**.',
          '**Trigger** terpasang pada tabel dan berjalan otomatis untuk **setiap baris** yang terkena `INSERT`, `UPDATE`, atau `DELETE`. Tidak ada yang memanggilnya: event yang memicunya. Trigger punya **timing** (`BEFORE` atau `AFTER`) dan **event**.'),
        { t: 'viz', kind: 'trigger' },
        H('OLD and NEW', 'OLD dan NEW'),
        TABLE([['Event', 'Event'], ['OLD (row before)', 'OLD (baris sebelum)'], ['NEW (row after)', 'NEW (baris sesudah)']], [
          [['INSERT', 'INSERT'], ['—', '—'], ['Readable; changeable in BEFORE', 'Bisa dibaca; bisa diubah di BEFORE']],
          [['UPDATE', 'UPDATE'], ['Readable', 'Bisa dibaca'], ['Readable; changeable in BEFORE', 'Bisa dibaca; bisa diubah di BEFORE']],
          [['DELETE', 'DELETE'], ['Readable', 'Bisa dibaca'], ['—', '—']]
        ]),
        H('BEFORE: check or fix the row', 'BEFORE: periksa atau perbaiki baris'),
        P('A `BEFORE` trigger runs before the row is written. It can change `NEW` values, or stop the statement with `SIGNAL`, so nothing is stored. This is the right place for **validation**.',
          'Trigger `BEFORE` berjalan sebelum baris ditulis. Bisa mengubah nilai `NEW`, atau menghentikan perintah dengan `SIGNAL`, sehingga tidak ada yang tersimpan. Ini tempat yang tepat untuk **validasi**.'),
        CODE("DELIMITER $$\nCREATE TRIGGER CheckStock\nBEFORE INSERT ON Orders\nFOR EACH ROW\nBEGIN\n  IF NEW.Quantity > (SELECT Quantity FROM Products WHERE ProductID = NEW.ProductID) THEN\n    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock';\n  END IF;\n  SET NEW.TotalAmount = NEW.Quantity * (SELECT Price FROM Products WHERE ProductID = NEW.ProductID);\nEND$$\nDELIMITER ;",
          'It rejects orders above the stock and fills in TotalAmount automatically.', 'Menolak pesanan yang melebihi stok dan mengisi TotalAmount otomatis.'),
        H('AFTER: follow-up work', 'AFTER: pekerjaan lanjutan'),
        P('An `AFTER` trigger runs once the row has been written. Use it for consequences of a valid change: reduce stock, keep a history, update a summary table.',
          'Trigger `AFTER` berjalan setelah baris ditulis. Pakai untuk akibat dari perubahan yang valid: mengurangi stok, menyimpan riwayat, memperbarui tabel ringkasan.'),
        CODE('DELIMITER $$\nCREATE TRIGGER ReduceStock\nAFTER INSERT ON Orders\nFOR EACH ROW\nBEGIN\n  UPDATE Products\n  SET Quantity = Quantity - NEW.Quantity\n  WHERE ProductID = NEW.ProductID;\nEND$$\nDELIMITER ;'),
        CODE('CREATE TABLE PriceLog (ProductID INT, OldPrice DECIMAL(10,2), NewPrice DECIMAL(10,2), ChangedAt DATETIME);\n\nDELIMITER $$\nCREATE TRIGGER LogPrice\nAFTER UPDATE ON Products\nFOR EACH ROW\nBEGIN\n  IF OLD.Price <> NEW.Price THEN\n    INSERT INTO PriceLog VALUES (OLD.ProductID, OLD.Price, NEW.Price, NOW());\n  END IF;\nEND$$\nDELIMITER ;',
          'An audit log: OLD and NEW together show what changed.', 'Log audit: OLD dan NEW bersama-sama menunjukkan apa yang berubah.'),
        TIP('Why not validate in AFTER? The row is already written. On transactional tables (InnoDB) an error in the trigger still undoes the statement, but on non-transactional tables (MyISAM) the invalid row stays. Validation belongs in BEFORE.',
          'Mengapa tidak validasi di AFTER? Barisnya sudah ditulis. Pada tabel transaksional (InnoDB) error di trigger tetap membatalkan perintah, tetapi pada tabel non-transaksional (MyISAM) baris yang tidak valid tetap tersimpan. Validasi tempatnya di BEFORE.'),
        LIST(['A trigger cannot change the table it is defined on with another statement (error 1442); use `SET NEW.col` in BEFORE instead.', 'Trigger tidak bisa mengubah tabel tempatnya terpasang dengan perintah lain (error 1442); pakai `SET NEW.kolom` di BEFORE.'],
          ['A trigger cannot COMMIT or ROLLBACK; it is part of the statement’s transaction.', 'Trigger tidak bisa COMMIT atau ROLLBACK; trigger adalah bagian dari transaksi perintahnya.'],
          ['Triggers are invisible to the application: document them, or behaviour will surprise people.', 'Trigger tidak terlihat oleh aplikasi: dokumentasikan, atau perilakunya akan mengejutkan.'],
          ['Remove one with `DROP TRIGGER IF EXISTS CheckStock;`.', 'Hapus dengan `DROP TRIGGER IF EXISTS CheckStock;`.'])
      ],
      exercises: ['c_trigger_timing', 'c_old_new', 'e_old_new', 'e_trigger_after']
    },
    {
      id: 'transaction', name: ['Transaction Management', 'Manajemen Transaksi'], data: [],
      tagline: ['Keep data correct when steps fail, the server crashes, or many users work at once.', 'Menjaga data tetap benar saat langkah gagal, server mati, atau banyak pengguna bekerja bersamaan.'],
      blocks: [
        P('A **transaction** is a group of statements that the database treats as one unit of work. Either every statement takes effect (`COMMIT`) or none of them does (`ROLLBACK`). Try it: move money with and without a transaction, and pull the plug halfway.',
          '**Transaksi** adalah kumpulan perintah yang diperlakukan database sebagai satu unit kerja. Semua perintah berlaku (`COMMIT`) atau tidak ada satu pun (`ROLLBACK`). Coba: pindahkan uang dengan dan tanpa transaksi, lalu matikan listrik di tengah jalan.'),
        { t: 'viz', kind: 'transfer' },
        CODE("START TRANSACTION;\nUPDATE Accounts SET Balance = Balance - 1000000 WHERE Id = 'A';\nUPDATE Accounts SET Balance = Balance + 1000000 WHERE Id = 'B';\nCOMMIT;      -- or ROLLBACK; to cancel both"),
        H('Autocommit', 'Autocommit'),
        P('By default MariaDB runs in **autocommit** mode: every statement is its own transaction and is committed immediately. `START TRANSACTION` (or `BEGIN`) switches that off until the next `COMMIT` or `ROLLBACK`. `SAVEPOINT name` marks a point you can return to with `ROLLBACK TO name` without cancelling everything.',
          'Secara default MariaDB berjalan dalam mode **autocommit**: setiap perintah adalah transaksinya sendiri dan langsung di-commit. `START TRANSACTION` (atau `BEGIN`) mematikannya sampai `COMMIT` atau `ROLLBACK` berikutnya. `SAVEPOINT nama` menandai titik yang bisa dikembalikan dengan `ROLLBACK TO nama` tanpa membatalkan semuanya.'),
        H('ACID', 'ACID'),
        { t: 'cards', items: [
          { title: ['Atomicity', 'Atomicity'], text: ['All or nothing. If a step fails, the undo log reverses the steps already done.', 'Semua atau tidak sama sekali. Jika satu langkah gagal, undo log membalikkan langkah yang sudah dilakukan.'] },
          { title: ['Consistency', 'Consistency'], text: ['The database moves from one valid state to another: constraints and rules always hold.', 'Database berpindah dari satu keadaan valid ke keadaan valid lain: constraint dan aturan selalu terpenuhi.'] },
          { title: ['Isolation', 'Isolation'], text: ['Transactions running at the same time do not see each other’s unfinished changes (locks, MVCC).', 'Transaksi yang berjalan bersamaan tidak melihat perubahan yang belum selesai satu sama lain (lock, MVCC).'] },
          { title: ['Durability', 'Durability'], text: ['Once COMMIT returns, the change survives a crash, because it is in the redo log on disk.', 'Setelah COMMIT selesai, perubahan bertahan saat crash, karena sudah ada di redo log di disk.'] }
        ] },
        H('Transaction states', 'Status transaksi'),
        { t: 'viz', kind: 'states' },
        P('A transaction is **active** while its statements run. After the last statement it is **partially committed**: the work is done but not yet permanent. COMMIT makes it **committed**. If an error happens on the way it becomes **failed**, and after ROLLBACK has undone its changes it is **aborted**; the application can then try it again.',
          'Transaksi berstatus **active** selama perintah-perintahnya berjalan. Setelah perintah terakhir statusnya **partially committed**: pekerjaannya selesai tetapi belum permanen. COMMIT membuatnya **committed**. Jika terjadi error di tengah jalan statusnya menjadi **failed**, dan setelah ROLLBACK membatalkan perubahannya statusnya **aborted**; aplikasi lalu bisa mencobanya lagi.'),
        H('When transactions run at the same time', 'Saat transaksi berjalan bersamaan'),
        TABLE([['Problem', 'Masalah'], ['What happens', 'Yang terjadi']], [
          [['Dirty read', 'Dirty read'], ['Reading another transaction’s change that is later rolled back', 'Membaca perubahan transaksi lain yang kemudian di-rollback']],
          [['Non-repeatable read', 'Non-repeatable read'], ['Reading the same row twice and getting different values', 'Membaca baris yang sama dua kali dan mendapat nilai berbeda']],
          [['Phantom read', 'Phantom read'], ['Running the same query twice and getting new rows', 'Menjalankan query yang sama dua kali dan mendapat baris baru']],
          [['Lost update', 'Lost update'], ['Two transactions update the same row and one change is overwritten', 'Dua transaksi mengubah baris yang sama dan satu perubahan tertimpa']]
        ]),
        TABLE([['Isolation level', 'Isolation level'], ['Dirty read', 'Dirty read'], ['Non-repeatable', 'Non-repeatable'], ['Phantom', 'Phantom']], [
          [['READ UNCOMMITTED', 'READ UNCOMMITTED'], ['possible', 'mungkin'], ['possible', 'mungkin'], ['possible', 'mungkin']],
          [['READ COMMITTED', 'READ COMMITTED'], ['prevented', 'dicegah'], ['possible', 'mungkin'], ['possible', 'mungkin']],
          [['REPEATABLE READ (InnoDB default)', 'REPEATABLE READ (default InnoDB)'], ['prevented', 'dicegah'], ['prevented', 'dicegah'], ['mostly prevented', 'umumnya dicegah']],
          [['SERIALIZABLE', 'SERIALIZABLE'], ['prevented', 'dicegah'], ['prevented', 'dicegah'], ['prevented', 'dicegah']]
        ]),
        TIP('Statements that change structure (CREATE, ALTER, DROP) cause an implicit COMMIT in MariaDB, so they cannot be rolled back. Transactions only work on transactional engines such as InnoDB.',
          'Perintah yang mengubah struktur (CREATE, ALTER, DROP) menyebabkan COMMIT implisit di MariaDB, jadi tidak bisa di-rollback. Transaksi hanya berlaku pada engine transaksional seperti InnoDB.')
      ],
      exercises: ['c_rollback', 'c_acid', 'e_acid', 'e_transfer', 'e_checkout']
    },
    {
      id: 'concurrency', name: ['Concurrency Control', 'Concurrency Control'], data: [],
      tagline: ['Let many transactions run at once and still get a correct result: schedules, locks, deadlocks and timestamps.', 'Menjalankan banyak transaksi sekaligus dengan hasil tetap benar: schedule, lock, deadlock, dan timestamp.'],
      blocks: [
        P('A shop has 10 units of a product. Cashier 1 (T1) sells 3 and cashier 2 (T2) sells 2 at the same moment. Both read **10**, T1 writes **7**, then T2 writes **8** and overwrites T1. The stock should be **5**. This is a **lost update**. Running the transactions one after another would always be correct, but slow; **concurrency control** lets their steps interleave and only allows orders whose result equals some one-after-another order.',
          'Sebuah toko punya 10 unit produk. Kasir 1 (T1) menjual 3 dan kasir 2 (T2) menjual 2 pada saat yang sama. Keduanya membaca **10**, T1 menulis **7**, lalu T2 menulis **8** dan menimpa tulisan T1. Stok seharusnya **5**. Ini disebut **lost update**. Menjalankan transaksi satu per satu selalu benar tetapi lambat; **concurrency control** mengizinkan langkah-langkahnya berselang, tetapi hanya urutan yang hasilnya sama dengan salah satu urutan satu per satu.'),
        H('Schedules and conflicts', 'Schedule dan konflik'),
        P('We write `R1(A)` for "T1 reads A" and `W2(A)` for "T2 writes A". A **schedule** is the order in which the operations of several transactions actually happen. A **serial** schedule runs the transactions one at a time; an **interleaved** schedule mixes them.',
          'Kita menulis `R1(A)` untuk "T1 membaca A" dan `W2(A)` untuk "T2 menulis A". **Schedule** adalah urutan operasi beberapa transaksi yang benar-benar terjadi. Schedule **serial** menjalankan transaksi satu per satu; schedule **interleaved** mencampurnya.'),
        P('Two operations **conflict** when all three hold: they belong to **different transactions**, use the **same object**, and **at least one is a write**. Swapping a conflicting pair can change the result; swapping anything else cannot.',
          'Dua operasi **berkonflik** jika ketiga syarat terpenuhi: dari **transaksi berbeda**, memakai **objek yang sama**, dan **minimal satu write**. Menukar pasangan yang berkonflik bisa mengubah hasil; menukar pasangan lain tidak.'),
        TABLE([['Pair', 'Pasangan'], ['Conflict?', 'Konflik?'], ['Why', 'Alasan']], [
          [['`R1(A)`, `R2(A)`', '`R1(A)`, `R2(A)`'], ['No', 'Tidak'], ['Two reads see the same value in any order', 'Dua read melihat nilai yang sama dalam urutan apa pun']],
          [['`R1(A)`, `W2(A)`', '`R1(A)`, `W2(A)`'], ['Yes', 'Ya'], ['What T1 reads depends on the order', 'Yang dibaca T1 tergantung urutannya']],
          [['`W1(A)`, `W2(A)`', '`W1(A)`, `W2(A)`'], ['Yes', 'Ya'], ['The last writer decides the final value', 'Penulis terakhir menentukan nilai akhir']],
          [['`W1(A)`, `W2(B)`', '`W1(A)`, `W2(B)`'], ['No', 'Tidak'], ['Different objects', 'Objek berbeda']],
          [['`R1(A)`, `W1(A)`', '`R1(A)`, `W1(A)`'], ['No', 'Tidak'], ['Same transaction: its own order is fixed', 'Transaksi sama: urutannya sendiri sudah tetap']]
        ]),
        H('Conflict serializability and the dependency graph', 'Conflict serializability dan dependency graph'),
        P('A schedule is **conflict serializable** when every conflicting pair is in the same order as in some serial schedule, so it gives the same result as that serial order. To check it, draw a **dependency graph** (also called a precedence graph): one node per transaction, and an arrow **Ti → Tj** for every conflicting pair where Ti comes first. The schedule is conflict serializable **if and only if the graph has no cycle**; the serial order is found by repeatedly taking a transaction that has no incoming arrow. Pick an example or type your own schedule.',
          'Schedule disebut **conflict serializable** jika setiap pasangan konflik urutannya sama dengan suatu schedule serial, sehingga hasilnya sama dengan urutan serial itu. Untuk memeriksanya, gambar **dependency graph** (disebut juga precedence graph): satu node per transaksi, dan panah **Ti → Tj** untuk setiap pasangan konflik di mana Ti lebih dulu. Schedule conflict serializable **jika dan hanya jika graph tidak punya siklus**; urutan serialnya didapat dengan terus mengambil transaksi yang tidak punya panah masuk. Pilih contoh atau ketik schedule sendiri.'),
        { t: 'viz', kind: 'schedule', presets: [
          { label: ['Two transactions', 'Dua transaksi'], s: 'R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B)',
            note: ['T1 always touches A and B before T2 does, so every arrow points T1 → T2.', 'T1 selalu menyentuh A dan B sebelum T2, jadi semua panah menunjuk T1 → T2.'] },
          { label: ['Lost update', 'Lost update'], s: 'R1(A) R2(A) W1(A) W2(A)',
            note: ['The stock example: both read before either writes. The arrows go both ways.', 'Contoh stok: keduanya membaca sebelum ada yang menulis. Panahnya dua arah.'] },
          { label: ['Three, no cycle', 'Tiga, tanpa siklus'], s: 'W1(A) R2(A) W2(B) R3(B) R3(A)',
            note: ['Group the pairs per object first: A gives T1 → T2 and T1 → T3, B gives T2 → T3.', 'Kelompokkan pasangan per objek dulu: A memberi T1 → T2 dan T1 → T3, B memberi T2 → T3.'] },
          { label: ['Three, cycle', 'Tiga, ada siklus'], s: 'R1(X) W2(X) R2(Y) W3(Y) R3(Z) W1(Z)',
            note: ['Each pair alone looks harmless, but together they form T1 → T2 → T3 → T1.', 'Setiap pasangan sendiri tampak aman, tetapi bersama membentuk T1 → T2 → T3 → T1.'] }
        ] },
        H('Locks: shared and exclusive', 'Lock: shared dan exclusive'),
        P('Checking schedules afterwards is not enough; the database must stop bad schedules while they happen. Most databases use **locks**. A transaction takes an **S (shared)** lock before reading an object and an **X (exclusive)** lock before writing it. Many transactions may share an S lock, but an X lock allows no one else. Locks are per object: an X lock on row 201 does not affect row 305.',
          'Memeriksa schedule setelahnya tidak cukup; database harus menghentikan schedule yang salah saat terjadi. Kebanyakan database memakai **lock**. Transaksi mengambil **S (shared)** lock sebelum membaca objek dan **X (exclusive)** lock sebelum menulisnya. Banyak transaksi boleh berbagi S lock, tetapi X lock tidak mengizinkan siapa pun yang lain. Lock berlaku per objek: X lock pada baris 201 tidak memengaruhi baris 305.'),
        TABLE([['Held \\ Requested', 'Dipegang \\ Diminta'], ['S', 'S'], ['X', 'X']], [
          [['none', 'tidak ada'], ['granted', 'diberikan'], ['granted', 'diberikan']],
          [['S', 'S'], ['granted', 'diberikan'], ['wait', 'tunggu']],
          [['X', 'X'], ['wait', 'tunggu'], ['wait', 'tunggu']]
        ]),
        P('The **lock manager** keeps a lock table: for each locked object, which transactions hold it, in which mode, and a queue of waiting requests. A new S request waits if anyone is already queued, even when the current holders only have S; otherwise a stream of readers could keep a waiting writer out forever (**starvation**). A transaction that holds S and now wants to write may **upgrade** to X; the upgrade goes ahead of the queue, because making it wait behind a request that is itself waiting for this S lock would be a deadlock.',
          '**Lock manager** menyimpan tabel lock: untuk setiap objek yang dikunci, transaksi mana yang memegangnya, dengan mode apa, dan antrean permintaan yang menunggu. Permintaan S baru ikut antre jika sudah ada yang mengantre, walaupun pemegang saat ini hanya S; kalau tidak, aliran pembaca bisa membuat penulis yang menunggu tidak pernah dapat giliran (**starvation**). Transaksi yang memegang S dan ingin menulis bisa **upgrade** ke X; upgrade didahulukan dari antrean, karena menunggu di belakang permintaan yang justru menunggu S lock ini akan menjadi deadlock.'),
        H('Two-phase locking (2PL) and Strict 2PL', 'Two-phase locking (2PL) dan Strict 2PL'),
        P('Locks alone do not guarantee a correct schedule: if T1 releases A early and locks B later, T2 can slip in between. **2PL** adds one rule: **once a transaction releases any lock, it may not acquire a new one**. Every transaction therefore has a **growing** phase and then a **shrinking** phase, and 2PL guarantees conflict serializability. **Strict 2PL** goes further and holds **every lock until COMMIT or ROLLBACK**.',
          'Lock saja tidak menjamin schedule yang benar: jika T1 melepas A lebih awal lalu mengunci B belakangan, T2 bisa menyelinap di antaranya. **2PL** menambah satu aturan: **setelah transaksi melepas satu lock, ia tidak boleh mengambil lock baru**. Setiap transaksi punya fase **growing** lalu fase **shrinking**, dan 2PL menjamin conflict serializability. **Strict 2PL** lebih jauh lagi dan menahan **semua lock sampai COMMIT atau ROLLBACK**.'),
        { t: 'viz', kind: 'phases' },
        P('Why strict? With plain 2PL, T1 can write A, release it, and T2 reads A before T1 commits (a **dirty read**). If T1 then rolls back, T2 used a value that never existed and must be rolled back too: a **cascading abort**. If T2 had already committed, the schedule could not be repaired at all (it is **not recoverable**). Strict 2PL makes this impossible, which is why real databases such as InnoDB use it.',
          'Mengapa strict? Dengan 2PL biasa, T1 bisa menulis A, melepasnya, lalu T2 membaca A sebelum T1 commit (**dirty read**). Jika T1 kemudian rollback, T2 telah memakai nilai yang tidak pernah ada dan harus ikut di-rollback: **cascading abort**. Jika T2 sudah commit, schedule itu tidak bisa diperbaiki sama sekali (**tidak recoverable**). Strict 2PL membuat hal ini mustahil, karena itu database nyata seperti InnoDB memakainya.'),
        TABLE([['', ''], ['2PL', '2PL'], ['Strict 2PL', 'Strict 2PL']], [
          [['Releases locks', 'Melepas lock'], ['Gradually, after the lock point', 'Bertahap, setelah lock point'], ['All at once, at COMMIT/ROLLBACK', 'Sekaligus, saat COMMIT/ROLLBACK']],
          [['Conflict serializable', 'Conflict serializable'], ['Yes', 'Ya'], ['Yes', 'Ya']],
          [['Dirty reads, cascading aborts', 'Dirty read, cascading abort'], ['Possible', 'Mungkin'], ['Prevented', 'Dicegah']]
        ]),
        CODE("START TRANSACTION;\nSELECT Quantity FROM Products WHERE ProductID = 201 FOR UPDATE;  -- X lock on this row\nUPDATE Products SET Quantity = Quantity - 3 WHERE ProductID = 201;\nCOMMIT;  -- all locks are released here",
          'In MariaDB, `SELECT … FOR UPDATE` takes an X lock and `SELECT … LOCK IN SHARE MODE` takes an S lock. With this pattern the stock example cannot lose an update: T2 waits at its SELECT until T1 commits, then reads 7.',
          'Di MariaDB, `SELECT … FOR UPDATE` mengambil X lock dan `SELECT … LOCK IN SHARE MODE` mengambil S lock. Dengan pola ini contoh stok tidak bisa kehilangan update: T2 menunggu di SELECT-nya sampai T1 commit, lalu membaca 7.'),
        H('Deadlocks', 'Deadlock'),
        P('Locks bring a new problem. T1 locks A, T2 locks B, then T1 asks for B and T2 asks for A: each waits for the other, forever. A **deadlock** is a cycle of transactions waiting for each other’s locks. There are two ways to deal with it.',
          'Lock membawa masalah baru. T1 mengunci A, T2 mengunci B, lalu T1 meminta B dan T2 meminta A: masing-masing menunggu yang lain, selamanya. **Deadlock** adalah siklus transaksi yang saling menunggu lock. Ada dua cara menanganinya.'),
        P('**Prevention** gives each transaction a timestamp when it starts; a smaller timestamp means **older**, and older transactions have priority. When Ti requests a lock that Tj holds:',
          '**Prevention** memberi setiap transaksi timestamp saat mulai; timestamp lebih kecil berarti **lebih tua**, dan transaksi yang lebih tua punya prioritas. Saat Ti meminta lock yang dipegang Tj:'),
        TABLE([['Requester Ti is…', 'Peminta Ti…'], ['Wait-Die (non-preemptive)', 'Wait-Die (non-preemptive)'], ['Wound-Wait (preemptive)', 'Wound-Wait (preemptive)']], [
          [['Older than Tj', 'Lebih tua dari Tj'], ['Ti waits', 'Ti menunggu'], ['Tj is aborted ("wounded"), Ti gets the lock', 'Tj dibatalkan ("dilukai"), Ti mendapat lock']],
          [['Younger than Tj', 'Lebih muda dari Tj'], ['Ti is aborted ("dies")', 'Ti dibatalkan ("mati")'], ['Ti waits', 'Ti menunggu']]
        ]),
        P('In both schemes the older transaction is never the victim, so no cycle can form. An aborted transaction restarts with its **original** timestamp, so it grows relatively older and cannot be starved. Wait-Die never disturbs a lock holder, but a young transaction may die many times; Wound-Wait lets the young one simply wait, but a holder can be aborted halfway through its work.',
          'Pada kedua skema transaksi yang lebih tua tidak pernah menjadi korban, jadi siklus tidak bisa terbentuk. Transaksi yang dibatalkan diulang dengan timestamp **aslinya**, sehingga relatif makin tua dan tidak bisa kelaparan. Wait-Die tidak pernah mengganggu pemegang lock, tetapi transaksi muda bisa mati berkali-kali; Wound-Wait membiarkan yang muda menunggu, tetapi pemegang lock bisa dibatalkan di tengah pekerjaannya.'),
        P('**Detection** lets transactions wait and keeps a **waits-for graph**: an arrow Ti → Tj when Ti waits for Tj. It checks the graph regularly; a cycle is a deadlock, and one transaction in the cycle is rolled back. A simpler variant aborts any transaction that has waited longer than a **time-out**. Do not confuse the two graphs: in a dependency graph an arrow means "came first in a conflict", in a waits-for graph it means "is waiting for".',
          '**Detection** membiarkan transaksi menunggu dan menyimpan **waits-for graph**: panah Ti → Tj jika Ti menunggu Tj. Graph diperiksa berkala; siklus berarti deadlock, dan satu transaksi dalam siklus di-rollback. Versi sederhananya membatalkan transaksi yang menunggu lebih lama dari **time-out**. Jangan tertukar: pada dependency graph panah berarti "lebih dulu dalam konflik", pada waits-for graph berarti "sedang menunggu".'),
        TIP('Detection is usually the better choice, because deadlocks are rare and prevention can abort transactions that would never have deadlocked. MariaDB InnoDB detects deadlocks itself and rolls back one transaction with error 1213 ("Deadlock found when trying to get lock"); the application should simply retry it. Locking rows in the same order in every transaction makes deadlocks much less likely.',
          'Detection biasanya pilihan yang lebih baik, karena deadlock jarang dan prevention bisa membatalkan transaksi yang sebenarnya tidak akan deadlock. MariaDB InnoDB mendeteksi deadlock sendiri dan me-rollback satu transaksi dengan error 1213 ("Deadlock found when trying to get lock"); aplikasi cukup mengulanginya. Mengunci baris dengan urutan yang sama di setiap transaksi membuat deadlock jauh lebih jarang.'),
        H('Locking at several levels: intention locks', 'Lock di beberapa level: intention lock'),
        P('Data is nested: a database contains tables, tables contain pages, pages contain rows. Locking single rows gives the most concurrency but costs the most bookkeeping; locking a whole table is cheap but blocks everyone. With **multiple-granularity locking** each transaction locks at the level that suits it. To let a table-level request see quickly that someone is working on a row inside, a transaction first puts an **intention lock** on every level above the row.',
          'Data bersarang: database berisi tabel, tabel berisi page, page berisi baris. Mengunci per baris memberi concurrency paling tinggi tetapi pencatatannya paling mahal; mengunci seluruh tabel murah tetapi memblokir semua orang. Dengan **multiple-granularity locking** setiap transaksi mengunci di level yang sesuai. Agar permintaan di level tabel cepat tahu bahwa ada yang bekerja pada baris di dalamnya, transaksi lebih dulu memasang **intention lock** di setiap level di atas baris itu.'),
        TABLE([['Lock', 'Lock'], ['Meaning', 'Arti'], ['Typical use', 'Contoh pemakaian']], [
          [['IS', 'IS'], ['Will read some things inside', 'Akan membaca sebagian isi di dalamnya'], ['Table, when reading a few rows', 'Tabel, saat membaca beberapa baris']],
          [['IX', 'IX'], ['Will write some things inside', 'Akan menulis sebagian isi di dalamnya'], ['Table, when changing a few rows', 'Tabel, saat mengubah beberapa baris']],
          [['S', 'S'], ['Reads this object and everything in it', 'Membaca objek ini dan seluruh isinya'], ['Table, for a full scan', 'Tabel, untuk membaca semuanya']],
          [['SIX', 'SIX'], ['S and IX together: read all, change some', 'S dan IX sekaligus: baca semua, ubah sebagian'], ['Table, scan and update a few rows', 'Tabel, scan lalu ubah beberapa baris']],
          [['X', 'X'], ['Writes this object and everything in it', 'Menulis objek ini dan seluruh isinya'], ['Row being changed (or a whole table)', 'Baris yang diubah (atau seluruh tabel)']]
        ]),
        TABLE([['Held \\ Requested', 'Dipegang \\ Diminta'], ['IS', 'IS'], ['IX', 'IX'], ['S', 'S'], ['SIX', 'SIX'], ['X', 'X']], [
          [['IS', 'IS'], ['yes', 'ya'], ['yes', 'ya'], ['yes', 'ya'], ['yes', 'ya'], ['no', 'tidak']],
          [['IX', 'IX'], ['yes', 'ya'], ['yes', 'ya'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak']],
          [['S', 'S'], ['yes', 'ya'], ['no', 'tidak'], ['yes', 'ya'], ['no', 'tidak'], ['no', 'tidak']],
          [['SIX', 'SIX'], ['yes', 'ya'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak']],
          [['X', 'X'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak'], ['no', 'tidak']]
        ]),
        LIST(['Start at the top of the hierarchy (the database) and work down.', 'Mulai dari puncak hierarki (database) lalu turun.'],
          ['To take S or IS on a node, hold IS or IX on its parent.', 'Untuk mengambil S atau IS pada sebuah node, pegang IS atau IX pada induknya.'],
          ['To take X, IX or SIX on a node, hold IX or SIX on its parent.', 'Untuk mengambil X, IX, atau SIX pada sebuah node, pegang IX atau SIX pada induknya.'],
          ['Release bottom-up, so a row is never locked while the sign above it is already gone.', 'Lepas dari bawah ke atas, agar baris tidak pernah terkunci saat tanda di atasnya sudah hilang.']),
        P('Intention locks never clash with each other (IS, IX: two transactions may work on different rows); the real check happens on the rows. A clash appears only when someone claims a whole object: S on a table cannot coexist with IX, and X coexists with nothing. When a transaction has locked too many rows, the database may replace them with one table lock (**lock escalation**).',
          'Intention lock tidak pernah bentrok satu sama lain (IS, IX: dua transaksi bisa bekerja pada baris berbeda); pemeriksaan sebenarnya terjadi di baris. Bentrok baru muncul saat ada yang mengklaim seluruh objek: S pada tabel tidak bisa bersama IX, dan X tidak bisa bersama apa pun. Jika transaksi sudah mengunci terlalu banyak baris, database bisa menggantinya dengan satu lock tabel (**lock escalation**).'),
        H('Timestamp ordering: without locks', 'Timestamp ordering: tanpa lock'),
        P('Instead of making transactions wait, **timestamp ordering** decides the serial order in advance: the order of their timestamps. Every object O remembers **RTS(O)**, the largest timestamp that has read it, and **WTS(O)**, the largest timestamp that has written it. An operation that arrives "too late" for that order is not delayed; its transaction is restarted with a new, larger timestamp.',
          'Alih-alih membuat transaksi menunggu, **timestamp ordering** menentukan urutan serial di awal: urutan timestamp-nya. Setiap objek O mengingat **RTS(O)**, timestamp terbesar yang pernah membacanya, dan **WTS(O)**, timestamp terbesar yang pernah menulisnya. Operasi yang datang "terlambat" untuk urutan itu tidak ditunda; transaksinya diulang dengan timestamp baru yang lebih besar.'),
        TABLE([['T wants to…', 'T ingin…'], ['Check', 'Pemeriksaan'], ['Result', 'Hasil']], [
          [['Read O', 'Membaca O'], ['`TS(T) < WTS(O)`', '`TS(T) < WTS(O)`'], ['A younger transaction already overwrote O: restart T', 'Transaksi lebih muda sudah menimpa O: ulang T']],
          [['Read O', 'Membaca O'], ['otherwise', 'selain itu'], ['Read, and set RTS(O) = max(RTS(O), TS(T))', 'Baca, lalu RTS(O) = max(RTS(O), TS(T))']],
          [['Write O', 'Menulis O'], ['`TS(T) < RTS(O)`', '`TS(T) < RTS(O)`'], ['A younger transaction already read the old value: restart T', 'Transaksi lebih muda sudah membaca nilai lama: ulang T']],
          [['Write O', 'Menulis O'], ['`TS(T) < WTS(O)`', '`TS(T) < WTS(O)`'], ['Thomas Write Rule: skip this outdated write, T continues', 'Thomas Write Rule: lewati write yang usang ini, T lanjut']],
          [['Write O', 'Menulis O'], ['otherwise', 'selain itu'], ['Write, and set WTS(O) = TS(T)', 'Tulis, lalu WTS(O) = TS(T)']]
        ]),
        P('Check the write rules in this order: RTS first, then WTS. The **Thomas Write Rule** is safe because in the serial order a younger write would overwrite T’s value anyway, and nobody read in between. Plain timestamp ordering can allow a transaction to read uncommitted data and commit before the writer aborts, which is not recoverable; real systems therefore buffer writes until the writer commits and make such readers wait, much like Strict 2PL.',
          'Periksa aturan write dengan urutan ini: RTS dulu, baru WTS. **Thomas Write Rule** aman karena pada urutan serial write yang lebih muda akan menimpa nilai T juga, dan tidak ada yang membaca di antaranya. Timestamp ordering biasa bisa membiarkan transaksi membaca data yang belum di-commit lalu commit sebelum penulisnya abort, sehingga tidak recoverable; karena itu sistem nyata menyimpan write sampai penulisnya commit dan membuat pembaca seperti itu menunggu, mirip Strict 2PL.'),
        H('Phantoms', 'Phantom'),
        P('Row locks only cover rows that already exist. If T1 counts the products in category 3 and T2 then inserts a new one and commits, T1’s second count is different: a **phantom** row. Locking the whole table, or locking the **range** of an index (InnoDB uses next-key locks under REPEATABLE READ and SERIALIZABLE), stops the insert until T1 is finished.',
          'Lock baris hanya mencakup baris yang sudah ada. Jika T1 menghitung produk di kategori 3 lalu T2 menambah produk baru dan commit, hitungan kedua T1 berbeda: baris **phantom**. Mengunci seluruh tabel, atau mengunci **rentang** pada index (InnoDB memakai next-key lock pada REPEATABLE READ dan SERIALIZABLE), menahan insert itu sampai T1 selesai.')
      ],
      exercises: ['c_cc_conflict', 'c_cc_graph', 'e_cc_why', 'c_cc_compat', 'c_cc_strict', 'e_cc_strict', 'c_cc_waitdie', 'c_cc_woundwait', 'c_cc_intention', 'c_cc_ts', 'c_cc_thomas', 'e_cc_serial', 'e_cc_deadlock']
    },
    {
      id: 'index', name: ['Indexes', 'Index'], data: [],
      tagline: ['How the database finds rows fast, and what that speed costs.', 'Cara database menemukan baris dengan cepat, dan harga dari kecepatan itu.'],
      blocks: [
        P('Without an index, finding `WHERE name = \'Printer\'` means reading **every** row (a full table scan). An **index** is a separate, sorted structure (usually a B-tree) of one or more columns with a pointer to each row, just like the index at the back of a book.',
          'Tanpa index, mencari `WHERE name = \'Printer\'` berarti membaca **semua** baris (full table scan). **Index** adalah struktur terpisah yang terurut (biasanya B-tree) dari satu kolom atau lebih beserta penunjuk ke setiap baris, seperti indeks di belakang buku.'),
        { t: 'viz', kind: 'index' },
        CODE("CREATE INDEX idx_products_name ON Products (ProductName);\n\nEXPLAIN SELECT * FROM Products WHERE ProductName = 'Printer';\n-- type: ref, key: idx_products_name  (instead of type: ALL = full scan)",
          'EXPLAIN shows whether a query uses an index.', 'EXPLAIN menunjukkan apakah query memakai index.'),
        H('Clustered and non-clustered', 'Clustered dan non-clustered'),
        TABLE([['', ''], ['Clustered', 'Clustered'], ['Non-clustered (secondary)', 'Non-clustered (secondary)']], [
          [['Stores', 'Menyimpan'], ['The rows themselves, in key order', 'Baris itu sendiri, terurut sesuai key'], ['Key values + a pointer (in InnoDB: the primary key)', 'Nilai key + penunjuk (di InnoDB: primary key)']],
          [['How many per table', 'Berapa per tabel'], ['Exactly one', 'Tepat satu'], ['Many', 'Banyak']],
          [['In InnoDB', 'Di InnoDB'], ['The PRIMARY KEY', 'PRIMARY KEY'], ['Every other index (CREATE INDEX, UNIQUE)', 'Semua index lain (CREATE INDEX, UNIQUE)']]
        ]),
        H('The cost of indexes', 'Harga sebuah index'),
        LIST(['Every `INSERT` adds an entry to every index, every `DELETE` removes one, every `UPDATE` of an indexed column moves one. More indexes = slower writes.', 'Setiap `INSERT` menambah entri ke setiap index, setiap `DELETE` menghapus satu, setiap `UPDATE` kolom ber-index memindahkan satu. Makin banyak index = penulisan makin lambat.'],
          ['Indexes take disk space and memory.', 'Index memakan ruang disk dan memori.'],
          ['Index columns used in `WHERE`, `JOIN … ON` and `ORDER BY`, especially with many different values.', 'Beri index pada kolom yang dipakai di `WHERE`, `JOIN … ON`, dan `ORDER BY`, terutama yang nilainya sangat beragam.']),
        TIP("An index on ProductName helps `LIKE 'Pri%'` but not `LIKE '%ter'`, and not `UPPER(ProductName) = 'PRINTER'`, because the function hides the sorted value.",
          "Index pada ProductName membantu `LIKE 'Pri%'` tetapi tidak `LIKE '%ter'`, dan tidak `UPPER(ProductName) = 'PRINTER'`, karena fungsi menyembunyikan nilai yang terurut.")
      ],
      exercises: ['c_index', 'e_clustered', 'e_many_index']
    }
  ];

  // Relationships shown next to the sample tables.
  const relations = {
    company: ['Employee.Dno → Department.Dnumber', 'Employee.Super_ssn → Employee.Ssn', 'Department.Mgr_ssn → Employee.Ssn', 'Dept_Locations.Dnumber → Department.Dnumber',
      'Project.Dnum → Department.Dnumber', 'Works_On.Essn → Employee.Ssn', 'Works_On.Pno → Project.Pnumber', 'Dependent.Essn → Employee.Ssn'],
    store: ['Orders.CustomerID → Customers.CustomerID', 'Orders.ProductID → Products.ProductID']
  };

  // Practice test: 4 short essays (5 points), 2 long essays (10 points), 6 queries (10 points).
  const test = {
    shortEssays: Object.values(ex).filter((e) => e.kind === 'essay' && e.size === 'short').map((e) => e.id),
    longEssays: Object.values(ex).filter((e) => e.kind === 'essay' && e.size === 'long').map((e) => e.id),
    queries: { company: Object.values(ex).filter((e) => e.kind === 'query' && e.data === 'company').map((e) => e.id), store: Object.values(ex).filter((e) => e.kind === 'query' && e.data === 'store').map((e) => e.id) }
  };

  DBF.crucible = { topics, exercises: ex, relations, test };
})(typeof window !== 'undefined' ? window : globalThis);
