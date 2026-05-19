const { query } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDateRange({ period = 'all', date }) {
  if (period === 'all') {
    return { clause: '', params: {}, start: null, end: null };
  }

  const selected = date ? new Date(`${date}T00:00:00`) : new Date();
  if (Number.isNaN(selected.getTime())) {
    return { clause: '', params: {}, start: null, end: null };
  }

  const start = new Date(selected);
  const end = new Date(selected);

  if (period === 'month') {
    start.setDate(1);
    end.setMonth(end.getMonth() + 1, 0);
  } else if (period === 'week') {
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    end.setDate(start.getDate() + 6);
  }

  return {
    clause: 'BETWEEN :startDate AND :endDate',
    params: { startDate: toIsoDate(start), endDate: toIsoDate(end) },
    start: toIsoDate(start),
    end: toIsoDate(end)
  };
}

function dateWhere(column, range, prefix = 'WHERE') {
  return range.clause ? `${prefix} DATE(${column}) ${range.clause}` : '';
}

const getDashboard = asyncHandler(async (req, res) => {
  const range = getDateRange(req.query);
  const employeeWhere = dateWhere('created_at', range);
  const projectWhere = dateWhere('created_at', range);
  const activeProjectWhere = range.clause
    ? `WHERE status IN ("Pending", "Active", "Delayed") AND DATE(created_at) ${range.clause}`
    : 'WHERE status IN ("Pending", "Active", "Delayed")';
  const taskWhere = range.clause
    ? `WHERE status <> "Completed" AND DATE(created_at) ${range.clause}`
    : 'WHERE status <> "Completed"';
  const customerWhere = dateWhere('created_at', range);
  const salesWhere = dateWhere('sale_date', range);
  const financeWhere = range.clause
    ? `WHERE type = "expense" AND DATE(record_date) ${range.clause}`
    : 'WHERE type = "expense"';
  const activityWhere = dateWhere('created_at', range);

  const [employees, projects, tasks, inventory, customers, revenue, expenses, notifications, activities, salesRows, projectStatus, financeFlow, teamPerformance] = await Promise.all([
    query(`SELECT COUNT(*) AS total FROM employees ${employeeWhere}`, range.params),
    query(`SELECT COUNT(*) AS total FROM projects ${activeProjectWhere}`, range.params),
    query(`SELECT COUNT(*) AS total FROM tasks ${taskWhere}`, range.params),
    query('SELECT COUNT(*) AS total FROM inventory WHERE quantity <= 15'),
    query(`SELECT COUNT(*) AS total FROM customers ${customerWhere}`, range.params),
    query(`SELECT COALESCE(SUM(total_amount), 0) AS total FROM sales ${salesWhere}`, range.params),
    query(`SELECT COALESCE(SUM(amount), 0) AS total FROM finance ${financeWhere}`, range.params),
    query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 6'),
    query(`SELECT action, module, description, created_at FROM activities ${activityWhere} ORDER BY created_at DESC LIMIT 8`, range.params),
    query(`SELECT sale_date, MONTH(sale_date) AS month, COALESCE(SUM(total_amount), 0) AS total FROM sales ${salesWhere || 'WHERE sale_date IS NOT NULL'} ${salesWhere ? 'AND sale_date IS NOT NULL' : ''} GROUP BY sale_date, MONTH(sale_date) ORDER BY sale_date`, range.params),
    query(`SELECT status, COUNT(*) AS total FROM projects ${projectWhere} GROUP BY status`, range.params),
    query(`SELECT type, QUARTER(record_date) AS quarter, COALESCE(SUM(amount), 0) AS total FROM finance ${dateWhere('record_date', range)} GROUP BY type, QUARTER(record_date)`, range.params),
    query(
      `SELECT COALESCE(e.department, "General") AS department, COALESCE(AVG(t.progress), 0) AS score
       FROM employees e
       LEFT JOIN tasks t ON t.assigned_to = e.id ${range.clause ? `AND DATE(t.due_date) ${range.clause}` : ''}
       GROUP BY e.department
       ORDER BY score DESC
       LIMIT 6`,
      range.params
    )
  ]);

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const salesLabels = range.clause ? salesRows.map((row) => toIsoDate(new Date(row.sale_date))) : monthLabels;
  const salesData = range.clause ? salesRows.map((row) => Number(row.total)) : monthLabels.map((_, index) => {
    const row = salesRows.find((item) => Number(item.month) === index + 1);
    return row ? Number(row.total) : 0;
  });
  const projectStatusOrder = ['Pending', 'Active', 'Completed', 'Delayed'];
  const projectStatusCounts = projectStatusOrder.map((status) => {
    const row = projectStatus.find((item) => item.status === status);
    return row ? Number(row.total) : 0;
  });
  const financeLabels = range.clause ? ['Income', 'Expense'] : ['Income Q1', 'Expense Q1', 'Income Q2', 'Expense Q2', 'Income Q3', 'Expense Q3'];
  const financeFlowData = range.clause
    ? ['income', 'expense'].map((type) => financeFlow
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + Number(item.total || 0), 0))
    : [1, 2, 3].flatMap((quarter) => {
      const income = financeFlow.find((item) => item.type === 'income' && Number(item.quarter) === quarter);
      const expense = financeFlow.find((item) => item.type === 'expense' && Number(item.quarter) === quarter);
      return [income ? Number(income.total) : 0, expense ? Number(expense.total) : 0];
    });

  res.json({
    kpis: {
      employees: employees[0].total,
      activeProjects: projects[0].total,
      pendingTasks: tasks[0].total,
      lowStock: inventory[0].total,
      customers: customers[0].total,
      revenue: Number(revenue[0].total),
      expenses: Number(expenses[0].total)
    },
    charts: {
      salesLabels,
      monthlySales: salesData,
      teamLabels: teamPerformance.map((row) => row.department),
      teamPerformance: teamPerformance.map((row) => Math.round(Number(row.score))),
      projectStatus: projectStatusCounts,
      financeLabels,
      financeFlow: financeFlowData
    },
    filters: {
      period: req.query.period || 'all',
      startDate: range.start,
      endDate: range.end
    },
    notifications,
    activities
  });
});

module.exports = {
  getDashboard
};
