# Supabase Connection Fix for AgentFlow

## Current Issue

**Error**: `FATAL: Tenant or user not found`  
**Cause**: Incorrect connection string format for Supabase + Prisma

---

## ✅ SOLUTION: Get Correct Connection String from Supabase

### Step 1: Go to Supabase Dashboard

1. Visit: https://supabase.com/dashboard/project/dvzzfbvyindpsxwbfugo
2. Click: **Settings** → **Database**
3. Scroll to: **Connection string** section

### Step 2: Copy the CORRECT Connection String

You'll see multiple connection options. Here's what each means:

#### Option A: **Connection Pooling (Transaction Mode)** ✅ RECOMMENDED

```
Location: Under "Connection pooling" → "Transaction" mode
Format: postgresql://postgres.dvzzfbvyindpsxwbfugo:[YOUR-PASSWORD]@[POOLER-URL]:6543/postgres?pgbouncer=true
```

**Use this for**: Best compatibility with Prisma + Supabase

- Port: **6543**
- Includes: `pgbouncer=true`
- User format: `postgres.[PROJECT-REF]`

#### Option B: **Connection Pooling (Session Mode)**

```
Location: Under "Connection pooling" → "Session" mode
Format: postgresql://postgres.dvzzfbvyindpsxwbfugo:[YOUR-PASSWORD]@[POOLER-URL]:5432/postgres
```

**Use this for**: Better performance but may have auth issues

- Port: **5432**
- No pgbouncer parameter

#### Option C: **Direct Connection**

```
Location: Under "Connection string" → "URI"
Format: postgresql://postgres:[YOUR-PASSWORD]@db.dvzzfbvyindpsxwbfugo.supabase.co:5432/postgres
```

**Use this for**: Local development if network allows

- Port: **5432**
- Direct to database (slower, may be blocked by firewall)

---

## Step 3: Update `.env.local`

Replace the DATABASE_URL and DIRECT_URL with the EXACT string from Supabase:

### If Using Transaction Mode Pooler (RECOMMENDED):

```bash
DATABASE_URL="[EXACT STRING FROM SUPABASE TRANSACTION MODE]"
DIRECT_URL="[EXACT STRING FROM SUPABASE TRANSACTION MODE]"
```

### If Using Session Mode Pooler:

```bash
DATABASE_URL="[EXACT STRING FROM SUPABASE SESSION MODE]"
DIRECT_URL="[EXACT STRING FROM SUPABASE TRANSACTION MODE]"  # Use transaction for migrations
```

### If Using Direct Connection:

```bash
DATABASE_URL="[EXACT STRING FROM SUPABASE URI]"
DIRECT_URL="[EXACT STRING FROM SUPABASE URI]"
```

---

## Step 4: Test Connection

```bash
# Regenerate Prisma Client with new URL
npx prisma generate

# Test the connection
node test-db-connection.js

# If successful, you should see:
# ✅ Connection successful!
# ✅ Agent table accessible
# ✅ User table accessible
# 🎉 All database checks passed!
```

---

## Step 5: Push Schema (if tables don't exist)

```bash
npx prisma db push
```

---

## Step 6: Start Application

```bash
npm run dev
```

Visit http://localhost:3000/dashboard and it should load without errors!

---

## 🔍 Troubleshooting

### Error: "Tenant or user not found"

**Problem**: Wrong pooler URL format  
**Fix**: Copy EXACT string from Supabase dashboard (don't modify it)

### Error: "Can't reach database server"

**Problem**: Direct connection blocked by firewall  
**Fix**: Use connection pooler instead (Transaction or Session mode)

### Error: "P2021 Table does not exist"

**Problem**: Schema not pushed to database  
**Fix**: Run `npx prisma db push`

### Dashboard still shows errors

**Problem**: Dev server using old cached Prisma Client  
**Fix**:

1. Stop dev server (Ctrl+C)
2. Delete `.next` folder: `rm -rf .next`
3. Regenerate: `npx prisma generate`
4. Restart: `npm run dev`

---

## 📋 Checklist

- [ ] Get connection string from Supabase dashboard
- [ ] Update `.env.local` with EXACT string (no modifications)
- [ ] Run `npx prisma generate`
- [ ] Run `node test-db-connection.js` to verify
- [ ] Run `npx prisma db push` if tables don't exist
- [ ] Delete `.next` folder
- [ ] Run `npm run dev`
- [ ] Test dashboard at http://localhost:3000/dashboard

---

## 🎯 Expected Result

After following these steps:

- ✅ Database connection works
- ✅ Dashboard loads without errors
- ✅ Can create and deploy agents
- ✅ Real-time data displays correctly

---

## Alternative: Use Supabase JS Client

If Prisma connection still fails, you can use Supabase's JS client as fallback:

```typescript
// src/lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);
```

This bypasses Prisma and uses Supabase's native client (no connection pooler issues).
