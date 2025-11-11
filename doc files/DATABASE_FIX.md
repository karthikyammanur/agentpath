# 🚨 Database Connection Issue

Your database at `db.dvzzfbvyindpsxwbfugo.supabase.co` is **not accessible**.

---

## Quick Fix Options:

### Option 1: Use Supabase Connection Pooler (Recommended)

The current connection uses **direct connection (port 5432)**, which may be blocked.  
Try the **connection pooler (port 6543)** instead:

**Update your `.env.local`:**

```bash
# Old (port 5432 - direct connection):
DATABASE_URL=postgresql://postgres:Uz60QfxGCYnRFnjv@db.dvzzfbvyindpsxwbfugo.supabase.co:5432/postgres

# New (port 6543 - connection pooler):
DATABASE_URL=postgresql://postgres.dvzzfbvyindpsxwbfugo:Uz60QfxGCYnRFnjv@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

Then restart the server:

```bash
npm run dev
```

---

### Option 2: Check Supabase Project Status

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Find your project: `dvzzfbvyindpsxwbfugo`
3. Check if it's:
   - ❌ Paused (free tier pauses after inactivity)
   - ❌ Deleted
   - ⚠️ Has IP restrictions enabled

**To unpause:** Click "Resume Project"  
**To remove IP restrictions:** Settings → Database → Disable IPv4 address filtering

---

### Option 3: Create a New Supabase Project

If the old project is gone:

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Get the new connection string from **Settings → Database → Connection string**
4. Update `.env.local` with the new credentials:

   ```bash
   DATABASE_URL="your-new-connection-string"
   SUPABASE_URL="https://your-new-ref.supabase.co"
   SUPABASE_ANON_KEY="your-new-anon-key"
   ```

5. Run database setup:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

---

### Option 4: Use Local PostgreSQL (No cloud dependency)

1. **Install PostgreSQL:**

   - Windows: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - Recommended: PostgreSQL 15 or 16

2. **Create database:**

   ```sql
   -- Open pgAdmin or psql
   CREATE DATABASE agentflow;
   CREATE USER agentflow_user WITH PASSWORD 'localpassword';
   GRANT ALL PRIVILEGES ON DATABASE agentflow TO agentflow_user;
   ```

3. **Update `.env.local`:**

   ```bash
   DATABASE_URL="postgresql://agentflow_user:localpassword@localhost:5432/agentflow"
   ```

4. **Run migrations:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

---

## Test Your Connection

After applying any fix, test with:

```bash
npx prisma db pull
```

✅ Success output:

```
✔ Introspected X models and wrote them into prisma/schema.prisma
```

❌ Failure output:

```
Error: P1001 - Can't reach database server
```

---

## Current Status

- ❌ Direct connection (port 5432): **Not working**
- ❓ Supabase project status: **Unknown** (check dashboard)
- ⏳ Need to: Choose an option above and apply the fix

---

## Recommended Action

**Try Option 1 first** (connection pooler) - it's the fastest fix if your Supabase project is still active.

If that doesn't work, check your Supabase dashboard (Option 2) or create a new project (Option 3).
