require('dotenv').config();

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true
};

async function main() {
  const connection = await mysql.createConnection(dbConfig);
  await connection.query('CREATE DATABASE IF NOT EXISTS nexuserp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
  await connection.changeUser({ database: process.env.DB_NAME || 'nexuserp' });

  const schema = require('fs').readFileSync('database/schema.sql', 'utf8');
  await connection.query(schema);

  const passwordHash = await bcrypt.hash('Admin@123', 12);

  await connection.query(`
    INSERT INTO users (id, name, email, password_hash, role, status) VALUES
    (1, 'Nexus Admin', 'admin@nexuserp.com', ?, 'admin', 'active'),
    (2, 'Maya Manager', 'manager@nexuserp.com', ?, 'manager', 'active'),
    (3, 'Evan Employee', 'employee@nexuserp.com', ?, 'employee', 'active')
    ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role), status = VALUES(status)
  `, [passwordHash, passwordHash, passwordHash]);

  await connection.query(`
    INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at) VALUES
    (101, 'Ravi Coordinator', 'ravi.lastmonth@nexuserp.com', ?, 'manager', 'active', '2026-04-20 09:15:00', '2026-04-20 09:15:00'),
    (102, 'Nina Analyst', 'nina.lastmonth@nexuserp.com', ?, 'employee', 'active', '2026-04-28 10:30:00', '2026-04-28 10:30:00'),
    (103, 'Omar Support', 'omar.lastmonth@nexuserp.com', ?, 'employee', 'active', '2026-05-12 14:10:00', '2026-05-12 14:10:00')
    ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role), status = VALUES(status)
  `, [passwordHash, passwordHash, passwordHash]);

  await connection.query(`
    INSERT IGNORE INTO employees (id, employee_code, name, email, phone, department, position, salary, joining_date, status, role) VALUES
    (1, 'Mng-1', 'Maya Patel', 'maya@nexuserp.com', '+1 555 0101', 'Operations', 'Operations Manager', 78000, '2023-03-10', 'Active', 'Manager'),
    (2, 'Emp-1', 'Liam Chen', 'liam@nexuserp.com', '+1 555 0102', 'Sales', 'Account Executive', 64000, '2022-08-22', 'Active', 'Employee'),
    (3, 'Emp-2', 'Sophia Grant', 'sophia@nexuserp.com', '+1 555 0103', 'Finance', 'Finance Analyst', 69000, '2021-11-05', 'Active', 'Employee'),
    (4, 'Emp-3', 'Noah Brooks', 'noah@nexuserp.com', '+1 555 0104', 'Technology', 'Product Engineer', 85000, '2024-01-15', 'On Leave', 'Employee'),
    (5, 'Adm-1', 'Ava Morgan', 'ava@nexuserp.com', '+1 555 0105', 'People', 'HR Lead', 73000, '2020-07-01', 'Active', 'Admin')
  `);

  await connection.query(`
    INSERT IGNORE INTO employees (id, employee_code, name, email, phone, department, position, salary, joining_date, status, role, created_at, updated_at) VALUES
    (101, 'Mng-101', 'Ravi Kumar', 'ravi.kumar.lastmonth@nexuserp.com', '+1 555 0111', 'Customer Success', 'Success Manager', 76000, '2026-04-19', 'Active', 'Manager', '2026-04-19 09:00:00', '2026-04-19 09:00:00'),
    (102, 'Emp-101', 'Nina Wells', 'nina.wells.lastmonth@nexuserp.com', '+1 555 0112', 'Finance', 'Billing Specialist', 61000, '2026-04-24', 'Active', 'Employee', '2026-04-24 11:25:00', '2026-04-24 11:25:00'),
    (103, 'Emp-102', 'Omar Hassan', 'omar.hassan.lastmonth@nexuserp.com', '+1 555 0113', 'Support', 'Support Associate', 54000, '2026-05-02', 'Active', 'Employee', '2026-05-02 13:40:00', '2026-05-02 13:40:00'),
    (104, 'Mng-102', 'Elena Rossi', 'elena.lastmonth@nexuserp.com', '+1 555 0114', 'Sales', 'Regional Manager', 82000, '2026-05-09', 'Active', 'Manager', '2026-05-09 10:20:00', '2026-05-09 10:20:00'),
    (105, 'Emp-103', 'Grace Miller', 'grace.lastmonth@nexuserp.com', '+1 555 0115', 'Technology', 'QA Engineer', 70000, '2026-05-15', 'On Leave', 'Employee', '2026-05-15 16:05:00', '2026-05-15 16:05:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO projects (id, name, description, manager_id, deadline, progress, status, priority) VALUES
    (1, 'Customer Portal Launch', 'Self-service portal for customer operations.', 1, '2026-07-15', 68, 'Active', 'High'),
    (2, 'Quarterly Budget Review', 'Cross-functional finance planning cycle.', 3, '2026-06-20', 42, 'Pending', 'Medium'),
    (3, 'Inventory Process Upgrade', 'Improve stock tracking and procurement workflows.', 1, '2026-06-05', 81, 'Delayed', 'Urgent')
  `);

  await connection.query(`
    INSERT IGNORE INTO projects (id, name, description, manager_id, deadline, progress, status, priority, created_at, updated_at) VALUES
    (101, 'May Onboarding Sprint', 'Coordinate new team member system access and training.', 101, '2026-05-23', 55, 'Active', 'Medium', '2026-04-21 09:30:00', '2026-05-10 15:00:00'),
    (102, 'Customer Feedback Cleanup', 'Merge duplicate feedback tags and resolve stale follow-ups.', 104, '2026-05-30', 35, 'Pending', 'High', '2026-04-29 12:00:00', '2026-05-04 12:00:00'),
    (103, 'Billing Automation Pilot', 'Automate invoice reminders for pending accounts.', 1, '2026-06-07', 72, 'Active', 'Urgent', '2026-05-06 10:45:00', '2026-05-17 17:10:00'),
    (104, 'Warehouse Count Review', 'Reconcile stock counts with supplier delivery reports.', 101, '2026-05-20', 100, 'Completed', 'Medium', '2026-05-13 08:20:00', '2026-05-18 18:30:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO tasks (id, title, description, project_id, assigned_to, due_date, priority, progress, status) VALUES
    (1, 'Finalize dashboard widgets', 'Ship executive KPI cards and chart polish.', 1, 4, '2026-05-28', 'High', 76, 'In Progress'),
    (2, 'Collect budget inputs', 'Gather monthly forecasts from department owners.', 2, 3, '2026-05-25', 'Medium', 35, 'In Progress'),
    (3, 'Audit low stock items', 'Review supplier status and reorder points.', 3, 2, '2026-05-22', 'Urgent', 20, 'Pending')
  `);

  await connection.query(`
    INSERT IGNORE INTO tasks (id, title, description, project_id, assigned_to, due_date, priority, progress, status, created_at, updated_at) VALUES
    (101, 'Prepare access checklist', 'Confirm email, dashboard, and CRM permissions.', 101, 103, '2026-04-25', 'Medium', 100, 'Completed', '2026-04-20 10:00:00', '2026-04-25 16:30:00'),
    (102, 'Review duplicate customer records', 'Identify overlapping accounts before import.', 102, 2, '2026-05-03', 'High', 65, 'In Progress', '2026-04-30 09:45:00', '2026-05-07 12:15:00'),
    (103, 'Configure invoice reminder copy', 'Draft reminder emails for pending invoices.', 103, 102, '2026-05-14', 'Urgent', 80, 'In Progress', '2026-05-06 11:15:00', '2026-05-14 17:45:00'),
    (104, 'Verify supplier quantities', 'Compare received quantities against purchase notes.', 104, 105, '2026-05-18', 'Medium', 100, 'Completed', '2026-05-13 09:05:00', '2026-05-18 11:20:00'),
    (105, 'Publish support handoff notes', 'Document open support cases for the next shift.', 101, 103, '2026-05-19', 'Low', 40, 'Pending', '2026-05-19 08:10:00', '2026-05-19 08:10:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO inventory (id, item_name, sku, quantity, category, supplier, price, status) VALUES
    (1, 'Laptop Docking Station', 'IT-DOCK-100', 22, 'Technology', 'Northline Supplies', 149.99, 'In Stock'),
    (2, 'Office Chair', 'OPS-CHAIR-220', 8, 'Facilities', 'Workspace Co.', 249.00, 'Low Stock'),
    (3, 'Printer Toner', 'ADM-TONER-010', 0, 'Administration', 'Papertrail', 79.50, 'Out of Stock')
  `);

  await connection.query(`
    INSERT IGNORE INTO inventory (id, item_name, sku, quantity, category, supplier, price, status, created_at, updated_at) VALUES
    (101, 'USB-C Hub', 'IT-HUB-214-LM', 14, 'Technology', 'Northline Supplies', 59.99, 'Low Stock', '2026-04-22 10:10:00', '2026-05-05 13:20:00'),
    (102, 'Standing Desk Mat', 'FAC-MAT-330-LM', 31, 'Facilities', 'Workspace Co.', 44.50, 'In Stock', '2026-04-27 15:45:00', '2026-04-27 15:45:00'),
    (103, 'Shipping Labels', 'OPS-LABEL-115-LM', 6, 'Operations', 'Papertrail', 19.25, 'Low Stock', '2026-05-08 09:25:00', '2026-05-16 10:10:00'),
    (104, 'Backup Headset', 'SUP-HEAD-412-LM', 0, 'Support', 'SoundDesk', 89.00, 'Out of Stock', '2026-05-18 14:55:00', '2026-05-18 14:55:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO customers (id, customer_name, email, phone, address, company_name, status) VALUES
    (1, 'Jordan Lee', 'jordan@example.com', '+1 555 0140', '44 Market Street', 'BrightPath Group', 'Active'),
    (2, 'Priya Singh', 'priya@example.com', '+1 555 0141', '88 Lake Avenue', 'Summit Works', 'Prospect'),
    (3, 'Daniel Rivera', 'daniel@example.com', '+1 555 0142', '120 Cedar Road', 'Northstar Labs', 'Active')
  `);

  await connection.query(`
    INSERT IGNORE INTO customers (id, customer_name, email, phone, address, company_name, status, created_at, updated_at) VALUES
    (101, 'Amelia Ford', 'amelia.lastmonth@example.com', '+1 555 0150', '7 Pine Lane', 'Evergreen Apps', 'Prospect', '2026-04-23 11:30:00', '2026-04-23 11:30:00'),
    (102, 'Marcus Brown', 'marcus.lastmonth@example.com', '+1 555 0151', '18 Harbor Road', 'Harbor Analytics', 'Active', '2026-05-01 10:00:00', '2026-05-11 09:10:00'),
    (103, 'Sara Kim', 'sara.lastmonth@example.com', '+1 555 0152', '63 Hillcrest Ave', 'Clearline Media', 'Active', '2026-05-07 14:35:00', '2026-05-07 14:35:00'),
    (104, 'Leo Martin', 'leo.lastmonth@example.com', '+1 555 0153', '91 Garden Street', 'Atlas Retail', 'Inactive', '2026-05-16 16:15:00', '2026-05-18 12:40:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO sales (id, invoice_number, customer_id, sale_date, total_amount, status, payment_method) VALUES
    (1, 'INV-2026-1001', 1, '2026-05-01', 12500.00, 'Paid', 'Bank Transfer'),
    (2, 'INV-2026-1002', 2, '2026-05-08', 8400.00, 'Pending', 'Card'),
    (3, 'INV-2026-1003', 3, '2026-05-15', 17200.00, 'Paid', 'Bank Transfer')
  `);

  await connection.query(`
    INSERT IGNORE INTO sales (id, invoice_number, customer_id, sale_date, total_amount, status, payment_method, created_at, updated_at) VALUES
    (101, 'INV-2026-1101', 101, '2026-04-21', 6900.00, 'Pending', 'Card', '2026-04-21 13:10:00', '2026-04-24 13:10:00'),
    (102, 'INV-2026-1102', 102, '2026-04-30', 15450.00, 'Paid', 'Bank Transfer', '2026-04-30 10:20:00', '2026-05-02 10:20:00'),
    (103, 'INV-2026-1103', 103, '2026-05-06', 9800.00, 'Draft', 'ACH', '2026-05-06 15:50:00', '2026-05-06 15:50:00'),
    (104, 'INV-2026-1104', 1, '2026-05-13', 22100.00, 'Paid', 'Bank Transfer', '2026-05-13 12:25:00', '2026-05-15 09:30:00'),
    (105, 'INV-2026-1105', 104, '2026-05-19', 4300.00, 'Overdue', 'Card', '2026-05-19 09:05:00', '2026-05-19 09:05:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO finance (id, type, category, amount, record_date, description, status) VALUES
    (1, 'income', 'Subscription Revenue', 42100.00, '2026-05-01', 'Monthly recurring revenue', 'Received'),
    (2, 'expense', 'Payroll', 18500.00, '2026-05-03', 'May payroll cycle', 'Paid'),
    (3, 'expense', 'Software', 2450.00, '2026-05-11', 'Cloud tools and licenses', 'Approved')
  `);

  await connection.query(`
    INSERT IGNORE INTO finance (id, type, category, amount, record_date, description, status, created_at, updated_at) VALUES
    (101, 'expense', 'Recruiting', 1800.00, '2026-04-22', 'Candidate sourcing campaign', 'Paid', '2026-04-22 09:40:00', '2026-04-23 09:40:00'),
    (102, 'income', 'Consulting', 7600.00, '2026-04-29', 'Implementation advisory package', 'Received', '2026-04-29 16:00:00', '2026-04-29 16:00:00'),
    (103, 'expense', 'Supplier Deposit', 3200.00, '2026-05-04', 'Warehouse count review supplier deposit', 'Approved', '2026-05-04 11:35:00', '2026-05-04 11:35:00'),
    (104, 'income', 'Training Workshop', 5400.00, '2026-05-10', 'Customer onboarding workshop', 'Received', '2026-05-10 12:45:00', '2026-05-10 12:45:00'),
    (105, 'expense', 'Support Tools', 980.00, '2026-05-17', 'Support queue monitoring add-on', 'Paid', '2026-05-17 10:25:00', '2026-05-17 10:25:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO notifications (id, user_id, title, message, type, is_read) VALUES
    (1, 1, 'Low stock alert', 'Office Chair quantity has dropped below reorder level.', 'warning', false),
    (2, 1, 'Project deadline', 'Inventory Process Upgrade is due soon.', 'danger', false),
    (3, 2, 'Task update', 'Finalize dashboard widgets moved to In Progress.', 'success', false)
  `);

  await connection.query(`
    INSERT IGNORE INTO notifications (id, user_id, title, message, type, is_read, created_at, updated_at) VALUES
    (101, 101, 'New onboarding sprint', 'May Onboarding Sprint is ready for review.', 'info', false, '2026-04-21 09:35:00', '2026-04-21 09:35:00'),
    (102, 102, 'Billing task assigned', 'Configure invoice reminder copy is due this week.', 'warning', false, '2026-05-06 11:20:00', '2026-05-06 11:20:00'),
    (103, 1, 'Large invoice paid', 'Invoice INV-2026-1104 has been marked paid.', 'success', true, '2026-05-15 09:35:00', '2026-05-15 10:00:00'),
    (104, 103, 'Support stock alert', 'Backup Headset is currently out of stock.', 'danger', false, '2026-05-18 15:00:00', '2026-05-18 15:00:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO messages (id, sender_id, receiver_id, subject, body, is_read) VALUES
    (1, 2, 1, 'Weekly project sync', 'Sharing updates before tomorrow standup.', false),
    (2, 3, 1, 'Budget review notes', 'Finance records are ready for the review.', true)
  `);

  await connection.query(`
    INSERT IGNORE INTO messages (id, sender_id, receiver_id, subject, body, is_read, created_at, updated_at) VALUES
    (101, 101, 1, 'Onboarding progress', 'The access checklist is complete and training slots are confirmed.', true, '2026-04-25 16:35:00', '2026-04-26 09:15:00'),
    (102, 102, 2, 'Invoice reminders', 'Draft reminder copy is ready for review before automation starts.', false, '2026-05-09 13:20:00', '2026-05-09 13:20:00'),
    (103, 103, 1, 'Support handoff', 'Open support cases have been grouped by urgency for today.', false, '2026-05-19 08:30:00', '2026-05-19 08:30:00')
  `);

  await connection.query(`
    INSERT IGNORE INTO activities (id, action, module, description) VALUES
    (1, 'Created', 'Sales', 'Invoice INV-2026-1003 was created.'),
    (2, 'Updated', 'Projects', 'Customer Portal Launch reached 68% progress.'),
    (3, 'Alerted', 'Inventory', 'Office Chair stock level needs attention.'),
    (4, 'Completed', 'Tasks', 'Monthly finance reconciliation was completed.')
  `);

  await connection.query(`
    INSERT IGNORE INTO activities (id, action, module, description, created_at) VALUES
    (101, 'Created', 'Team', 'Team member Mng-101 was created.', '2026-04-19 09:05:00'),
    (102, 'Created', 'Projects', 'May Onboarding Sprint was created.', '2026-04-21 09:35:00'),
    (103, 'Updated', 'Customers', 'Harbor Analytics was moved to Active.', '2026-05-01 10:05:00'),
    (104, 'Created', 'Finance', 'Consulting income was recorded.', '2026-05-04 11:40:00'),
    (105, 'Updated', 'Tasks', 'Invoice reminder task reached 80% progress.', '2026-05-14 17:50:00'),
    (106, 'Completed', 'Projects', 'Warehouse Count Review was completed.', '2026-05-18 18:35:00'),
    (107, 'Alerted', 'Inventory', 'Backup Headset stock reached zero.', '2026-05-18 15:05:00'),
    (108, 'Created', 'Messages', 'Support handoff message was sent.', '2026-05-19 08:35:00')
  `);

  await connection.end();
  console.log('NexusERP database seeded.');
  console.log('Admin login: admin@nexuserp.com / Admin@123');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
