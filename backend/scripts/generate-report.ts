// scripts/generate-report.ts
import { PrismaClient, AttendanceStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const start = new Date('2025-11-01T00:00:00.000Z');
  const end = new Date('2025-11-30T23:59:59.999Z');

  console.log(`Generating reports from ${start.toISOString()} to ${end.toISOString()}`);

  const students = await prisma.student.findMany();

  for (const student of students) {
    const attendance = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
        timestamp: {
          gte: start,
          lte: end,
        },
      },
    });

    const totalClasses = attendance.length;
    const presentCount = attendance.filter(
      (a) => a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE
    ).length;
    const absentCount = attendance.filter(
      (a) => a.status === AttendanceStatus.ABSENT || a.status === AttendanceStatus.EXCUSED
    ).length;

    const absenceRate =
      totalClasses > 0 ? (absentCount / totalClasses) * 100 : 0;

    await prisma.attendanceReport.create({
      data: {
        studentId: student.id,
        reportStart: start,
        reportEnd: end,
        totalClasses,
        presentCount,
        absentCount,
        absenceRate,
      },
    });

    console.log(`Report generated for student ${student.id}`);
  }

  console.log('All reports generated.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
