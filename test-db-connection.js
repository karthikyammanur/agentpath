// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  const prisma = new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

  try {
    console.log('🔍 Testing database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'));
    
    // Test raw query
    const result = await prisma.$queryRaw`SELECT current_database(), current_user, version()`;
    
    console.log('\n✅ Connection successful!');
    console.log('Database:', result[0].current_database);
    console.log('User:', result[0].current_user);
    console.log('PostgreSQL version:', result[0].version.split(' ')[0]);

    // Test if tables exist
    console.log('\n🔍 Checking tables...');
    const agentCount = await prisma.agent.count();
    console.log('✅ Agent table accessible');
    console.log('Total agents:', agentCount);

    const userCount = await prisma.user.count();
    console.log('✅ User table accessible');
    console.log('Total users:', userCount);

    console.log('\n🎉 All database checks passed!');
    console.log('Your database is ready to use.');

  } catch (error) {
    console.error('\n❌ Connection failed:');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    
    if (error.message.includes('Tenant or user not found')) {
      console.log('\n💡 Fix: This is an authentication error with Supabase pooler.');
      console.log('Try using the direct connection string from Supabase dashboard.');
    } else if (error.message.includes("Can't reach database server")) {
      console.log('\n💡 Fix: Direct connection is blocked.');
      console.log('1. Check if your IP is whitelisted in Supabase dashboard');
      console.log('2. Or use the connection pooler URL');
    } else if (error.code === 'P2021') {
      console.log('\n💡 Fix: Table does not exist.');
      console.log('Run: npx prisma db push');
    }
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
