const API = '/api';
const state = {
  token: localStorage.getItem('nexuserp_token'),
  user: JSON.parse(localStorage.getItem('nexuserp_user') || 'null'),
  view: 'dashboard',
  rows: {},
  editing: null,
  charts: [],
  dashboardFilters: {
    period: 'all',
    date: new Date().toISOString().slice(0, 10)
  }
};

const modules = {
  employees: {
    title: 'Team Members',
    icon: 'bi-people',
    endpoint: '/employees',
    fields: [
      ['employee_code', 'Member ID', 'readonly'],
      ['name', 'Name', 'text'],
      ['email', 'Email', 'email'],
      ['phone', 'Phone', 'text'],
      ['department', 'Department', 'text'],
      ['position', 'Position', 'text'],
      ['salary', 'Salary', 'number'],
      ['joining_date', 'Joining Date', 'date'],
      ['status', 'Status', 'select', ['Active', 'On Leave', 'Inactive']],
      ['role', 'Role', 'select', ['Admin', 'Manager', 'Employee']]
    ],
    columns: ['employee_code', 'name', 'role', 'email', 'department', 'status']
  },
  projects: {
    title: 'Projects',
    icon: 'bi-kanban',
    endpoint: '/projects',
    fields: [
      ['name', 'Project Name', 'text'],
      ['description', 'Description', 'textarea'],
      ['manager_id', 'Manager Member ID', 'number'],
      ['deadline', 'Deadline', 'date'],
      ['progress', 'Progress %', 'number'],
      ['status', 'Status', 'select', ['Pending', 'Active', 'Completed', 'Delayed']],
      ['priority', 'Priority', 'select', ['Low', 'Medium', 'High', 'Urgent']]
    ],
    columns: ['name', 'deadline', 'progress', 'status', 'priority']
  },
  tasks: {
    title: 'Tasks',
    icon: 'bi-check2-square',
    endpoint: '/tasks',
    fields: [
      ['title', 'Task Title', 'text'],
      ['description', 'Description', 'textarea'],
      ['project_id', 'Project ID', 'number'],
      ['assigned_to', 'Assigned Member ID', 'number'],
      ['due_date', 'Due Date', 'date'],
      ['priority', 'Priority', 'select', ['Low', 'Medium', 'High', 'Urgent']],
      ['progress', 'Progress %', 'number'],
      ['status', 'Status', 'select', ['Pending', 'In Progress', 'Completed', 'Blocked']]
    ],
    columns: ['title', 'due_date', 'priority', 'progress', 'status']
  },
  inventory: {
    title: 'Inventory',
    icon: 'bi-box-seam',
    endpoint: '/inventory',
    fields: [
      ['item_name', 'Item Name', 'text'],
      ['sku', 'SKU', 'text'],
      ['quantity', 'Quantity', 'number'],
      ['category', 'Category', 'text'],
      ['supplier', 'Supplier', 'text'],
      ['price', 'Price', 'number'],
      ['status', 'Status', 'select', ['In Stock', 'Low Stock', 'Out of Stock']]
    ],
    columns: ['item_name', 'sku', 'quantity', 'category', 'status']
  },
  sales: {
    title: 'Sales',
    icon: 'bi-receipt',
    endpoint: '/sales',
    fields: [
      ['invoice_number', 'Invoice Number', 'text'],
      ['customer_id', 'Customer ID', 'number'],
      ['sale_date', 'Sale Date', 'date'],
      ['total_amount', 'Total Amount', 'number'],
      ['status', 'Status', 'select', ['Draft', 'Paid', 'Pending', 'Overdue']],
      ['payment_method', 'Payment Method', 'text']
    ],
    columns: ['invoice_number', 'customer_id', 'sale_date', 'total_amount', 'status']
  },
  customers: {
    title: 'Customers',
    icon: 'bi-person-hearts',
    endpoint: '/customers',
    fields: [
      ['customer_name', 'Customer Name', 'text'],
      ['email', 'Email', 'email'],
      ['phone', 'Phone', 'text'],
      ['address', 'Address', 'text'],
      ['company_name', 'Company Name', 'text'],
      ['status', 'Status', 'select', ['Active', 'Prospect', 'Inactive']]
    ],
    columns: ['customer_name', 'email', 'phone', 'company_name', 'status']
  },
  finance: {
    title: 'Finance',
    icon: 'bi-cash-coin',
    endpoint: '/finance',
    fields: [
      ['type', 'Type', 'select', ['income', 'expense']],
      ['category', 'Category', 'text'],
      ['amount', 'Amount', 'number'],
      ['record_date', 'Record Date', 'date'],
      ['description', 'Description', 'text'],
      ['status', 'Status', 'select', ['Planned', 'Approved', 'Paid', 'Received']]
    ],
    columns: ['type', 'category', 'amount', 'record_date', 'status']
  },
  notifications: {
    title: 'Notifications',
    icon: 'bi-bell',
    endpoint: '/notifications',
    fields: [
      ['title', 'Title', 'text'],
      ['message', 'Message', 'text'],
      ['type', 'Type', 'select', ['info', 'success', 'warning', 'danger']],
      ['is_read', 'Read', 'select', ['0', '1']],
      ['user_id', 'User ID', 'number']
    ],
    columns: ['title', 'message', 'type', 'is_read', 'created_at']
  },
  messages: {
    title: 'Messages',
    icon: 'bi-chat-dots',
    endpoint: '/messages',
    fields: [
      ['sender_id', 'Sender ID', 'number'],
      ['receiver_id', 'Receiver ID', 'number'],
      ['subject', 'Subject', 'text'],
      ['body', 'Message', 'textarea'],
      ['is_read', 'Read', 'select', ['0', '1']]
    ],
    columns: ['subject', 'sender_id', 'receiver_id', 'is_read', 'created_at']
  }
};

