// scripts/seed.ts
import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const teacherPassword = await bcrypt.hash('teacher123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher@example.com' },
    update: {},
    create: {
      email: 'teacher@example.com',
      passwordHash: teacherPassword,
      role: UserRole.TEACHER,
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      email: 'student@example.com',
      passwordHash: studentPassword,
      role: UserRole.STUDENT,
    },
  });

  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      userId: teacherUser.id,
      fullName: 'Enseignant Test',
      department: 'Mécanique',
      specialization: 'Dynamique',
    },
  });

  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      fullName: 'Étudiant Test',
      department: 'Mécanique',
      level: '3ème année',
      rfidUid: '12:AB:3C:4D', // à mettre sur ta carte de test
    },
  });

  const module = await prisma.module.create({
    data: {
      name: 'Mécanique Générale',
      teacherId: teacher.id,
      department: 'Mécanique',
      semester: 'S5',
    },
  });

  const now = new Date();
  const course = await prisma.course.create({
    data: {
      moduleId: module.id,
      date: now,
      startTime: now,
      endTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
      room: 'B1',
    },
  });

  console.log('Seed completed.');
  console.log({ admin, teacherUser, studentUser, student, module, course });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
