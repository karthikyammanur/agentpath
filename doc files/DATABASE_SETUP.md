# Database Setup Guide

## ✅ Mock Data Removed - Real-Time Data Required

The application now requires a working database connection to display real-time data.

---

## Quick Setup (Recommended: Supabase)

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up / Log in
3. Click "New Project"
4. Set project name, database password, and region
5. Wait for project to provision (~2 minutes)

### 2. Get Database Connection String

1. In your Supabase dashboard, go to **Settings** → **Database**
2. Scroll to **Connection String** → **URI**
3. Copy the connection string (looks like):
   ```
   postgresql://postgres.[ref]:[password]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
   ```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your credentials:

   ```bash
   # Required
   DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-us-east-1.pooler.supabase.com:6543/postgres"
   NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

   # Optional (for full features)
   GITHUB_CLIENT_ID="your-github-oauth-client-id"
   GITHUB_CLIENT_SECRET="your-github-oauth-secret"
   GEMINI_API_KEY="your-google-gemini-api-key"
   ```

3. Generate `NEXTAUTH_SECRET`:

   ```bash
   # On macOS/Linux:
   openssl rand -base64 32

   # On Windows (PowerShell):
   [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
   ```

### 4. Run Database Migrations

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 5. Restart Dev Server

```bash
npm run dev
```

---

## Alternative: Local PostgreSQL

If you prefer a local database:

### 1. Install PostgreSQL

- **macOS**: `brew install postgresql@15`
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/)
- **Linux**: `sudo apt install postgresql postgresql-contrib`

### 2. Create Database

```bash
# Start PostgreSQL
psql postgres

# Create database
CREATE DATABASE agentflow;

# Create user
CREATE USER agentflow_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE agentflow TO agentflow_user;
```

### 3. Update .env.local

```bash
DATABASE_URL="postgresql://agentflow_user:your_password@localhost:5432/agentflow"
```

### 4. Run Migrations

```bash
npx prisma db push
```

---

## Verify Database Connection

Run this test script:

```bash
npx prisma db pull
```

If successful, you'll see:

```
✔ Introspected 3 models and wrote them into prisma/schema.prisma
```

---

## Current Database Schema

The app expects these tables:

- `User` - User accounts
- `Agent` - Deployed AI agents
- `Execution` - Agent execution logs

All tables will be created automatically when you run `npx prisma db push`.

---

## Troubleshooting

### Error: "Can't reach database server"

- Check your `DATABASE_URL` is correct
- Verify your database server is running
- Check firewall/network settings
- For Supabase: Ensure your IP is whitelisted (or disable IP restrictions in Settings)

### Error: "Authentication failed"

- Double-check your database password
- For Supabase: Use the connection pooler URL (port 6543), not direct connection (port 5432)

### Error: "Table doesn't exist"

- Run `npx prisma db push` to create tables
- Check if migrations completed successfully

---

## Need Help?

1. Check the [Prisma documentation](https://www.prisma.io/docs)
2. Check the [Supabase documentation](https://supabase.com/docs)
3. Review `.env.example` for all configuration options