const roleAccess = {
  admin: {
    nav: ['dashboard', 'employees', 'projects', 'tasks', 'inventory', 'sales', 'customers', 'reports', 'finance', 'messages', 'settings'],
    create: Object.keys(modules),
    update: Object.keys(modules),
    delete: Object.keys(modules)
  },
  manager: {
    nav: ['dashboard', 'employees', 'projects', 'tasks', 'inventory', 'sales', 'customers', 'reports', 'finance', 'messages', 'settings'],
    create: ['projects', 'tasks', 'inventory', 'sales', 'customers', 'notifications', 'messages'],
    update: ['projects', 'tasks', 'inventory', 'sales', 'customers', 'notifications', 'messages'],
    delete: []
  },
  employee: {
    nav: ['dashboard', 'projects', 'tasks', 'notifications', 'messages', 'settings'],
    create: ['messages'],
    update: ['messages'],
    delete: []
  }
};

const navItems = [
  ['dashboard', 'Dashboard', 'bi-grid-1x2'],
  ['employees', 'Team', 'bi-people'],
  ['projects', 'Projects', 'bi-kanban'],
  ['tasks', 'Tasks', 'bi-check2-square'],
  ['inventory', 'Inventory', 'bi-box-seam'],
  ['sales', 'Sales', 'bi-receipt'],
  ['customers', 'Customers', 'bi-person-hearts'],
  ['reports', 'Reports', 'bi-file-earmark-bar-graph'],
  ['finance', 'Finance', 'bi-cash-coin'],
  ['messages', 'Messages', 'bi-chat-dots'],
  ['settings', 'Settings', 'bi-gear']
];

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];

function currentRole() {
  return (state.user?.role || 'employee').toLowerCase();
}

function can(action, moduleId) {
  return roleAccess[currentRole()]?.[action]?.includes(moduleId);
}

