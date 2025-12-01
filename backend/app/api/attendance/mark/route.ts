import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-api-key');
    if (apiKey !== process.env.DEVICE_API_KEY) {
      return NextResponse.json({ error: 'Unauthorized device' }, { status: 401 });
    }

    const { rfidUid, deviceId, courseId } = await req.json();

    if (!rfidUid) {
      return NextResponse.json({ error: 'rfidUid is required' }, { status: 400 });
    }
    if (!courseId) {
      // MVP: on exige courseId, plus tard on utilise (deviceId + horaires)
      return NextResponse.json(
        { error: 'courseId is required for now' },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { rfidUid },
    });

    if (!student) {
      return NextResponse.json({ error: 'Unknown RFID card' }, { status: 404 });
    }

    const course = await prisma.course.findUnique({
      where: { id: Number(courseId) },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const now = new Date();

    const existing = await prisma.attendance.findFirst({
      where: { studentId: student.id, courseId: course.id },
    });

    const attendance = existing
      ? await prisma.attendance.update({
          where: { id: existing.id },
          data: {
            status: 'PRESENT',
            timestamp: now,
          },
        })
      : await prisma.attendance.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            status: 'PRESENT',
            timestamp: now,
            justified: false,
          },
        });

    return NextResponse.json({
      success: true,
      studentId: student.id,
      courseId: course.id,
      attendanceId: attendance.id,
      deviceId: deviceId ?? null,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
