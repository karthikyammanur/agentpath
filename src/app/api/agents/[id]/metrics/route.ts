import { NextRequest, NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const agent = await prisma.agent.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!agent) {
      return NextResponse.json(
        { success: false, error: 'Agent not found' },
        { status: 404 }
      );
    }

    const [executionAggregate, lastExecution] = await Promise.all([
      prisma.execution.aggregate({
        where: { agentId: id },
        _count: { _all: true },
        _avg: { executionTimeMs: true, memoryUsageMb: true },
      }),
      prisma.execution.findFirst({
        where: { agentId: id },
        orderBy: { createdAt: 'desc' },
        select: {
          createdAt: true,
          executionTimeMs: true,
          memoryUsageMb: true,
          status: true,
        },
      }),
    ]);

    const totalExecutions = executionAggregate._count._all ?? 0;

    return NextResponse.json({
      success: true,
      data: {
        agentId: id,
        totalExecutions,
        averageExecutionTimeMs: executionAggregate._avg.executionTimeMs ?? 0,
        averageMemoryMb: executionAggregate._avg.memoryUsageMb ?? 0,
        lastExecution,
      },
    });
  } catch (error) {
    console.error('Agent metrics error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