function canView(view) {
  return roleAccess[currentRole()]?.nav?.includes(view);
}

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${state.token}`
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
}

function toast(message, tone = 'success') {
  const toastEl = qs('#appToast');
  qs('#toastMessage').textContent = message;
  toastEl.className = `toast align-items-center border-0 text-bg-${tone === 'error' ? 'danger' : 'success'}`;
  bootstrap.Toast.getOrCreateInstance(toastEl).show();
}

function setAuth(user, token) {
  state.user = user;
  state.token = token;
  localStorage.setItem('nexuserp_token', token);
  localStorage.setItem('nexuserp_user', JSON.stringify(user));
  renderShell();
}

function logout() {
  localStorage.removeItem('nexuserp_token');
  localStorage.removeItem('nexuserp_user');
  state.token = null;
  state.user = null;
  state.view = 'dashboard';
  qs('#appView').classList.add('d-none');
  qs('#authView').classList.remove('d-none');
}

function initials(name = 'Nexus Admin') {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

function renderShell() {
  qs('#authView').classList.add('d-none');
  qs('#appView').classList.remove('d-none');
  qs('#profileName').textContent = state.user?.name || 'Nexus User';
  qs('#profileInitials').textContent = initials(state.user?.name);
  renderNav();
  if (!canView(state.view)) state.view = 'dashboard';
  navigate(state.view);
}

function renderNav() {
  qs('#navMenu').innerHTML = navItems.filter(([id]) => canView(id)).map(([id, label, icon]) => `
    <button class="nav-link ${state.view === id ? 'active' : ''}" data-view="${id}">
      <i class="bi ${icon}"></i>
      <span>${label}</span>
    </button>
  `).join('');
}

function destroyCharts() {
  state.charts.forEach((chart) => chart.destroy());
  state.charts = [];
}

function formatValue(value, key = '') {
  if (value === null || value === undefined || value === '') return '-';
  if (key.includes('amount') || key === 'salary' || key === 'price') {
    return `$${Number(value).toLocaleString()}`;
  }
  if (key.includes('date') || key === 'created_at') {
    return String(value).slice(0, 10);
  }
  if (key === 'is_read') return Number(value) ? 'Read' : 'Unread';
  return String(value);
}

function formatDateTime(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function badge(value) {
  return `<span class="badge-soft">${formatValue(value)}</span>`;
}

function setContent(html) {
  destroyCharts();
  qs('#content').innerHTML = html;
}

function renderErrorState(message, view = state.view) {
  setContent(`
    <div class="glass-card empty-state">
      <i class="bi bi-exclamation-triangle fs-1 d-block mb-3"></i>
      <h5>Could not load this page</h5>
      <p class="muted mb-3">${message}</p>
      <button class="btn btn-primary" data-view="${view}">
        <i class="bi bi-arrow-clockwise me-2"></i>Retry
      </button>
    </div>
  `);
}

async function renderDashboard() {
  setContent('<div class="loading-skeleton"></div>');
  const params = new URLSearchParams(state.dashboardFilters);
  const data = await request(`/dashboard?${params.toString()}`);
  const k = data.kpis;
  setContent(`
    <div class="page-head">
      <div>
        <p class="eyebrow">Workspace overview</p>
        <h2>Dashboard</h2>
      </div>
      <button class="btn btn-primary" data-action="quick-create"><i class="bi bi-plus-lg me-2"></i>Quick action</button>
    </div>
    <div class="dashboard-filters mb-4">
      <div class="filter-group">
        <label class="form-label mb-1">Period</label>
        <select class="form-select" id="dashboardPeriod">
          <option value="all" ${state.dashboardFilters.period === 'all' ? 'selected' : ''}>All time</option>
          <option value="month" ${state.dashboardFilters.period === 'month' ? 'selected' : ''}>Month</option>
          <option value="week" ${state.dashboardFilters.period === 'week' ? 'selected' : ''}>Week</option>
          <option value="date" ${state.dashboardFilters.period === 'date' ? 'selected' : ''}>Specific date</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="form-label mb-1">Date</label>
        <input class="form-control" id="dashboardDate" type="date" value="${state.dashboardFilters.date}">
      </div>
      <span class="badge-soft">${data.filters.startDate ? `${data.filters.startDate} to ${data.filters.endDate}` : 'All records'}</span>
    </div>
    <div class="glass-card welcome-card mb-4">
      <div>
        <p class="eyebrow">Welcome back</p>
        <h3>${state.user?.name || 'Nexus User'}</h3>
        <p class="muted mb-0">Track operational health across people, projects, revenue, inventory, customers, and finance.</p>
      </div>
      <div class="quick-actions">
        ${can('create', 'employees') ? '<button class="btn btn-light" data-add="employees"><i class="bi bi-person-plus me-2"></i>Team member</button>' : ''}
        ${can('create', 'projects') ? '<button class="btn btn-light" data-add="projects"><i class="bi bi-kanban me-2"></i>Project</button>' : ''}
        ${can('create', 'tasks') ? '<button class="btn btn-light" data-add="tasks"><i class="bi bi-check2-square me-2"></i>Task</button>' : ''}
        ${can('create', 'sales') ? '<button class="btn btn-light" data-add="sales"><i class="bi bi-receipt me-2"></i>Invoice</button>' : ''}
      </div>
    </div>
    <div class="row g-3 mb-4">
      ${kpi('Revenue', `$${k.revenue.toLocaleString()}`, 'bi-graph-up-arrow')}
      ${kpi('Team Members', k.employees, 'bi-people')}
      ${kpi('Active Projects', k.activeProjects, 'bi-kanban')}
      ${kpi('Pending Tasks', k.pendingTasks, 'bi-check2-square')}
      ${kpi('Low Stock', k.lowStock, 'bi-exclamation-triangle')}
      ${kpi('Customers', k.customers, 'bi-person-hearts')}
    </div>
    <div class="row g-4">
      <div class="col-xl-8">
        <div class="glass-card chart-card"><h5>Monthly Sales</h5><canvas id="salesChart"></canvas></div>
      </div>
      <div class="col-xl-4">
        <div class="glass-card chart-card"><h5>Project Status</h5><canvas id="statusChart"></canvas></div>
      </div>
      <div class="col-xl-6">
        <div class="glass-card chart-card"><h5>Team Performance</h5><canvas id="teamChart"></canvas></div>
      </div>
      <div class="col-xl-6">
        <div class="glass-card chart-card"><h5>Finance Flow</h5><canvas id="financeChart"></canvas></div>
      </div>
      <div class="col-lg-7">
        <div class="glass-card"><h5>Recent Activity</h5>${activityList(data.activities)}</div>
      </div>
      <div class="col-lg-5">
        <div class="glass-card"><h5>Notifications</h5>${notificationList(data.notifications)}</div>
      </div>
    </div>
  `);
  animateCounters();
  buildCharts(data.charts);
}

function kpi(label, value, icon) {
  return `
    <div class="col-sm-6 col-xl-2">
      <div class="kpi-card">
        <div class="d-flex justify-content-between mb-3">
          <div class="kpi-icon"><i class="bi ${icon}"></i></div>
          <span class="badge-soft">Live</span>
        </div>
        <p class="mb-1">${label}</p>
        <h3 class="counter" data-target="${String(value).replace(/[^0-9.]/g, '')}" data-prefix="${String(value).startsWith('$') ? '$' : ''}">0</h3>
      </div>
    </div>
  `;
}

function activityList(rows) {
  if (!rows?.length) return '<div class="empty-state">No recent activity yet.</div>';
  return rows.map((row) => `
    <div class="activity-item">
      <div class="d-flex align-items-center gap-3">
        <span class="timeline-dot"></span>
        <div><strong>${row.action} ${row.module}</strong><p class="muted mb-0">${row.description}</p></div>
      </div>
      <small class="muted">${formatDateTime(row.created_at)}</small>
    </div>
  `).join('');
}

function notificationList(rows) {
  if (!rows?.length) return '<div class="empty-state">No notifications.</div>';
  return rows.map((row) => `
    <div class="activity-item">
      <div><strong>${row.title}</strong><p class="muted mb-0">${row.message}</p></div>
      ${badge(row.type)}
    </div>
  `).join('');
}

function animateCounters() {
  qsa('.counter').forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const prefix = el.dataset.prefix || '';
    let current = 0;
    const step = Math.max(target / 28, 1);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = `${prefix}${Math.round(current).toLocaleString()}`;
    }, 18);
  });
}

function buildCharts(charts) {
  const color = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
  const green = getComputedStyle(document.documentElement).getPropertyValue('--brand-2').trim();
  const yellow = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const red = getComputedStyle(document.documentElement).getPropertyValue('--danger').trim();

  state.charts.push(new Chart(qs('#salesChart'), {
    type: 'line',
    data: { labels: charts.salesLabels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], datasets: [{ label: 'Sales', data: charts.monthlySales, borderColor: color, backgroundColor: 'rgba(37,99,235,.12)', fill: true, tension: 0.42 }] },
    options: chartOptions()
  }));
  state.charts.push(new Chart(qs('#statusChart'), {
    type: 'doughnut',
    data: { labels: ['Pending', 'Active', 'Completed', 'Delayed'], datasets: [{ data: charts.projectStatus, backgroundColor: [yellow, color, green, red] }] },
    options: chartOptions()
  }));
  state.charts.push(new Chart(qs('#teamChart'), {
    type: 'bar',
    data: { labels: charts.teamLabels || ['Ops', 'Sales', 'Finance', 'Tech', 'People'], datasets: [{ label: 'Score', data: charts.teamPerformance, backgroundColor: [color, green, yellow, '#6366f1', red, '#14b8a6'], borderRadius: 10 }] },
    options: chartOptions()
  }));
  state.charts.push(new Chart(qs('#financeChart'), {
    type: 'pie',
    data: { labels: charts.financeLabels || ['Income Q1', 'Expense Q1', 'Income Q2', 'Expense Q2', 'Income Q3', 'Expense Q3'], datasets: [{ data: charts.financeFlow, backgroundColor: [green, red, green, red, green, red] }] },
    options: chartOptions()
  }));
}

function chartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--muted') } } },
    scales: { x: { ticks: { color: '#8b95a5' }, grid: { display: false } }, y: { ticks: { color: '#8b95a5' }, grid: { color: 'rgba(148,163,184,.16)' } } }
  };
}

async function renderModule(id, search = '') {
  const config = modules[id];
  setContent('<div class="loading-skeleton"></div>');
  const result = await request(`${config.endpoint}?limit=50&search=${encodeURIComponent(search)}`);
  state.rows[id] = result.data;
  setContent(`
    <div class="page-head">
      <div>
        <p class="eyebrow">Manage records</p>
        <h2>${config.title}</h2>
      </div>
      ${can('create', id) ? `<button class="btn btn-primary" data-add="${id}"><i class="bi bi-plus-lg me-2"></i>Add ${config.title.slice(0, -1)}</button>` : ''}
    </div>
    <div class="table-panel">
      <div class="table-toolbar">
        <div class="global-search">
          <i class="bi bi-search"></i>
          <input class="module-search" value="${search}" placeholder="Search ${config.title.toLowerCase()}...">
        </div>
        <span class="badge-soft">${result.meta.total} records</span>
      </div>
      ${renderTable(id, result.data)}
    </div>
  `);
}

function renderTable(id, rows) {
  const config = modules[id];
  const showActions = can('update', id) || can('delete', id);
  if (!rows.length) {
    return `<div class="empty-state"><i class="bi ${config.icon} fs-1 d-block mb-2"></i>No ${config.title.toLowerCase()} found.</div>`;
  }
  return `
    <div class="table-responsive">
      <table class="table align-middle">
        <thead><tr>${config.columns.map((col) => `<th>${col.replaceAll('_', ' ')}</th>`).join('')}${showActions ? '<th class="text-end">Actions</th>' : ''}</tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              ${config.columns.map((col) => `<td>${['status', 'priority', 'type', 'is_read'].includes(col) ? badge(row[col]) : formatValue(row[col], col)}</td>`).join('')}
              ${showActions ? `<td class="text-end">
                ${can('update', id) ? `<button class="btn btn-sm btn-light" data-edit="${id}:${row.id}" title="Edit"><i class="bi bi-pencil"></i></button>` : ''}
                ${can('delete', id) ? `<button class="btn btn-sm btn-outline-danger" data-delete="${id}:${row.id}" title="Delete"><i class="bi bi-trash"></i></button>` : ''}
              </td>` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function openEntityModal(id, record = null) {
  if (!record && !can('create', id)) {
    toast('You do not have permission to add this record.', 'error');
    return;
  }
  if (record && !can('update', id)) {
    toast('You do not have permission to edit this record.', 'error');
    return;
  }
  const config = modules[id];
  state.editing = { module: id, id: record?.id || null };
  qs('#entityModalTitle').textContent = `${record ? 'Edit' : 'Add'} ${config.title.slice(0, -1)}`;
  qs('#entityFields').innerHTML = config.fields.map(([name, label, type, options]) => {
    const value = record?.[name] ?? '';
    if (type === 'readonly') {
      return `<div class="col-md-6"><label class="form-label">${label}</label><input class="form-control" type="text" name="${name}" value="${value || 'Auto-generated after save'}" readonly disabled></div>`;
    }
    if (type === 'select') {
      return `<div class="col-md-6"><label class="form-label">${label}</label><select class="form-select" name="${name}">${options.map((option) => `<option value="${option}" ${String(value) === String(option) ? 'selected' : ''}>${option}</option>`).join('')}</select></div>`;
    }
    if (type === 'textarea') {
      return `<div class="col-12"><label class="form-label">${label}</label><textarea class="form-control" name="${name}" rows="3">${value || ''}</textarea></div>`;
    }
    const cleanValue = type === 'date' && value ? String(value).slice(0, 10) : value;
    const required = ['name', 'title', 'item_name', 'customer_name', 'invoice_number', 'sale_date', 'total_amount'].includes(name) ? 'required' : '';
    const progressLimits = name === 'progress' ? 'min="0" max="100" step="1"' : '';
    const nonNegative = ['salary', 'quantity', 'price', 'total_amount', 'amount'].includes(name) ? 'min="0"' : '';
    return `<div class="col-md-6"><label class="form-label">${label}</label><input class="form-control" type="${type}" name="${name}" value="${cleanValue || ''}" ${required} ${progressLimits || nonNegative}></div>`;
  }).join('');
  bootstrap.Modal.getOrCreateInstance(qs('#entityModal')).show();
}

async function saveEntity(event) {
  event.preventDefault();
  try {
    const formData = new FormData(event.target);
    const payload = Object.fromEntries(formData.entries());
    const config = modules[state.editing.module];
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '') payload[key] = null;
    });
    if (Object.prototype.hasOwnProperty.call(payload, 'progress')) {
      const progress = Number(payload.progress);
      if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
        toast('Progress must be between 0 and 100 percent.', 'error');
        return;
      }
      payload.progress = Math.round(progress);
    }
    const path = state.editing.id ? `${config.endpoint}/${state.editing.id}` : config.endpoint;
    const method = state.editing.id ? 'PUT' : 'POST';
    await request(path, { method, body: JSON.stringify(payload) });
    bootstrap.Modal.getInstance(qs('#entityModal')).hide();
    toast(`${config.title.slice(0, -1)} saved`);
    renderModule(state.editing.module);
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteEntity(id, recordId) {
  const config = modules[id];
  if (!confirm(`Delete this ${config.title.slice(0, -1).toLowerCase()}?`)) return;
  await request(`${config.endpoint}/${recordId}`, { method: 'DELETE' });
  toast(`${config.title.slice(0, -1)} deleted`);
  renderModule(id);
}

