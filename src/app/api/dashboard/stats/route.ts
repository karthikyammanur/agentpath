import { AgentStatus } from '@prisma/client';
import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Use the same dev user ID as the agents API for consistency
    const userId = 'dev-user-123';

    const activeAgents = await prisma.agent.count({
      where: {
        userId,
        status: AgentStatus.RUNNING,
      },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const executionsToday = await prisma.execution.count({
      where: {
        agent: {
          userId,
        },
        createdAt: {
          gte: today,
        },
      },
    });

    const agents = await prisma.agent.findMany({
      where: {
        userId,
      },
      select: {
        status: true,
      },
    });

    const uptimePercentage =
      agents.length > 0
  ? (agents.filter((agent) => agent.status === AgentStatus.RUNNING).length / agents.length) * 100
        : 0;

    const totalExecutions = await prisma.execution.count({
      where: {
        agent: {
          userId,
        },
      },
    });

    const estimatedCost = (totalExecutions * 0.002).toFixed(2);

    const recentActivity = await prisma.execution.findMany({
      where: {
        agent: {
          userId,
        },
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const executionTrends = await prisma.execution.groupBy({
      by: ['createdAt'],
      where: {
        agent: {
          userId,
        },
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      _count: true,
    });

    const trendsByDay = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);

      const requests = executionTrends
        .filter((trend) => {
          const trendDate = new Date(trend.createdAt);
          trendDate.setHours(0, 0, 0, 0);
          return trendDate.getTime() === date.getTime();
        })
        .reduce((sum, trend) => sum + trend._count, 0);

      return {
        date: date.toISOString().split('T')[0],
        requests,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        activeAgents,
        executionsToday,
        uptimePercentage: uptimePercentage.toFixed(2),
        monthlyCost: estimatedCost,
        recentActivity: recentActivity.map((activity) => ({
          id: activity.id,
          agentName: activity.agent.name,
          status: activity.status,
          timestamp: activity.createdAt,
          duration: activity.executionTimeMs ?? 0,
        })),
        executionTrends: trendsByDay,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
