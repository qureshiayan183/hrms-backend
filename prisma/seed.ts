import { PrismaClient, Role, EmployeeStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Start seeding database...');

  // 1. Clean database
  await prisma.payroll.deleteMany();
  await prisma.leave.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.user.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.department.deleteMany();

  // 2. Create Departments
  const hrDept = await prisma.department.create({
    data: { name: 'Human Resources', description: 'HR and talent acquisition management' },
  });

  const engDept = await prisma.department.create({
    data: { name: 'Engineering', description: 'Software engineering and product development' },
  });

  const salesDept = await prisma.department.create({
    data: { name: 'Sales', description: 'Business development and client acquisition' },
  });

  const financeDept = await prisma.department.create({
    data: { name: 'Finance', description: 'Accounts and financial operations' },
  });

  console.log('✅ Created default departments');

  // 3. Create Admin Employee
  const adminEmployee = await prisma.employee.create({
    data: {
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@hrms.com',
      phone: '1234567890',
      designation: 'IT Director',
      baseSalary: 120000.00,
      status: EmployeeStatus.ACTIVE,
      departmentId: engDept.id,
      joinDate: new Date(),
    },
  });

  // 4. Create HR Employee
  const hrEmployee = await prisma.employee.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Connor',
      email: 'sarah.hr@hrms.com',
      phone: '9876543210',
      designation: 'HR Lead',
      baseSalary: 85000.00,
      status: EmployeeStatus.ACTIVE,
      departmentId: hrDept.id,
      joinDate: new Date(),
    },
  });

  // 5. Create a Manager Employee
  const managerEmployee = await prisma.employee.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.manager@hrms.com',
      phone: '5555555555',
      designation: 'Engineering Manager',
      baseSalary: 110000.00,
      status: EmployeeStatus.ACTIVE,
      departmentId: engDept.id,
      joinDate: new Date(),
    },
  });

  // 6. Create standard Employee under Manager John Doe
  const regularEmployee = await prisma.employee.create({
    data: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.employee@hrms.com',
      phone: '4444444444',
      designation: 'Software Engineer',
      baseSalary: 75000.00,
      status: EmployeeStatus.ACTIVE,
      departmentId: engDept.id,
      managerId: managerEmployee.id,
      joinDate: new Date(),
    },
  });

  console.log('✅ Created default employees');

  // 7. Create Users (hashed passwords)
  const salt = await bcrypt.genSalt(12);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const hrPassword = await bcrypt.hash('hr12345', salt);
  const managerPassword = await bcrypt.hash('manager123', salt);
  const employeePassword = await bcrypt.hash('employee123', salt);

  await prisma.user.createMany({
    data: [
      {
        email: 'admin@hrms.com',
        password: adminPassword,
        role: Role.ADMIN,
        employeeId: adminEmployee.id,
      },
      {
        email: 'sarah.hr@hrms.com',
        password: hrPassword,
        role: Role.HR,
        employeeId: hrEmployee.id,
      },
      {
        email: 'john.manager@hrms.com',
        password: managerPassword,
        role: Role.MANAGER,
        employeeId: managerEmployee.id,
      },
      {
        email: 'jane.employee@hrms.com',
        password: employeePassword,
        role: Role.EMPLOYEE,
        employeeId: regularEmployee.id,
      },
    ],
  });

  console.log('✅ Created user accounts');
  console.log('🌱 Seeding database completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