function renderReports() {
  setContent(`
    <div class="page-head">
      <div><p class="eyebrow">Exports and insights</p><h2>Reports</h2></div>
      <div class="d-flex gap-2"><button class="btn btn-light" data-export="all"><i class="bi bi-filetype-csv me-2"></i>Export CSV</button><button class="btn btn-primary" data-print-report><i class="bi bi-filetype-pdf me-2"></i>Download PDF</button></div>
    </div>
    <div class="row g-4">
      ${[
        ['employees', 'Team Member Reports'],
        ['sales', 'Sales Reports'],
        ['inventory', 'Inventory Reports'],
        ['finance', 'Financial Reports'],
        ['projects', 'Project Reports'],
        ['tasks', 'Task Reports']
      ].filter(([moduleId]) => canView(moduleId)).map(([moduleId, title], index) => `
        <div class="col-md-6 col-xl-4">
          <div class="glass-card h-100">
            <span class="badge-soft">Report ${index + 1}</span>
            <h5 class="mt-3">${title}</h5>
            <p class="muted">Generate filtered summaries with printable layouts and CSV-ready operational data.</p>
            <button class="btn btn-light btn-sm" data-export="${moduleId}"><i class="bi bi-download me-2"></i>Prepare export</button>
          </div>
        </div>
      `).join('')}
    </div>
  `);
}

