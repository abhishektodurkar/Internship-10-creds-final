const express = require('express');
const createCrudController = require('../controllers/crudController');
const createCrudModel = require('../models/crudModel');
const { protect, authorize } = require('../middleware/authMiddleware');

const moduleConfigs = {
  employees: {
    label: 'Team member',
    table: 'employees',
    fields: ['employee_code', 'name', 'email', 'phone', 'department', 'position', 'salary', 'joining_date', 'status', 'role'],
    searchFields: ['employee_code', 'name', 'email', 'department', 'position'],
    permissions: {
      read: ['admin', 'manager'],
      create: ['admin'],
      update: ['admin'],
      delete: ['admin']
    }
  },
  projects: {
    label: 'Project',
    table: 'projects',
    fields: ['name', 'description', 'manager_id', 'deadline', 'progress', 'status', 'priority'],
    searchFields: ['name', 'status', 'priority'],
    permissions: {
      read: ['admin', 'manager', 'employee'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  tasks: {
    label: 'Task',
    table: 'tasks',
    fields: ['title', 'description', 'project_id', 'assigned_to', 'due_date', 'priority', 'progress', 'status'],
    searchFields: ['title', 'priority', 'status'],
    permissions: {
      read: ['admin', 'manager', 'employee'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  inventory: {
    label: 'Inventory item',
    table: 'inventory',
    fields: ['item_name', 'sku', 'quantity', 'category', 'supplier', 'price', 'status'],
    searchFields: ['item_name', 'sku', 'category', 'supplier'],
    permissions: {
      read: ['admin', 'manager'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  customers: {
    label: 'Customer',
    table: 'customers',
    fields: ['customer_name', 'email', 'phone', 'address', 'company_name', 'status'],
    searchFields: ['customer_name', 'email', 'company_name'],
    permissions: {
      read: ['admin', 'manager'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  sales: {
    label: 'Sale',
    table: 'sales',
    fields: ['invoice_number', 'customer_id', 'sale_date', 'total_amount', 'status', 'payment_method'],
    searchFields: ['invoice_number', 'status', 'payment_method'],
    permissions: {
      read: ['admin', 'manager'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  finance: {
    label: 'Finance record',
    table: 'finance',
    fields: ['type', 'category', 'amount', 'record_date', 'description', 'status'],
    searchFields: ['type', 'category', 'description', 'status'],
    permissions: {
      read: ['admin', 'manager'],
      create: ['admin'],
      update: ['admin'],
      delete: ['admin']
    }
  },
  notifications: {
    label: 'Notification',
    table: 'notifications',
    fields: ['title', 'message', 'type', 'is_read', 'user_id'],
    searchFields: ['title', 'message', 'type'],
    permissions: {
      read: ['admin', 'manager', 'employee'],
      create: ['admin', 'manager'],
      update: ['admin', 'manager'],
      delete: ['admin']
    }
  },
  messages: {
    label: 'Message',
    table: 'messages',
    fields: ['sender_id', 'receiver_id', 'subject', 'body', 'is_read'],
    searchFields: ['subject', 'body'],
    permissions: {
      read: ['admin', 'manager', 'employee'],
      create: ['admin', 'manager', 'employee'],
      update: ['admin', 'manager', 'employee'],
      delete: ['admin']
    }
  }
};

function buildCrudRouter(config, moduleKey) {
  const router = express.Router();
  const controller = createCrudController(createCrudModel(config), config.label, moduleKey);
  const permissions = config.permissions || {
    read: ['admin', 'manager', 'employee'],
    create: ['admin', 'manager'],
    update: ['admin', 'manager'],
    delete: ['admin']
  };

  router.use(protect);
  router.get('/', authorize(...permissions.read), controller.list);
  router.get('/:id', authorize(...permissions.read), controller.get);
  router.post('/', authorize(...permissions.create), controller.create);
  router.put('/:id', authorize(...permissions.update), controller.update);
  router.delete('/:id', authorize(...permissions.delete), controller.remove);
  return router;
}

module.exports = {
  moduleConfigs,
  buildCrudRouter
};
