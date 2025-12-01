import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await requireAuth(req, ['ADMIN']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [
    totalStudents,
    totalTeachers,
    totalModules,
    totalCourses,
    todayAttendanceCount,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.module.count(),
    prisma.course.count(),
    prisma.attendance.count({
      where: {
        timestamp: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
  ]);

  return NextResponse.json({
    totalStudents,
    totalTeachers,
    totalModules,
    totalCourses,
    todayAttendanceCount,
  });
}