function renderSettings() {
  setContent(`
    <div class="page-head"><div><p class="eyebrow">Account controls</p><h2>Settings</h2></div></div>
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="glass-card">
          <h5>Profile settings</h5>
          ${settingRow('Name', state.user?.name || 'Nexus User')}
          ${settingRow('Email', state.user?.email || 'admin@nexuserp.com')}
          ${settingRow('Role', state.user?.role || 'admin')}
          ${settingRow('Change password', 'Protected action')}
        </div>
      </div>
      <div class="col-lg-5">
        <div class="glass-card">
          <h5>Preferences</h5>
          ${settingRow('Theme', 'Dark and light mode')}
          ${settingRow('Notifications', 'Task, stock, message, and deadline alerts')}
          ${settingRow('Session', 'JWT persisted locally')}
        </div>
      </div>
    </div>
  `);
}

function settingRow(label, value) {
  return `<div class="setting-row"><strong>${label}</strong><span class="muted">${value}</span></div>`;
}

async function renderMessages() {
  await renderModule('messages');
}

async function navigate(view) {
  if (!canView(view)) {
    toast('You do not have access to that area.', 'error');
    view = 'dashboard';
  }
  state.view = view;
  renderNav();
  qs('#sidebar').classList.remove('open');
  try {
    if (view === 'dashboard') return renderDashboard();
    if (view === 'reports') return renderReports();
    if (view === 'settings') return renderSettings();
    if (modules[view]) return renderModule(view);
  } catch (error) {
    toast(error.message, 'error');
    if (error.status === 401 || error.message.toLowerCase().includes('token')) {
      logout();
      return;
    }
    renderErrorState(error.message, view);
  }
}

