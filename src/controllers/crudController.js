const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { prefixForRole, query } = require('../config/db');

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

async function ensureExists(table, id, message, extraWhere = '') {
  if (id === null || id === undefined || id === '') return;
  const rows = await query(`SELECT id FROM ${table} WHERE id = :id ${extraWhere} LIMIT 1`, { id });
  if (!rows.length) {
    throw new ApiError(400, message);
  }
}

async function logActivity(action, module, description) {
  await query(
    'INSERT INTO activities (action, module, description) VALUES (:action, :module, :description)',
    { action, module, description }
  );
}

async function nextEmployeeCode(role = 'Employee', excludeId = null) {
  const prefix = prefixForRole(role);
  const params = { pattern: `${prefix}-%`, prefixLength: prefix.length + 1 };
  let sql = 'SELECT employee_code FROM employees WHERE role = :role AND employee_code LIKE :pattern';
  params.role = role;

  if (excludeId) {
    sql += ' AND id <> :excludeId';
    params.excludeId = excludeId;
  }

  const rows = await query(sql, params);
  const used = new Set(rows
    .map((row) => Number(String(row.employee_code || '').slice(params.prefixLength)))
    .filter((number) => Number.isInteger(number) && number > 0));

  let next = 1;
  while (used.has(next)) next += 1;
  return `${prefix}-${next}`;
}

function normalizeNumber(payload, field, { min, max, integer = false } = {}) {
  if (payload[field] === null || payload[field] === undefined || payload[field] === '') return;
  const value = Number(payload[field]);
  if (!Number.isFinite(value)) {
    throw new ApiError(400, `${field.replaceAll('_', ' ')} must be a valid number.`);
  }
  if (min !== undefined && value < min) {
    throw new ApiError(400, `${field.replaceAll('_', ' ')} cannot be less than ${min}.`);
  }
  if (max !== undefined && value > max) {
    throw new ApiError(400, `${field.replaceAll('_', ' ')} cannot be more than ${max}.`);
  }
  payload[field] = integer ? Math.round(value) : value;
}

async function validatePayload(moduleKey, payload) {
  if (['projects', 'tasks'].includes(moduleKey) && Object.prototype.hasOwnProperty.call(payload, 'progress')) {
    normalizeNumber(payload, 'progress', { min: 0, max: 100, integer: true });
  }

  if (moduleKey === 'employees') {
    normalizeNumber(payload, 'salary', { min: 0 });
    if (payload.role && !['Admin', 'Manager', 'Employee'].includes(payload.role)) {
      throw new ApiError(400, 'Role must be Admin, Manager, or Employee.');
    }
  }
  if (moduleKey === 'inventory') {
    normalizeNumber(payload, 'quantity', { min: 0, integer: true });
    normalizeNumber(payload, 'price', { min: 0 });
  }
  if (moduleKey === 'sales') {
    normalizeNumber(payload, 'total_amount', { min: 0 });
    await ensureExists('customers', payload.customer_id, 'Invalid customer ID. Please select an existing customer.');
  }
  if (moduleKey === 'finance') {
    normalizeNumber(payload, 'amount', { min: 0 });
  }
  if (moduleKey === 'projects') {
    await ensureExists(
      'employees',
      payload.manager_id,
      'Invalid manager ID. Please use an existing employee with Manager or Admin role.',
      'AND role IN ("Manager", "Admin")'
    );
  }
  if (moduleKey === 'tasks') {
    await ensureExists('projects', payload.project_id, 'Invalid project ID. Please use an existing project.');
    await ensureExists('employees', payload.assigned_to, 'Invalid assigned employee ID. Please use an existing employee.');
  }
  if (moduleKey === 'notifications') {
    await ensureExists('users', payload.user_id, 'Invalid user ID. Please use an existing user.');
  }
  if (moduleKey === 'messages') {
    await ensureExists('users', payload.sender_id, 'Invalid sender ID. Please use an existing user.');
    await ensureExists('users', payload.receiver_id, 'Invalid receiver ID. Please use an existing user.');
  }
}

function createCrudController(model, label, moduleKey) {
  const moduleName = moduleKey === 'employees' ? 'Team' : titleCase(moduleKey);

  return {
    list: asyncHandler(async (req, res) => {
      const result = await model.findAll(req.query);
      res.json({
        data: result.rows,
        meta: {
          total: result.total,
          page: Number(req.query.page || 1),
          limit: Number(req.query.limit || 10)
        }
      });
    }),

    get: asyncHandler(async (req, res) => {
      const item = await model.findById(req.params.id);
      if (!item) {
        throw new ApiError(404, `${label} not found.`);
      }
      res.json({ data: item });
    }),

    create: asyncHandler(async (req, res) => {
      await validatePayload(moduleKey, req.body);
      if (moduleKey === 'employees') {
        req.body.employee_code = await nextEmployeeCode(req.body.role || 'Employee');
      }
      const item = await model.create(req.body);
      await logActivity('Created', moduleName, `${label} ${item.employee_code || `#${item.id}`} was created.`);
      res.status(201).json({ data: item, message: `${label} created successfully.` });
    }),

    update: asyncHandler(async (req, res) => {
      const existing = await model.findById(req.params.id);
      if (!existing) {
        throw new ApiError(404, `${label} not found.`);
      }
      await validatePayload(moduleKey, req.body);
      if (moduleKey === 'employees') {
        delete req.body.employee_code;
        if (req.body.role && req.body.role !== existing.role) {
          req.body.employee_code = await nextEmployeeCode(req.body.role, req.params.id);
        }
      }
      const item = await model.update(req.params.id, req.body);
      await logActivity('Updated', moduleName, `${label} ${item.employee_code || `#${item.id}`} was updated.`);
      res.json({ data: item, message: `${label} updated successfully.` });
    }),

    remove: asyncHandler(async (req, res) => {
      const existing = await model.findById(req.params.id);
      const deleted = await model.remove(req.params.id);
      if (!deleted) {
        throw new ApiError(404, `${label} not found.`);
      }
      await logActivity('Deleted', moduleName, `${label} ${existing?.employee_code || `#${req.params.id}`} was deleted.`);
      res.json({ message: `${label} deleted successfully.` });
    })
  };
}

module.exports = createCrudController;
