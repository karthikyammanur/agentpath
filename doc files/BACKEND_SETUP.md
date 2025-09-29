# AgentFlow Backend Setup Guide

This guide will help you set up the complete backend infrastructure for AgentFlow with database, authentication, and API routes.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or Supabase account)
- GitHub OAuth app created
- VS Code or your preferred IDE

## Quick Start

### 1. Install Dependencies

All required dependencies are already installed:

- `@supabase/supabase-js` - Database client
- `next-auth` - Authentication
- `@auth/prisma-adapter` - NextAuth Prisma adapter
- `prisma` - Database ORM
- `@prisma/client` - Prisma client
- `zod` - Validation schemas

### 2. Database Setup

#### Option A: Using Supabase (Recommended)

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → API to get your URL and anon key
4. Update your `.env.local` file with Supabase credentials

#### Option B: Local PostgreSQL

1. Install PostgreSQL locally
2. Create a database named `agentflow`
3. Update the `DATABASE_URL` in `.env.local`

### 3. Environment Configuration

1. Copy `.env.local.example` to `.env.local`:

   ```bash
   cp .env.local.example .env.local
   ```

2. Update the following required variables:

   ```env
   # Database
   DATABASE_URL="your-postgres-connection-string"
   # OR for Supabase:
   SUPABASE_URL="https://your-project-ref.supabase.co"
   SUPABASE_ANON_KEY="your-supabase-anon-key"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="generate-a-secure-random-string"

   # GitHub OAuth
   GITHUB_CLIENT_ID="your-github-oauth-app-client-id"
   GITHUB_CLIENT_SECRET="your-github-oauth-app-client-secret"
   ```

### 4. GitHub OAuth Setup

1. Go to GitHub → Settings → Developer settings → OAuth Apps
2. Create a new OAuth App with:
   - Application name: `AgentFlow Local`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
3. Copy the Client ID and Client Secret to your `.env.local`

### 5. Database Migration

Run the Prisma migration to create database tables:

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database (for development)
npx prisma db push

# OR run migrations (for production)
npx prisma migrate dev --name init
```

### 6. Start the Development Server

```bash
npm run dev
```

The backend will be available at `http://localhost:3000`

## Backend Architecture

### Database Schema

The backend includes the following models:

- **User** - User accounts (NextAuth integration)
- **Account/Session** - OAuth account linking and sessions
- **Agent** - User-created AI agents
- **Deployment** - Agent deployment records
- **Template** - Pre-built agent templates

### API Routes

#### Authentication

- `POST /api/auth/[...nextauth]` - NextAuth.js authentication

#### Agents

- `GET /api/agents` - List user's agents
- `POST /api/agents` - Create new agent
- `GET /api/agents/[id]` - Get specific agent
- `PUT /api/agents/[id]` - Update agent
- `DELETE /api/agents/[id]` - Delete agent

#### Deployments

- `GET /api/deploy` - List deployments
- `POST /api/deploy` - Deploy an agent

#### Templates

- `GET /api/templates` - List available templates

### Key Features

✅ **Authentication** - GitHub OAuth with NextAuth.js  
✅ **Database** - PostgreSQL with Prisma ORM  
✅ **API Validation** - Zod schemas for request/response validation  
✅ **Error Handling** - Comprehensive error responses  
✅ **TypeScript** - Full type safety  
✅ **Session Management** - Secure session handling  
✅ **CRUD Operations** - Complete agent management  
✅ **Deployment Tracking** - Agent deployment status

## Database Services

The backend includes comprehensive database services:

### AgentService

- `createAgent()` - Create new agents
- `getAgentById()` - Retrieve specific agents
- `getAgentsByUserId()` - List user's agents
- `updateAgent()` - Modify agent properties
- `deleteAgent()` - Remove agents

### DeploymentService

- `createDeployment()` - Track deployments
- `getDeploymentById()` - Deployment details
- `updateDeploymentStatus()` - Status updates
- `getDeploymentsByUserId()` - User deployment history

### TemplateService

- `getTemplates()` - Browse agent templates
- `getFeaturedTemplates()` - Featured templates
- `getTrendingTemplates()` - Popular templates

## Next Steps

1. **Frontend Integration** - Connect your React components to these API routes
2. **Deployment Setup** - Configure production environment variables
3. **Custom Templates** - Add your own agent templates
4. **Monitoring** - Add logging and analytics
5. **Testing** - Write API endpoint tests

## Troubleshooting

### Common Issues

**Database Connection Failed**

- Check your `DATABASE_URL` format
- Ensure PostgreSQL is running
- Verify database exists

**Authentication Not Working**

- Verify GitHub OAuth app configuration
- Check `NEXTAUTH_SECRET` is set
- Ensure callback URL matches

**API Routes Not Found**

- Check file structure in `src/app/api/`
- Verify exports in route files
- Restart development server

### Getting Help

- Check the [NextAuth.js documentation](https://next-auth.js.org/)
- Review [Prisma guides](https://www.prisma.io/docs/)
- Visit [Supabase documentation](https://supabase.com/docs)

## Production Deployment

For production deployment:

1. Use a production PostgreSQL database
2. Set secure environment variables
3. Configure proper CORS settings
4. Enable database connection pooling
5. Set up monitoring and logging

The backend is now ready for production use! 🚀
