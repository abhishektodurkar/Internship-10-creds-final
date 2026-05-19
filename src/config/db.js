const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nexuserp',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true
});

async function query(sql, params = {}) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log('MySQL connection established.');
  } finally {
    connection.release();
  }
}

function prefixForRole(role = 'Employee') {
  const prefixes = {
    Admin: 'Adm',
    Manager: 'Mng',
    Employee: 'Emp'
  };
  return prefixes[role] || prefixes.Employee;
}

async function columnExists(table, column) {
  const rows = await query(
    `SELECT COUNT(*) AS total
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :column`,
    { table, column }
  );
  return Number(rows[0].total) > 0;
}

async function ensureSchema() {
  if (!(await columnExists('employees', 'employee_code'))) {
    await query('ALTER TABLE employees ADD COLUMN employee_code VARCHAR(30) NULL UNIQUE AFTER id');
  }

  const employees = await query(
    'SELECT id, role, employee_code FROM employees ORDER BY id ASC'
  );
  const usedByRole = {};

  employees
    .filter((employee) => employee.employee_code)
    .forEach((employee) => {
      const prefix = prefixForRole(employee.role);
      const number = Number(String(employee.employee_code).replace(`${prefix}-`, ''));
      if (Number.isInteger(number) && number > 0) {
        usedByRole[employee.role] = usedByRole[employee.role] || new Set();
        usedByRole[employee.role].add(number);
      }
    });

  for (const employee of employees.filter((row) => !row.employee_code)) {
    const role = employee.role || 'Employee';
    const prefix = prefixForRole(role);
    usedByRole[role] = usedByRole[role] || new Set();
    let next = 1;
    while (usedByRole[role].has(next)) next += 1;
    usedByRole[role].add(next);
    await query(
      'UPDATE employees SET employee_code = :employeeCode WHERE id = :id',
      { employeeCode: `${prefix}-${next}`, id: employee.id }
    );
  }
}

module.exports = {
  pool,
  query,
  testConnection,
  ensureSchema,
  prefixForRole
};
