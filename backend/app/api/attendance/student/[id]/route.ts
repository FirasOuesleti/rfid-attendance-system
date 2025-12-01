import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

interface Params {
  params: { id: string };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const user = await requireAuth(req, ['STUDENT', 'TEACHER', 'ADMIN']);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const studentId = parseInt(params.id, 10);
    if (isNaN(studentId)) {
      return NextResponse.json({ error: 'Invalid student id' }, { status: 400 });
    }

    // TODO: vérifier que l’étudiant est bien lié à l’utilisateur loggé si role = STUDENT

    const attendance = await prisma.attendance.findMany({
      where: { studentId },
      include: {
        course: {
          include: {
            module: true,
          },
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    return NextResponse.json({ attendance });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
