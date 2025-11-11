import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    let userId = session?.user?.id;
    if (!userId && process.env.NODE_ENV === 'development') {
      console.log('Development mode: Using mock user for testing');
      userId = 'dev-user-123';

      try {
        await prisma.user.upsert({
          where: { id: userId },
          update: {},
          create: {
            id: userId,
            email: 'dev-user@example.com',
            name: 'Development User',
            username: 'dev-user',
          },
        });
      } catch (error) {
        console.log('Mock user already exists or error creating:', error);
      }
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const agents = await prisma.agent.findMany({
      where: {
        userId,
      },
      include: {
        _count: {
          select: {
            executions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      data: agents.map((agent) => ({
        id: agent.id,
        name: agent.name,
        description: agent.description,
        status: agent.status,
        deploymentUrl: agent.deployedUrl ?? null,
        createdAt: agent.createdAt,
        executionCount: agent._count.executions,
        language: agent.language,
      })),
    });
  } catch (error) {
    console.error('Agents list error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch agents' },
      { status: 500 }
    );
  }
}