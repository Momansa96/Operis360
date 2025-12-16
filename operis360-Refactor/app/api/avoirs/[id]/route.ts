import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/avoirs/[id] - Récupérer un avoir par ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const avoir = await prisma.avoir.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
      include: {
        client: true,
        facture: {
          select: {
            numero: true,
            mecef_nim: true,
            mecef_code: true,
            date_emission: true,
          },
        },
      },
    });

    if (!avoir) {
      return NextResponse.json({ error: 'Avoir not found' }, { status: 404 });
    }

    return NextResponse.json(avoir);
  } catch (error: any) {
    console.error('Error fetching avoir:', error);
    return NextResponse.json(
      { error: 'Failed to fetch avoir', details: error.message },
      { status: 500 }
    );
  }
}
