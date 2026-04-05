# Jobraker Frontend

AI-powered job matching frontend built with **Next.js 14**, **TypeScript**, **Tailwind CSS**.

## Stack

| Tool | Purpose |
|---|---|
| Next.js 14 | Framework (App Router) |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Zustand | Auth state management |
| SWR | Data fetching & caching |
| Lucide React | Icons |
| js-cookie | Token storage |

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
# .env.local is already created with defaults:
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Make sure backend is running
```bash
# In your backend folder:
npm run dev        # Terminal 1 - API server
npm run worker     # Terminal 2 - Background workers
```

### 4. Start frontend
```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

> Next.js auto-picks port 3001 if 3000 is taken by backend ✅

## Pages

| Route | Description |
|---|---|
| `/auth/login` | Login + Register |
| `/dashboard` | Stats, quick actions, skills overview |
| `/jobs` | AI-matched jobs with score filter + pagination |
| `/search` | Search all jobs by keyword/location |
| `/saved` | Bookmarked jobs |
| `/profile` | Edit skills, preferences, notifications |

## Project Structure

```
app/
├── layout.tsx              # Root layout (fonts, global CSS)
├── page.tsx                # Redirect → dashboard or login
├── globals.css             # Tailwind + design system
├── auth/login/page.tsx     # Login + Register page
├── dashboard/page.tsx      # Dashboard
├── jobs/page.tsx           # Matched jobs
├── search/page.tsx         # Search
├── saved/page.tsx          # Saved jobs
└── profile/page.tsx        # Profile editor

components/
├── layout/
│   ├── AppShell.tsx        # Auth guard + layout wrapper
│   ├── Navbar.tsx          # Top navigation bar
│   └── Sidebar.tsx         # Left sidebar with nav items
├── jobs/
│   ├── JobCard.tsx         # Individual job card
│   └── JobDetailPanel.tsx  # Slide-in detail side panel
└── ui/
    ├── ScoreRing.tsx       # Animated circular score indicator
    ├── CompanyLogo.tsx     # Company avatar / logo
    ├── Toast.tsx           # Toast notification system
    ├── Spinner.tsx         # Loading indicators
    └── EmptyState.tsx      # Empty state component

lib/
├── api.ts                  # All API calls + fetch helper
└── utils.ts                # Helpers (htmlToText, timeAgo, etc.)

store/
└── authStore.ts            # Zustand auth store

types/
└── index.ts                # All TypeScript types
```
