// Sample database matching the lab ERD: MsCustomer, MsStaff, MsWallet, TransactionHeader, TransactionDetail.
// Every query runs on a fresh copy, so changes never carry over between questions.
(function (g) {
  const DBF = (g.DBF = g.DBF || {});

  // columns: [name, type, notNull]. fks: [name, cols, refTable, refCols, onDelete, onUpdate].
  const tables = {
    MsCustomer: {
      columns: [['CustomerID', 'CHAR(5)', true], ['CustomerName', 'VARCHAR(50)', true], ['CustomerGender', 'VARCHAR(6)', true],
        ['CustomerAddress', 'VARCHAR(100)'], ['CustomerDOB', 'DATE'], ['CustomerPhone', 'VARCHAR(15)']],
      pk: ['CustomerID'],
      rows: [
        ['CU001', 'Ayu Kartika', 'Female', 'Green Point Street No. 3', '1993-04-12', '081322220001'],
        ['CU002', 'Bayu Nugroho', 'Male', 'Kebon Jeruk Street No. 9', '1995-08-30', '081322220002'],
        ['CU003', 'Cahya Dewanti', 'Female', 'Pattimura Street No. 15', '1996-05-05', null],
        ['CU004', 'Dimas Saputra', 'Male', 'Melati Avenue No. 2', '1992-11-19', '081322220004'],
        ['CU005', 'Elisa Maharani', 'Female', 'Cempaka Street No. 27', '1994-06-21', '081322220005'],
        ['CU006', 'Fajar Hidayat', 'Male', 'Kapuk Point Street No. 6', '1998-02-14', null],
        ['CU007', 'Gita Permata', 'Female', 'Sudirman Street No. 88', '2000-09-09', '081322220007'],
        ['CU008', 'Hendra Gunawan', 'Male', 'Thamrin Street No. 1', '1997-12-01', '081322220008'],
        ['CU009', 'Intan Sari', 'Female', 'Dahlia Street No. 33', '1991-03-17', '081322220009'],
        ['CU010', 'Joko Susilo', 'Male', 'Raya Bogor Street No. 5', '1999-10-25', null]
      ]
    },
    MsStaff: {
      columns: [['StaffID', 'CHAR(5)', true], ['StaffName', 'VARCHAR(50)', true], ['StaffGender', 'VARCHAR(6)', true],
        ['StaffAddress', 'VARCHAR(100)'], ['StaffDOB', 'DATE'], ['StaffPhone', 'VARCHAR(15)']],
      pk: ['StaffID'],
      rows: [
        ['ST001', 'Andi Pratama', 'Male', 'Sudirman Street No. 10', '1990-03-12', '081211110001'],
        ['ST002', 'Budi Santoso', 'Male', 'Merdeka Avenue No. 5', '1993-07-01', '081211110002'],
        ['ST003', 'Citra Lestari', 'Female', 'Pemuda Street No. 21', '1988-11-23', '081211110003'],
        ['ST004', 'Dewi Anggraini', 'Female', 'Diponegoro Street No. 8', '1996-01-15', '081211110004'],
        ['ST005', 'Eko Wijaya', 'Male', 'Gatot Subroto Street No. 3', '1995-05-30', '081211110005'],
        ['ST006', 'Farah Nabila', 'Female', 'Kenanga Lane No. 17', '1992-09-09', '081211110006'],
        ['ST007', 'Gilang Ramadhan', 'Male', 'Ahmad Yani Street No. 44', '1999-02-20', '081211110007'],
        ['ST008', 'Hana Putri', 'Female', 'Pahlawan Lane No. 12', '1997-08-08', '081211110008']
      ]
    },
    MsWallet: {
      columns: [['WalletID', 'CHAR(5)', true], ['WalletColor', 'VARCHAR(50)'], ['WalletPrice', 'INT']],
      pk: ['WalletID'],
      rows: [
        ['WA001', 'Black', 250000], ['WA002', 'Brown', 275000], ['WA003', 'Black', 150000], ['WA004', 'Navy', 165000],
        ['WA005', 'Red', 120000], ['WA006', 'Grey', 90000], ['WA007', 'Brown', 450000], ['WA008', 'Black', 480000],
        ['WA009', 'Tan', 110000], ['WA010', 'Maroon', 520000], ['WA011', 'White', 85000], ['WA012', 'Green', 300000]
      ]
    },
    TransactionHeader: {
      columns: [['TransactionID', 'CHAR(5)', true], ['CustomerID', 'CHAR(5)', true], ['StaffID', 'CHAR(5)', true], ['TransactionDate', 'DATE', true]],
      pk: ['TransactionID'],
      fks: [['FK_Header_Customer', ['CustomerID'], 'MsCustomer', ['CustomerID'], 'CASCADE', 'CASCADE'],
        ['FK_Header_Staff', ['StaffID'], 'MsStaff', ['StaffID'], 'CASCADE', 'CASCADE']],
      rows: [
        ['TR001', 'CU001', 'ST001', '2025-01-10'], ['TR002', 'CU002', 'ST002', '2025-01-22'],
        ['TR003', 'CU003', 'ST003', '2025-02-05'], ['TR004', 'CU004', 'ST001', '2025-02-18'],
        ['TR005', 'CU001', 'ST005', '2025-03-02'], ['TR006', 'CU005', 'ST004', '2025-03-15'],
        ['TR007', 'CU006', 'ST006', '2025-04-01'], ['TR008', 'CU007', 'ST003', '2025-04-20'],
        ['TR009', 'CU004', 'ST007', '2025-05-11'], ['TR010', 'CU008', 'ST008', '2025-06-03'],
        ['TR011', 'CU009', 'ST002', '2025-06-25'], ['TR012', 'CU001', 'ST001', '2025-07-07']
      ]
    },
    TransactionDetail: {
      columns: [['TransactionID', 'CHAR(5)', true], ['WalletID', 'CHAR(5)', true], ['Quantity', 'INT', true]],
      pk: ['TransactionID', 'WalletID'],
      fks: [['FK_Detail_Header', ['TransactionID'], 'TransactionHeader', ['TransactionID'], 'CASCADE', 'CASCADE'],
        ['FK_Detail_Wallet', ['WalletID'], 'MsWallet', ['WalletID'], 'CASCADE', 'CASCADE']],
      rows: [
        ['TR001', 'WA001', 1], ['TR001', 'WA008', 2], ['TR002', 'WA005', 3], ['TR003', 'WA011', 3],
        ['TR004', 'WA002', 1], ['TR004', 'WA006', 1], ['TR005', 'WA003', 5], ['TR006', 'WA008', 2],
        ['TR006', 'WA009', 6], ['TR007', 'WA005', 1], ['TR008', 'WA012', 1], ['TR009', 'WA007', 1],
        ['TR009', 'WA001', 4], ['TR010', 'WA009', 5], ['TR011', 'WA006', 2], ['TR011', 'WA011', 1],
        ['TR012', 'WA004', 1], ['TR012', 'WA008', 3]
      ]
    }
  };

  DBF.tables = tables;
  DBF.stages = [];
})(typeof window !== 'undefined' ? window : globalThis);
