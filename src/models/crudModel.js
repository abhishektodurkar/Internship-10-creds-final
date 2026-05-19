const { query } = require('../config/db');

function buildWhere(search, searchFields = []) {
  if (!search || !searchFields.length) {
    return { clause: '', params: {} };
  }

  const params = { search: `%${search}%` };
  const clause = `WHERE ${searchFields.map((field) => `${field} LIKE :search`).join(' OR ')}`;
  return { clause, params };
}

function normalizePagination(page = 1, limit = 10) {
  const safePage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 10, 1), 100);
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit
  };
}

function createCrudModel(config) {
  const fields = config.fields;
  const selectable = ['id', ...fields, 'created_at', 'updated_at'].join(', ');

  return {
    async findAll({ search = '', page = 1, limit = 10 } = {}) {
      const pagination = normalizePagination(page, limit);
      const where = buildWhere(search, config.searchFields);
      const rows = await query(
        `SELECT ${selectable} FROM ${config.table} ${where.clause} ORDER BY created_at DESC LIMIT ${pagination.limit} OFFSET ${pagination.offset}`,
        where.params
      );
      const countRows = await query(
        `SELECT COUNT(*) AS total FROM ${config.table} ${where.clause}`,
        where.params
      );
      return { rows, total: countRows[0].total };
    },

    async findById(id) {
      const rows = await query(`SELECT ${selectable} FROM ${config.table} WHERE id = :id LIMIT 1`, { id });
      return rows[0];
    },

    async create(payload) {
      const data = Object.fromEntries(fields.map((field) => [field, payload[field] ?? null]));
      const columns = fields.join(', ');
      const placeholders = fields.map((field) => `:${field}`).join(', ');
      const result = await query(`INSERT INTO ${config.table} (${columns}) VALUES (${placeholders})`, data);
      return this.findById(result.insertId);
    },

    async update(id, payload) {
      const allowed = fields.filter((field) => Object.prototype.hasOwnProperty.call(payload, field));
      if (!allowed.length) {
        return this.findById(id);
      }
      const setters = allowed.map((field) => `${field} = :${field}`).join(', ');
      const params = Object.fromEntries(allowed.map((field) => [field, payload[field]]));
      await query(`UPDATE ${config.table} SET ${setters} WHERE id = :id`, { ...params, id });
      return this.findById(id);
    },

    async remove(id) {
      const result = await query(`DELETE FROM ${config.table} WHERE id = :id`, { id });
      return result.affectedRows > 0;
    }
  };
}

module.exports = createCrudModel;