function csvEscape(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

async function exportModule(moduleId) {
  const config = modules[moduleId];
  const result = await request(`${config.endpoint}?limit=100`);
  const fields = ['id', ...config.columns, 'created_at'];
  const rows = result.data.map((row) => fields.map((field) => csvEscape(row[field])).join(','));
  const blob = new Blob([[fields.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${moduleId}-report.csv`;
  link.click();
  URL.revokeObjectURL(url);
  toast(`${config.title} export prepared`);
}

function bindEvents() {
  qsa('[data-auth-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      qsa('[data-auth-tab]').forEach((tab) => tab.classList.remove('active'));
      button.classList.add('active');
      ['login', 'register', 'forgot'].forEach((name) => qs(`#${name}Form`).classList.toggle('d-none', button.dataset.authTab !== name));
    });
  });

  qs('#loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const payload = Object.fromEntries(new FormData(event.target).entries());
      const data = await request('/auth/login', { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } });
      setAuth(data.user, data.token);
      toast('Welcome to NexusERP');
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  qs('#registerForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const payload = Object.fromEntries(new FormData(event.target).entries());
      const data = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } });
      setAuth(data.user, data.token);
      toast('Account created');
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  qs('#forgotForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.target).entries());
    const data = await request('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } });
    toast(data.message);
  });

  document.body.addEventListener('click', async (event) => {
    const viewButton = event.target.closest('[data-view]');
    const addButton = event.target.closest('[data-add]');
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');
    const actionButton = event.target.closest('[data-action]');
    const exportButton = event.target.closest('[data-export]');
    const printButton = event.target.closest('[data-print-report]');
    if (viewButton) navigate(viewButton.dataset.view);
    if (addButton) openEntityModal(addButton.dataset.add);
    if (actionButton?.dataset.action === 'quick-create') {
      const moduleId = roleAccess[currentRole()].create.find((id) => modules[id]);
      moduleId ? openEntityModal(moduleId) : toast('No quick actions are available for your role.', 'error');
    }
    if (editButton) {
      const [id, recordId] = editButton.dataset.edit.split(':');
      const record = state.rows[id].find((row) => String(row.id) === recordId);
      openEntityModal(id, record);
    }
    if (deleteButton) {
      const [id, recordId] = deleteButton.dataset.delete.split(':');
      await deleteEntity(id, recordId);
    }
    if (exportButton) {
      if (exportButton.dataset.export === 'all') {
        toast('Choose a report card below to export a specific CSV.');
      } else {
        try {
          await exportModule(exportButton.dataset.export);
        } catch (error) {
          toast(error.message, 'error');
        }
      }
    }
    if (printButton) window.print();
  });

  qs('#entityForm').addEventListener('submit', saveEntity);
  qs('#logoutBtn').addEventListener('click', logout);
  qs('#dropdownLogout').addEventListener('click', logout);
  qs('#sidebarToggle').addEventListener('click', () => {
    if (window.matchMedia('(max-width: 992px)').matches) {
      qs('#sidebar').classList.toggle('open');
      return;
    }
    qs('#appView').classList.toggle('sidebar-collapsed');
  });
  qs('#themeToggle').addEventListener('click', () => {
    const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    document.body.dataset.theme = next;
    localStorage.setItem('nexuserp_theme', next);
    if (state.view === 'dashboard') renderDashboard();
  });
  qs('#globalSearch').addEventListener('input', (event) => {
    const query = event.target.value.trim();
    if (modules[state.view]) renderModule(state.view, query);
  });
  document.body.addEventListener('input', (event) => {
    if (event.target.classList.contains('module-search')) {
      renderModule(state.view, event.target.value.trim());
    }
  });
  document.body.addEventListener('change', (event) => {
    if (event.target.id === 'dashboardPeriod') {
      state.dashboardFilters.period = event.target.value;
      renderDashboard();
    }
    if (event.target.id === 'dashboardDate') {
      state.dashboardFilters.date = event.target.value || new Date().toISOString().slice(0, 10);
      if (state.dashboardFilters.period === 'all') state.dashboardFilters.period = 'date';
      renderDashboard();
    }
  });
}

function boot() {
  document.body.dataset.theme = localStorage.getItem('nexuserp_theme') || 'light';
  bindEvents();
  if (state.token && state.user) {
    renderShell();
  }
}

boot();
