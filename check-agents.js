// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');

async function checkAgents() {
  const prisma = new PrismaClient();

  try {
    console.log('🔍 Checking agents in database...\n');
    
    // Get all agents
    const agents = await prisma.agent.findMany({
      select: {
        id: true,
        name: true,
        userId: true,
        status: true,
        createdAt: true,
      },
    });

    console.log(`Total agents: ${agents.length}\n`);

    if (agents.length > 0) {
      console.log('Agents by userId:');
      const groupedByUser = agents.reduce((acc, agent) => {
        if (!acc[agent.userId]) {
          acc[agent.userId] = [];
        }
        acc[agent.userId].push(agent);
        return acc;
      }, {});

      Object.entries(groupedByUser).forEach(([userId, userAgents]) => {
        console.log(`\n👤 User ID: ${userId}`);
        console.log(`   Agent count: ${userAgents.length}`);
        userAgents.forEach(agent => {
          console.log(`   - ${agent.name} (${agent.status})`);
        });
      });

      console.log('\n\n💡 To see these agents in the dashboard:');
      console.log('   Update the userId in your API routes to match the userId above.');
      console.log('   Or use GitHub login to authenticate as the correct user.');
    } else {
      console.log('No agents found in database.');
    }

    // Check users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    console.log(`\n\n👥 Users in database: ${users.length}`);
    users.forEach(user => {
      console.log(`   - ${user.name || 'No name'} (${user.email}) - ID: ${user.id}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkAgents();
