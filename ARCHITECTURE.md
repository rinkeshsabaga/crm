# NexusCRM — Architecture & Extension Guide

> **Living document** — update this whenever you add a new feature, agent, or API surface.

---

## Table of Contents

1. [Project Philosophy](#1-project-philosophy)
2. [Monorepo Structure](#2-monorepo-structure)
3. [Layer Architecture](#3-layer-architecture)
4. [Data Layer](#4-data-layer)
5. [Agent System](#5-agent-system)
6. [API Design](#6-api-design)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Adding New Features](#8-adding-new-features)
9. [Extension Playbooks](#9-extension-playbooks)
10. [Environment & Config](#10-environment--config)
11. [Production Readiness Checklist](#11-production-readiness-checklist)

---

## 1. Project Philosophy

NexusCRM is built on four axioms:

| Axiom | What it means |
|---|---|
| **Swap-ready** | Every mock (in-memory store, mock AI, mock auth) has a clearly marked `// SWAP:` comment showing the production replacement |
| **Tenant-first** | Every query, event, and API call carries `tenant_id` — multi-tenancy is never an afterthought |
| **Agent-native** | Business logic runs through an event bus, not synchronous request handlers |
| **Type-safe edges** | Schema → Store → API → UI all share the same TypeScript types from `src/lib/db/schema.ts` |

---

## 2. Monorepo Structure

```
crm/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (dashboard)/              # Protected dashboard layout group
│   │   │   ├── layout.tsx            # Sidebar + Header shell
│   │   │   ├── page.tsx              # Home / Dashboard
│   │   │   ├── leads/
│   │   │   │   ├── page.tsx          # Lead list
│   │   │   │   ├── [id]/page.tsx     # Lead detail
│   │   │   │   └── new/page.tsx      # Create lead form
│   │   │   ├── pipeline/page.tsx     # Kanban board
│   │   │   ├── developer/page.tsx    # API key management
│   │   │   └── settings/page.tsx     # Workspace settings
│   │   ├── api/
│   │   │   ├── v1/leads/             # Public REST API (scoped auth)
│   │   │   │   ├── route.ts          # GET (list) + POST (create)
│   │   │   │   └── [id]/route.ts     # GET + PATCH + DELETE
│   │   │   ├── agents/
│   │   │   │   └── events/route.ts   # SSE stream for Live Feed
│   │   │   ├── dashboard/route.ts    # KPI aggregation
│   │   │   ├── developer/keys/route.ts
│   │   │   └── omnibox/route.ts      # NLP intent router
│   │   ├── globals.css               # Design system tokens
│   │   ├── layout.tsx                # Root layout + fonts + SEO
│   │   └── providers.tsx             # ThemeProvider (client)
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx           # Nav + workspace switcher
│   │   │   └── Header.tsx            # Breadcrumb + Cmd+K + theme
│   │   ├── omnibox/
│   │   │   └── Omnibox.tsx           # Cmd+K command palette
│   │   ├── agents/
│   │   │   └── LiveFeed.tsx          # SSE-powered agent activity feed
│   │   ├── charts/
│   │   │   └── Sparkline.tsx         # Pure SVG mini-charts
│   │   ├── leads/
│   │   │   ├── LeadCard.tsx          # Kanban card
│   │   │   ├── LeadRow.tsx           # Table row
│   │   │   ├── PriorityBadge.tsx     # HOT/WARM/COLD badge
│   │   │   └── WinProbabilityBar.tsx # Progress bar
│   │   └── ui/                       # shadcn/ui primitives (auto-generated)
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── schema.ts             # All TypeScript types + SQL reference
│   │   │   └── store.ts              # In-memory store (swap → Drizzle/Prisma)
│   │   ├── auth/
│   │   │   └── session.ts            # Mock session (swap → NextAuth/Clerk)
│   │   ├── api/
│   │   │   └── keys.ts               # Key gen + validation + rate limiting
│   │   ├── agents/
│   │   │   ├── eventBus.ts           # Typed async EventEmitter
│   │   │   ├── enrichmentAgent.ts    # Domain enrichment handler
│   │   │   └── scoringAgent.ts       # Predictive scoring handler
│   │   └── utils.ts                  # cn(), formatCurrency(), formatDate()
│   │
│   └── store/
│       ├── leadsStore.ts             # Zustand: leads + filters
│       ├── agentStore.ts             # Zustand: SSE agent events
│       └── uiStore.ts                # Zustand: omnibox, sidebar, toasts
│
├── public/                           # Static assets
├── next.config.ts
├── tailwind.config.ts                # (v4 inline config via CSS)
├── tsconfig.json
└── ARCHITECTURE.md                   # This file
```

---

## 3. Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                        │
│  Next.js App Router Pages  ·  shadcn/ui  ·  Zustand Stores      │
└────────────────────────────────┬────────────────────────────────┘
                                 │ fetch / SSE
┌────────────────────────────────▼────────────────────────────────┐
│                          API LAYER                               │
│  Route Handlers (app/api/)  ·  Bearer Token Auth  ·  Rate Limit │
└────────────────────────────────┬────────────────────────────────┘
                                 │ function calls
┌────────────────────────────────▼────────────────────────────────┐
│                        BUSINESS LOGIC LAYER                      │
│  Agent Event Bus  ·  Key Validation  ·  Intent Router            │
└──────────────────┬──────────────────────────┬───────────────────┘
                   │ async emit               │ CRUD calls
┌──────────────────▼──────────┐  ┌───────────▼───────────────────┐
│      AGENT LAYER            │  │        DATA LAYER              │
│  EnrichmentAgent            │  │  store.ts (in-memory)          │
│  ScoringAgent               │  │  → Swap: Drizzle + PostgreSQL  │
│  (future: OutreachAgent,    │  │  → RLS via tenant_id           │
│   SummaryAgent, etc.)       │  │  → Redis for rate limits       │
└─────────────────────────────┘  └───────────────────────────────┘
```

---

## 4. Data Layer

### Schema Contract (`src/lib/db/schema.ts`)

All entities live here as TypeScript interfaces. This is the **single source of truth** shared between backend and frontend.

**Current entities:**
- `Tenant` · `User` · `Lead` · `Opportunity` · `InteractionHistory`
- `ApiKey` · `AgentEvent`

### Swapping to PostgreSQL

1. Install: `npm install drizzle-orm pg @types/pg drizzle-kit`
2. Create `src/lib/db/drizzle.ts` with the Drizzle client
3. Mirror each interface in `schema.ts` as a Drizzle table definition
4. Enable RLS in PostgreSQL (SQL snippets are in `schema.ts` comments)
5. Set `app.current_tenant_id` per-request via middleware
6. Replace every function in `store.ts` with `db.select().from(leads).where(eq(leads.tenant_id, tenantId))`

### Adding a New Entity

```ts
// 1. Add interface to src/lib/db/schema.ts
export interface Contact {
  id: string;
  tenant_id: string; // ALWAYS include this
  lead_id: string;
  // ... fields
}

// 2. Add CRUD functions to src/lib/db/store.ts
export function getContacts(tenantId: string): Contact[] { ... }
export function createContact(...): Contact { ... }

// 3. Add API route at src/app/api/v1/contacts/route.ts
// 4. Add Zustand store at src/store/contactsStore.ts
// 5. Add UI components in src/components/contacts/
```

---

## 5. Agent System

### Event Bus Pattern

```
External Event (e.g., POST /api/v1/leads)
    │
    ▼
agentEventBus.emit("lead.created", payload)
    │
    ├──► EnrichmentAgent.run()  (async, non-blocking)
    │         │
    │         └──► agentEventBus.emit("score.requested", payload)
    │                   │
    │                   └──► ScoringAgent.run()  (async)
    │                             │
    │                             └──► (if hot) emit "outreach.queued"
    │
    └──► [Future agents registered on same event]
```

### Adding a New Agent

```
src/lib/agents/
├── eventBus.ts          ← Add new payload type here
├── enrichmentAgent.ts   ← Reference pattern
├── scoringAgent.ts      ← Reference pattern
└── myNewAgent.ts        ← Create new agent here
```

**Template:**

```ts
// src/lib/agents/myNewAgent.ts
import { agentEventBus } from "./eventBus";
import { addAgentEvent } from "@/lib/db/store";

async function runMyAgent(payload: MyPayload): Promise<void> {
  // 1. Log "started" event
  addAgentEvent({ type: "my_event_started", ... });

  // 2. Do async work (API call, ML inference, etc.)
  await doAsyncWork(payload);

  // 3. Update data store
  updateLead(payload.tenantId, payload.leadId, { ... });

  // 4. Log "complete" event (visible in Live Feed)
  addAgentEvent({ type: "my_event_complete", ... });

  // 5. Optionally chain to next agent
  agentEventBus.emit("next.event", { ... });
}

// Register handler — import this file in the API route for side-effects
agentEventBus.on<MyPayload>("my.trigger.event", runMyAgent);
```

**Register the agent** in the relevant API route:
```ts
// src/app/api/v1/leads/route.ts
import "@/lib/agents/myNewAgent"; // side-effect import registers handler
```

### Future Agent Ideas

| Agent | Trigger Event | What it does |
|---|---|---|
| `OutreachAgent` | `score.updated` (hot) | Generates a personalized email draft via LLM |
| `SummaryAgent` | `lead.updated` | Summarizes interaction history via LLM |
| `DuplicateDetectionAgent` | `lead.created` | Fuzzy-matches against existing leads |
| `ChurnPredictionAgent` | Daily cron | Scores existing deals for churn risk |
| `MeetingBookingAgent` | `outreach.queued` | Checks calendar availability and proposes slots |

### Swapping to Real AI

```ts
// Enrichment: Replace mock with Clearbit
const res = await fetch(`https://company.clearbit.com/v2/companies/find?domain=${domain}`, {
  headers: { Authorization: `Bearer ${process.env.CLEARBIT_API_KEY}` }
});

// Scoring: Replace mock with OpenAI embeddings + pgvector
const embedding = await openai.embeddings.create({
  model: "text-embedding-3-small",
  input: `${lead.company} ${lead.industry} ${lead.job_title}`,
});
const { rows } = await db.execute(sql`
  SELECT id, 1 - (embedding <=> ${embedding.data[0].embedding}::vector) AS similarity
  FROM historical_deals WHERE tenant_id = ${tenantId}
  ORDER BY similarity DESC LIMIT 10
`);
```

---

## 6. API Design

### Authentication Flow

```
Client Request
    │
    ├─ Header: Authorization: Bearer crm_live_<token>
    │
    ▼
validateApiKey(token)
    ├─ Parse prefix → look up key in store
    ├─ Verify hash
    ├─ Check expiry
    ├─ Check rate limit (token bucket)
    └─ Return: { valid, scope, tenantId, rateLimit }
         │
         ▼
isAuthorized(scope, method)
    ├─ "lead:read"       → GET only
    ├─ "lead:write"      → POST, PATCH, PUT, DELETE
    └─ "lead:read/write" → all methods
```

### Adding a New API Scope

1. Add to `ApiScope` union in `schema.ts`:
   ```ts
   export type ApiScope = "lead:read" | "lead:write" | "lead:read/write" | "contact:read";
   ```
2. Update `isAuthorized()` in `src/lib/api/keys.ts` with new scope logic
3. Update the Developer Settings UI scope selector

### Adding a New API Version (`/api/v2/`)

```
src/app/api/
├── v1/leads/route.ts   ← current
└── v2/
    └── leads/route.ts  ← new version (import from v1 or rewrite)
```

### Rate Limiting (Swap to Redis)

```ts
// SWAP: Replace rateLimitStore Map with:
import { Redis } from "ioredis";
const redis = new Redis(process.env.REDIS_URL);

async function checkRateLimit(keyId: string, limit: number) {
  const key = `rl:${keyId}`;
  const pipeline = redis.pipeline();
  pipeline.incr(key);
  pipeline.expire(key, 60);
  const [[, count]] = await pipeline.exec();
  return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
}
```

---

## 7. Frontend Architecture

### Component Hierarchy

```
RootLayout (layout.tsx)
└── Providers (providers.tsx) — ThemeProvider
    └── DashboardLayout ((dashboard)/layout.tsx)
        ├── Sidebar (components/layout/Sidebar.tsx)
        │   ├── WorkspaceSwitcher
        │   ├── NavItems
        │   └── UserProfile
        ├── Header (components/layout/Header.tsx)
        │   ├── Breadcrumb
        │   ├── OmniboxTrigger → Omnibox.tsx
        │   └── ThemeToggle
        └── <main> (page content)
            ├── DashboardPage → KPICards + LiveFeed + RecentLeads
            ├── LeadsPage → FilterBar + LeadTable
            ├── LeadDetailPage → LeadInfo + InteractionTimeline
            ├── PipelinePage → KanbanBoard (dnd-kit)
            ├── DeveloperPage → KeyTable + KeyGenerator + Playground
            └── SettingsPage → WorkspaceSettings
```

### State Management Decisions

| State | Where | Why |
|---|---|---|
| Leads list + filters | `leadsStore` (Zustand) | Shared across list and detail views |
| Agent events | `agentStore` (Zustand) | SSE subscription updates from anywhere |
| Omnibox open | `uiStore` (Zustand) | Triggered from Header and keyboard shortcut |
| Kanban columns | Local `useState` | Temporary drag state, synced to server on drop |
| API key forms | Local `useState` | Form-only, not shared |
| Server data (SSR) | `fetch` in Server Components | Reduces client bundle, better SEO |

### Adding a New Page

```ts
// 1. Create: src/app/(dashboard)/mypage/page.tsx
export default async function MyPage() {
  // Server-side data fetch
  const data = await fetch("/api/myresource").then(r => r.json());
  return <MyPageClient initialData={data} />;
}

// 2. Create: src/app/(dashboard)/mypage/loading.tsx
export default function Loading() {
  return <MySkeleton />;
}

// 3. Create: src/app/(dashboard)/mypage/error.tsx
"use client";
export default function Error({ error, reset }) {
  return <ErrorCard error={error} onRetry={reset} />;
}

// 4. Add nav item to: src/components/layout/Sidebar.tsx (navItems array)
```

### Adding a New Component

```ts
// src/components/myfeature/MyComponent.tsx
"use client"; // Only if it needs browser APIs / hooks

import { cn } from "@/lib/utils";

interface MyComponentProps {
  className?: string;
  // ... props
}

export function MyComponent({ className, ...props }: MyComponentProps) {
  return (
    <div className={cn("base-classes", className)}>
      {/* content */}
    </div>
  );
}
```

---

## 8. Adding New Features

### Feature Checklist

For every new feature, complete all applicable steps:

```
Backend
  [ ] Add TypeScript interface to src/lib/db/schema.ts
  [ ] Add CRUD functions to src/lib/db/store.ts
  [ ] Add API route handler(s) in src/app/api/
  [ ] Add scope enforcement if externally accessible
  [ ] Add agent handler if async processing needed

Frontend
  [ ] Add Zustand store (if cross-page state needed)
  [ ] Add page(s) in src/app/(dashboard)/
  [ ] Add components in src/components/
  [ ] Add nav item in Sidebar.tsx
  [ ] Add loading.tsx + error.tsx
  [ ] Update Omnibox intents (src/app/api/omnibox/route.ts)

Testing
  [ ] npm run build — zero TS errors
  [ ] Manual test: happy path
  [ ] Manual test: error states
  [ ] Manual test: mobile responsive
```

---

## 9. Extension Playbooks

### Playbook A: Add Real Database (PostgreSQL + Drizzle)

```bash
npm install drizzle-orm @neondatabase/serverless drizzle-kit
```

1. Create `src/lib/db/drizzle.ts` — Neon/PG connection
2. Create `src/lib/db/drizzle-schema.ts` — Drizzle table definitions mirroring `schema.ts`
3. Run `npx drizzle-kit push` to apply schema
4. Replace each function in `store.ts` with Drizzle queries
5. Enable RLS policies (SQL in `schema.ts` comments)
6. Set `process.env.DATABASE_URL` in `.env.local`

### Playbook B: Add Real Auth (NextAuth.js)

```bash
npm install next-auth @auth/drizzle-adapter
```

1. Create `src/app/api/auth/[...nextauth]/route.ts`
2. Configure providers (Google, GitHub, email)
3. Replace `getSession()` in `src/lib/auth/session.ts` with `getServerSession(authOptions)`
4. Add `session.user.tenantId` claim via JWT callback
5. Add auth middleware in `src/middleware.ts`

### Playbook C: Add Real AI (OpenAI / Gemini)

```bash
npm install openai  # or @google/generative-ai
```

**Enrichment:**
```ts
// Replace mock in enrichmentAgent.ts
const res = await fetch(`https://company.clearbit.com/v2/companies/find?domain=${domain}`, {
  headers: { Authorization: `Bearer ${process.env.CLEARBIT_API_KEY}` }
});
const data = await res.json();
```

**Scoring:**
```ts
// Replace mock in scoringAgent.ts
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const embedding = await openai.embeddings.create({
  model: "text-embedding-3-small",
  input: buildLeadContext(lead),
});
// Store embedding in pgvector, run cosine similarity against won deals
```

**Omnibox NLP:**
```ts
// Replace regex in omnibox/route.ts
const response = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [{ role: "user", content: query }],
  tools: crmFunctionDeclarations,
  tool_choice: "auto",
});
```

### Playbook D: Add Redis Rate Limiting

```bash
npm install ioredis
```

```ts
// src/lib/redis.ts
import { Redis } from "ioredis";
export const redis = new Redis(process.env.REDIS_URL!);

// Replace rateLimitStore in keys.ts
async function checkRateLimit(keyId: string, limit: number) {
  const key = `rl:${keyId}`;
  const [count] = await redis.multi().incr(key).expire(key, 60).exec();
  const remaining = Math.max(0, limit - (count as number));
  return { allowed: (count as number) <= limit, remaining };
}
```

### Playbook E: Add a New Agent

1. Create `src/lib/agents/myAgent.ts` (copy pattern from `enrichmentAgent.ts`)
2. Add payload type to `eventBus.ts`
3. Register trigger: `agentEventBus.on("my.trigger", myAgentHandler)`
4. Import in relevant API route for side-effect registration
5. Add `AgentEventType` variant in `schema.ts`
6. Add icon + color to `LiveFeed.tsx` event renderer

### Playbook F: Add Multi-Tenant Workspace Switching

1. Add `tenants` table to schema and populate with real orgs
2. Add workspace switcher UI to `Sidebar.tsx` (already has placeholder)
3. Store `activeTenantId` in session / JWT
4. Pass `tenantId` to all store queries
5. Add tenant onboarding flow at `/onboarding`

### Playbook G: Add Webhooks

```ts
// src/app/api/v1/webhooks/route.ts
// Emit outbound webhooks when lead events occur

async function dispatchWebhook(tenantId: string, event: string, payload: unknown) {
  const endpoints = getWebhookEndpoints(tenantId); // from DB
  await Promise.allSettled(
    endpoints.map(ep =>
      fetch(ep.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CRM-Signature": hmacSign(payload, ep.secret),
          "X-CRM-Event": event,
        },
        body: JSON.stringify(payload),
      })
    )
  );
}
```

---

## 10. Environment & Config

### `.env.local` Template

```bash
# Database (swap from in-memory)
DATABASE_URL=postgresql://user:pass@host/dbname

# Auth (swap from mock session)
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AI Providers
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
ANTHROPIC_API_KEY=sk-ant-...

# Enrichment APIs
CLEARBIT_API_KEY=
HUNTER_API_KEY=

# Redis (swap from in-memory rate limiting)
REDIS_URL=redis://localhost:6379

# Feature Flags
NEXT_PUBLIC_ENABLE_AI_SCORING=true
NEXT_PUBLIC_ENABLE_ENRICHMENT=true
```

### Feature Flag Pattern

```ts
// src/lib/config.ts
export const featureFlags = {
  aiScoring: process.env.NEXT_PUBLIC_ENABLE_AI_SCORING === "true",
  enrichment: process.env.NEXT_PUBLIC_ENABLE_ENRICHMENT === "true",
  webhooks: process.env.NEXT_PUBLIC_ENABLE_WEBHOOKS === "true",
};

// Usage
if (featureFlags.aiScoring) {
  agentEventBus.emit("score.requested", payload);
}
```

---

## 11. Production Readiness Checklist

### Security
- [ ] Replace mock API key hashing with `crypto.createHmac("sha256", secret).update(key).digest("hex")`
- [ ] Store only key hash in DB — never plaintext
- [ ] Add CORS headers to `next.config.ts` for API routes
- [ ] Sanitize all user inputs before DB writes
- [ ] Enable HTTPS + HSTS in production
- [ ] Add CSP headers
- [ ] Rotate `NEXTAUTH_SECRET` periodically

### Performance
- [ ] Add `React.memo()` to expensive list rows (`LeadRow`, `KanbanCard`)
- [ ] Use `next/dynamic` for heavy components (Kanban, Charts)
- [ ] Add `stale-while-revalidate` cache headers to read-heavy API routes
- [ ] Enable Next.js image optimization for avatars
- [ ] Add `loading="lazy"` to below-fold images

### Observability
- [ ] Add error tracking (Sentry): `npm install @sentry/nextjs`
- [ ] Add structured logging (Pino): `npm install pino`
- [ ] Expose `/api/health` endpoint returning DB + Redis connectivity
- [ ] Track agent event processing times
- [ ] Set up uptime monitoring (Better Uptime, Checkly)

### Database
- [ ] Enable connection pooling (PgBouncer or Neon connection pooling)
- [ ] Add database migrations with `drizzle-kit` (never mutate schema directly)
- [ ] Set up automated daily backups
- [ ] Add `created_at`, `updated_at` indexes on hot query paths
- [ ] Test RLS policies with a non-admin tenant

### Deployment
- [ ] Set all environment variables in Vercel/Railway dashboard
- [ ] Enable Vercel Edge Network for API routes
- [ ] Set `NEXTAUTH_URL` to production domain
- [ ] Configure custom domain + SSL
- [ ] Set up GitHub Actions CI: lint → typecheck → build → deploy

---

## Changelog

| Date | Change | Author |
|---|---|---|
| 2026-06-10 | Initial architecture established | NexusCRM v0.1 |
