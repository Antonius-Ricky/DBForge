// Sample databases for the Crucible section.
// company: a small firm (employees, departments, projects, dependents).
// store: a shop with customers, products and orders.
(function (g) {
  const DBF = (g.DBF = g.DBF || {});

  const company = {
    Employee: {
      columns: [['Fname', 'VARCHAR(15)', true], ['Minit', 'CHAR(1)'], ['Lname', 'VARCHAR(15)', true], ['Ssn', 'CHAR(9)', true], ['Bdate', 'DATE'],
        ['Address', 'VARCHAR(40)'], ['Sex', 'CHAR(1)'], ['Salary', 'DECIMAL(10,2)'], ['Super_ssn', 'CHAR(9)'], ['Dno', 'INT', true]],
      pk: ['Ssn'],
      rows: [
        ['John', 'B', 'Smith', '123456789', '1965-01-09', '731 Fondren, Houston, TX', 'M', 30000, '333445555', 5],
        ['Franklin', 'T', 'Wong', '333445555', '1955-12-08', '638 Voss, Houston, TX', 'M', 40000, '888665555', 5],
        ['Alicia', 'J', 'Zelaya', '999887777', '1968-01-19', '3321 Castle, Spring, TX', 'F', 25000, '987654321', 4],
        ['Jennifer', 'S', 'Wallace', '987654321', '1941-06-20', '291 Berry, Bellaire, TX', 'F', 43000, '888665555', 4],
        ['Ramesh', 'K', 'Narayan', '666884444', '1962-09-15', '975 Fire Oak, Humble, TX', 'M', 38000, '333445555', 5],
        ['Joyce', 'A', 'English', '453453453', '1972-07-31', '5631 Rice, Houston, TX', 'F', 25000, '333445555', 5],
        ['Ahmad', 'V', 'Jabbar', '987987987', '1969-03-29', '980 Dallas, Houston, TX', 'M', 25000, '987654321', 4],
        ['James', 'E', 'Borg', '888665555', '1937-11-10', '450 Stone, Houston, TX', 'M', 55000, null, 1]
      ]
    },
    Department: {
      columns: [['Dname', 'VARCHAR(15)', true], ['Dnumber', 'INT', true], ['Mgr_ssn', 'CHAR(9)'], ['Mgr_start_date', 'DATE']],
      pk: ['Dnumber'],
      rows: [['Research', 5, '333445555', '1988-05-22'], ['Administration', 4, '987654321', '1995-01-01'], ['Headquarters', 1, '888665555', '1981-06-19']]
    },
    Dept_Locations: {
      columns: [['Dnumber', 'INT', true], ['Dlocation', 'VARCHAR(15)', true]],
      pk: ['Dnumber', 'Dlocation'],
      rows: [[1, 'Houston'], [4, 'Stafford'], [5, 'Bellaire'], [5, 'Sugarland'], [5, 'Houston']]
    },
    Project: {
      columns: [['Pname', 'VARCHAR(15)', true], ['Pnumber', 'INT', true], ['Plocation', 'VARCHAR(15)'], ['Dnum', 'INT', true]],
      pk: ['Pnumber'],
      rows: [['ProductX', 1, 'Bellaire', 5], ['ProductY', 2, 'Sugarland', 5], ['ProductZ', 3, 'Houston', 5],
        ['Computerization', 10, 'Stafford', 4], ['Reorganization', 20, 'Houston', 1], ['Newbenefits', 30, 'Stafford', 4]]
    },
    Works_On: {
      columns: [['Essn', 'CHAR(9)', true], ['Pno', 'INT', true], ['Hours', 'DECIMAL(3,1)']],
      pk: ['Essn', 'Pno'],
      rows: [
        ['123456789', 1, 32.5], ['123456789', 2, 7.5], ['666884444', 3, 40.0], ['453453453', 1, 20.0], ['453453453', 2, 20.0],
        ['333445555', 2, 10.0], ['333445555', 3, 10.0], ['333445555', 10, 10.0], ['333445555', 20, 10.0], ['999887777', 30, 30.0],
        ['999887777', 10, 10.0], ['987987987', 10, 35.0], ['987987987', 30, 5.0], ['987654321', 30, 20.0], ['987654321', 20, 15.0],
        ['888665555', 20, null]
      ]
    },
    Dependent: {
      columns: [['Essn', 'CHAR(9)', true], ['Dependent_name', 'VARCHAR(15)', true], ['Sex', 'CHAR(1)'], ['Bdate', 'DATE'], ['Relationship', 'VARCHAR(8)']],
      pk: ['Essn', 'Dependent_name'],
      rows: [
        ['333445555', 'Alice', 'F', '1986-04-05', 'Daughter'], ['333445555', 'Theodore', 'M', '1983-10-25', 'Son'],
        ['333445555', 'Joy', 'F', '1958-05-03', 'Spouse'], ['987654321', 'Abner', 'M', '1942-02-28', 'Spouse'],
        ['123456789', 'Michael', 'M', '1988-01-04', 'Son'], ['123456789', 'Alice', 'F', '1988-12-30', 'Daughter'],
        ['123456789', 'Elizabeth', 'F', '1967-05-05', 'Spouse']
      ]
    }
  };

  const store = {
    Customers: {
      columns: [['CustomerID', 'INT', true], ['FirstName', 'VARCHAR(30)', true], ['LastName', 'VARCHAR(30)', true], ['Email', 'VARCHAR(50)']],
      pk: ['CustomerID'],
      rows: [[1, 'John', 'Doe', 'john.doe@gmail.com'], [2, 'Jane', 'Smith', 'jane.smith@yahoo.com'],
        [3, 'Bob', 'Johnson', 'bob.johnson@yahoo.com'], [4, 'Alice', 'Williams', 'alice.w@outlook.com']]
    },
    Products: {
      columns: [['ProductID', 'INT', true], ['ProductName', 'VARCHAR(30)', true], ['Price', 'DECIMAL(10,2)'], ['Quantity', 'INT']],
      pk: ['ProductID'],
      rows: [[201, 'Laptop', 1200, 10], [202, 'Smartphone', 500, 25], [203, 'Headphones', 80, 50], [204, 'Printer', 300, 15], [205, 'Tablet', 350, 20]]
    },
    Orders: {
      columns: [['OrderID', 'INT', true], ['CustomerID', 'INT', true], ['ProductID', 'INT', true], ['OrderDate', 'DATE'], ['Quantity', 'INT'], ['TotalAmount', 'DECIMAL(10,2)']],
      pk: ['OrderID'],
      fks: [['FK_Orders_Customers', ['CustomerID'], 'Customers', ['CustomerID'], 'CASCADE', 'CASCADE'],
        ['FK_Orders_Products', ['ProductID'], 'Products', ['ProductID'], 'CASCADE', 'CASCADE']],
      rows: [[1, 1, 201, '2023-05-10', 2, 2400], [2, 2, 202, '2023-05-10', 1, 500], [3, 3, 203, '2023-05-10', 5, 400], [4, 1, 204, '2023-05-10', 1, 300],
        [5, 2, 205, '2023-05-11', 3, 1050], [6, 3, 201, '2023-05-11', 2, 2400], [7, 1, 203, '2023-05-11', 1, 80], [8, 2, 204, '2023-05-12', 2, 600]]
    }
  };

  DBF.datasets = {
    company: { name: ['Company', 'Perusahaan'], tables: company },
    store: { name: ['Store', 'Toko'], tables: store }
  };
})(typeof window !== 'undefined' ? window : globalThis);
