# NexusERP

NexusERP is a modern general-purpose ERP web application for managing employees, projects, tasks, inventory, sales, customers, reports, finance records, notifications, messages, and team activity.

It is intentionally not industry-specific, so the same platform can fit a startup MVP demo, internship project, final year project, portfolio build, or internal operations dashboard.

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript, Bootstrap 5
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT, bcryptjs password hashing
- Charts: Chart.js

## Features

- Login, register, forgot password UI
- JWT protected API routes
- Role-aware access for Admin, Manager, Employee
- Collapsible responsive sidebar
- Sticky top navigation with global search
- Dashboard KPI cards, animated counters, charts, activity timeline, notifications
- CRUD APIs and UI for employees, projects, tasks, inventory, customers, sales, finance, notifications, and messages
- Reports screen with PDF and CSV export actions ready for integration
- Dark mode, loading states, empty states, tooltips, modals, toasts, pagination-ready API responses
- Modular MVC-style Express structure
- MySQL schema with primary keys, foreign keys, and relationships

## Folder Structure

```text
NexusERP/
  database/
    schema.sql
    seed.js
  public/
    index.html
    assets/
      css/styles.css
      js/app.js
  src/
    config/db.js
    controllers/
    middleware/
    models/
    routes/
    utils/
  .env.example
  package.json
  server.js
```

## Installation

1. Install Node.js and MySQL.
2. Install project dependencies:

```bash
npm install
```

3. Create an environment file:

```bash
copy .env.example .env
```

4. Update `.env` with your MySQL credentials:

```env
PORT=5000
JWT_SECRET=replace-this-with-a-long-random-secret
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=nexuserp
```

## MySQL Setup

Option 1: import the schema manually:

```bash
mysql -u root -p < database/schema.sql
```

Option 2: create the database and seed sample records:

```bash
npm run seed
```

The seed command creates sample users, employees, projects, tasks, inventory records, customers, sales, finance records, notifications, messages, and activity logs.

## Run the App

Development mode:

```bash
npm run dev
```

Production-style start:

```bash
npm start
```

Open:

```text
http://localhost:5000
```

The frontend is served by Express from the `public` folder, so there is no separate frontend server.

## Sample Login Credentials

```text
Admin
Email: admin@nexuserp.com
Password: Admin@123

Manager
Email: manager@nexuserp.com
Password: Admin@123

Employee
Email: employee@nexuserp.com
Password: Admin@123
```

## API Overview

All protected routes require:

```http
Authorization: Bearer <jwt-token>
```

Main routes:

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/forgot-password
GET    /api/auth/me
GET    /api/dashboard

GET    /api/employees
POST   /api/employees
PUT    /api/employees/:id
DELETE /api/employees/:id

GET    /api/projects
GET    /api/tasks
GET    /api/inventory
GET    /api/customers
GET    /api/sales
GET    /api/finance
GET    /api/notifications
GET    /api/messages
```

Each module supports standard CRUD operations. Admins can delete, Admins and Managers can create/update, and all authenticated users can read.
