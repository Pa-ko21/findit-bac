# FindIt @ BAC — Next.js + Supabase

The digital lost & found platform for BAC students.

---

## Project Structure

```
findit-bac/
├── app/                        ← Every screen lives here
│   ├── page.tsx                ← Home screen
│   ├── browse/page.tsx         ← Browse & search
│   ├── post/page.tsx           ← Post found item
│   ├── item/[id]/page.tsx      ← Item detail + claim
│   ├── messages/page.tsx       ← Conversations list
│   ├── messages/[itemId]/page.tsx ← Real-time chat
│   ├── profile/page.tsx        ← Profile & stats
│   └── auth/
│       ├── login/page.tsx      ← Login with magic link
│       └── callback/route.ts   ← Handles email redirect
├── components/
│   ├── BottomNav.tsx           ← Bottom navigation bar
│   ├── ItemCard.tsx            ← Reusable item card
│   ├── ClaimButton.tsx         ← Claim modal + API call
│   └── SignOutButton.tsx       ← Sign out
├── lib/
│   └── supabase/
│       ├── client.ts           ← Supabase for browser
│       └── server.ts           ← Supabase for server
├── types/index.ts              ← All TypeScript types
├── middleware.ts               ← Protects routes (auth)
├── supabase-schema.sql         ← Full database setup
└── .env.example                ← Environment variable template
```

---

## Setup Guide

### Step 1 — Install dependencies

Open this folder in VS Code, then open the Terminal and run:

```bash
npm install
```

---

### Step 2 — Create your Supabase project

1. Go to [https://supabase.com](https://supabase.com) and sign up (free)
2. Click **New Project**
3. Name it `findit-bac`
4. Choose a strong database password (save it somewhere)
5. Choose the region closest to South Africa: **South Africa (Cape Town)**
6. Click **Create new project** and wait ~2 minutes

---

### Step 3 — Set up the database

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase-schema.sql` from this project
4. Copy the entire contents and paste it into the SQL Editor
5. Click **Run** (green button)
6. You should see "Success. No rows returned" — that means it worked ✅

---

### Step 4 — Get your API keys

1. In Supabase, go to **Settings → API**
2. You'll see two values you need:
   - **Project URL** — looks like `https://abcxyz.supabase.co`
   - **anon public key** — a long string starting with `eyJ...`

---

### Step 5 — Create your environment file

1. In VS Code, find the file `.env.example` in this project
2. Make a copy of it and rename the copy to `.env.local`
3. Fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

---

### Step 6 — Configure email auth in Supabase

1. In Supabase go to **Authentication → Settings**
2. Under **Email**, make sure **Enable email confirmations** is ON
3. Under **Site URL**, set it to `http://localhost:3000`
4. Under **Redirect URLs**, add `http://localhost:3000/auth/callback`
5. Save

---

### Step 7 — Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

You'll be redirected to the login page. Enter your `@bac.ac.za` email and you'll receive a magic link to sign in.

---

## Going Live (Deployment)

When you're ready to put FindIt online for real BAC students:

### Deploy to Vercel (free)

1. Push your project to GitHub
2. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub
3. Click **New Project** → select your repo
4. Add your environment variables (same as `.env.local`)
5. Click **Deploy**

Vercel gives you a live URL like `https://findit-bac.vercel.app`

### Update Supabase with your live URL

1. Go to Supabase → **Authentication → Settings**
2. Update **Site URL** to your Vercel URL
3. Add your Vercel URL + `/auth/callback` to **Redirect URLs**

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| **Next.js 14** | React framework — pages, routing, server logic |
| **Supabase** | Database, authentication, file storage, real-time |
| **Tailwind CSS** | Styling |
| **TypeScript** | Type safety |
| **Vercel** | Hosting |

---

## Key Features

- 🔐 **Institution email auth** — only @bac.ac.za addresses can sign in
- 📸 **Photo uploads** — stored in Supabase Storage
- 🔍 **Search & filter** — real database queries with debouncing
- 🔐 **Ownership verification** — secret question before claim is approved
- 💬 **Real-time chat** — live messages using Supabase real-time subscriptions
- 🛡️ **Row Level Security** — database rules so users only see what they should
- 📱 **Fully responsive** — works on mobile, tablet and desktop
