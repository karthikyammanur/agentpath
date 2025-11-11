import { NextRequest, NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const limitValue = Number.parseInt(limitParam ?? '50', 10);
    const limit = Number.isNaN(limitValue) ? 50 : Math.min(Math.max(limitValue, 1), 200);

    const { id } = await params;

    const logs = await prisma.executionLog.findMany({
      where: {
        agentId: id,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Get logs error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}