# HRMS Backend (Node.js + PostgreSQL + Prisma + TypeScript)

This is a backend service for a Human Resource Management System (HRMS) built using Express, PostgreSQL, Prisma ORM, and TypeScript. It includes core modules for Employee management, Department structures, Attendance tracking (Clock-In/Clock-Out), Leave management, and Payroll calculation.

## Features

- **Authentication & Authorization**: Role-based Access Control (RBAC) with roles: `ADMIN`, `HR`, `MANAGER`, and `EMPLOYEE`. Security via JWT and hashed passwords (`bcryptjs`).
- **Employee & Department Management**: CRUD operations for employee profiles and department structures with parent-manager relationships.
- **Attendance Tracker**: Daily clock-in/out logging with automatic status checks (Late marking after 09:30 AM).
- **Leave Operations**: Leave applications for employees with manager/HR review processes.
- **Payroll Processing**: Automatic net salary calculation based on basic salary, allowances, and deductions.

## Project Structure

```
HRMS/
├── prisma/
│   ├── schema.prisma      # Prisma database models
│   └── seed.ts            # Database seed script
├── src/
│   ├── config/
│   │   └── prisma.ts      # Prisma Client instance
│   ├── controllers/       # Route request handlers
│   ├── middleware/        # Authentication and validation middlewares
│   ├── routes/            # API Route mappings
│   ├── schemas/           # Zod validation schemas
│   ├── utils/             # Error helper utilities
│   └── app.ts             # Express main app configuration
├── .env                   # Configuration variables
├── tsconfig.json          # TypeScript configurations
└── package.json           # Scripts and dependencies
```

## Setup & Installation

### 1. Install Dependencies
Ensure you have Node.js and npm installed on your system. Run:
```bash
npm install
```

### 2. Database Configuration
Make sure you have PostgreSQL running. Update the connection string in the `.env` file:
```env
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/<dbname>?schema=public"
```

### 3. Generate Database and Run Migrations
Run the Prisma migrations to create the database schemas and generate the Prisma Client:
```bash
npx prisma migrate dev --name init
```

### 4. Seed Database (Optional)
Run the seed script to create initial departments, employees, and user login accounts:
```bash
npm run prisma:seed
```

### 5. Start Development Server
Start the development server with live reload enabled:
```bash
npm run dev
```

The server will start on `http://localhost:5000`.

---

## Default Login Credentials (from Seed)

- **Admin Account**: `admin@hrms.com` / Password: `admin123`
- **HR Account**: `sarah.hr@hrms.com` / Password: `hr12345`
- **Manager Account**: `john.manager@hrms.com` / Password: `manager123`
- **Employee Account**: `jane.employee@hrms.com` / Password: `employee123`

---

## API Documentation

### Auth Module (`/api/v1/auth`)
- `POST /login`: Log in and get a JWT token.
- `GET /me`: Get details of the logged-in user.
- `POST /register`: Register login credentials for an existing employee (Admin/HR only).

### Employee Module (`/api/v1/employees`)
- `GET /`: Get all employees list with support for filtering and search (Admin/HR/Manager only).
- `POST /`: Create a new employee profile (Admin/HR only).
- `GET /:id`: Get details of a single employee.
- `PATCH /:id`: Update employee details (Admin/HR only).
- `DELETE /:id`: Delete an employee profile (Admin only).

### Department Module (`/api/v1/departments`)
- `GET /`: Get all departments.
- `GET /:id`: Get department details and its employees.
- `POST /`: Create a new department (Admin/HR only).
- `PATCH /:id`: Update department details (Admin/HR only).
- `DELETE /:id`: Delete a department (Admin only).

### Attendance Module (`/api/v1/attendance`)
- `POST /clock-in`: Clock in for today.
- `POST /clock-out`: Clock out for today.
- `GET /me`: View own attendance log.
- `GET /employee/:employeeId`: View logs of a specific employee (Admin/HR/Manager only).
- `POST /log`: Manually insert attendance log (Admin/HR only).

### Leave Module (`/api/v1/leaves`)
- `POST /apply`: Submit a leave application.
- `GET /me`: View own leave applications.
- `GET /`: View all leaves list (Admin/HR/Manager only).
- `PATCH /:id/review`: Approve/Reject a leave request (Admin/HR/Manager only).

### Payroll Module (`/api/v1/payroll`)
- `POST /generate`: Generate payslip for an employee (Admin/HR only).
- `PATCH /:id`: Update payroll status to PAID/FAILED (Admin/HR only).
- `GET /me`: View own payslip history.
- `GET /`: View all generated payslips (Admin/HR only).
