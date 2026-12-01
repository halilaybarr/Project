# Support Playbook — API Integration Dashboard

A lightweight internal tool that mirrors the day-to-day workflow of a **Technical Solutions Engineer**: triage an incoming customer issue, cross-reference live platform status, surface relevant documentation, and draft a response — all from a single interface.

Built as a portfolio project to demonstrate API integration patterns, clean service boundaries, and the kind of tooling SE teams actually ship.

---

## What problem does this solve?

When a customer ticket comes in, an SE typically has to:

1. Check whether there's an active incident that explains the issue.
2. Hunt through docs to find the right article to link.
3. Draft a response that references both.

This dashboard collapses all three steps into one page — reducing time-to-first-response and making it easy to save repeatable response templates (macros).

---

## Architecture overview

```
┌─────────────────────────────────────────────────────┐
│                  React (Vite)  :5173                │
│                                                     │
│  ┌─────────────┐   ┌──────────────┐  ┌──────────┐  │
│  │ TicketForm  │   │ StatusBanner │  │KBResults │  │
│  │             │   │              │  │          │  │
│  │ POST /api/  │   │ GET /api/    │  │GET /api/ │  │
│  │ tickets     │   │ status       │  │kb?q=...  │  │
│  └─────────────┘   └──────────────┘  └──────────┘  │
│                                                     │
│              ┌──────────────────┐                   │
│              │  ResponsePanel   │                   │
│              │ PATCH /api/      │                   │
│              │ tickets/:id/resp │                   │
│              └──────────────────┘                   │
└─────────────────────────────────────────────────────┘
                         │ /api proxy
┌─────────────────────────────────────────────────────┐
│                Express + Node  :5000                │
│                                                     │
│  /api/tickets  → in-memory store (→ DB in v2)       │
│  /api/status   → external status page API (stubbed) │
│  /api/kb       → local KB JSON  (→ Algolia in v2)   │
└─────────────────────────────────────────────────────┘
```

The Vite dev server proxies all `/api` requests to Express, so the frontend never hardcodes a backend URL. In production, a reverse proxy (Nginx, Caddy, etc.) handles the same routing with a single config change.

---

## Tech stack

| Layer    | Choice           | Why                                                                |
| -------- | ---------------- | ------------------------------------------------------------------ |
| Frontend | React 18 + Vite  | Fast dev loop, easy to add a component library later               |
| Backend  | Express (ESM)    | Minimal surface area; every route is a clean, swappable module     |
| Data     | In-memory + JSON | Zero infra for v1; the interface stays identical when you add a DB |
| Env      | dotenv           | Secrets never land in source control                               |

---

## Project structure

```
Project/
├── index.js                   # Express entry — middleware, routes, health check
├── package.json               # Server deps
├── .env.example               # All required env vars documented here
│
├── routes/
│   ├── tickets.js             # CRUD: create ticket, save response macro
│   ├── status.js              # Proxy to platform status API
│   └── kb.js                  # Keyword search over knowledge base
│
├── data/
│   └── knowledgeBase.json     # Seeded articles — acts as a fake external API
│
└── client/
    ├── vite.config.js         # /api proxy config
    └── src/
        ├── App.jsx            # Layout shell, owns activeTicket state
        └── components/
            ├── TicketForm.jsx     # Form → POST /api/tickets
            ├── StatusBanner.jsx   # GET /api/status on mount
            ├── KBResults.jsx      # GET /api/kb?q=… on ticket submit
            └── ResponsePanel.jsx  # Draft + save response template
```

---

## Getting started

**Prerequisites:** Node.js 18+

```bash
# 1. Install server dependencies
npm install

# 2. Set up environment
cp .env.example .env

# 3. Install client dependencies
cd client && npm install && cd ..

# 4. Run both servers (two terminals)

# Terminal 1 — backend
npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

Open **http://localhost:5173**.

---

## API reference

### `POST /api/tickets`

Create a new support ticket.

**Body**

```json
{
  "customerName": "Acme Corp",
  "product": "API Gateway",
  "description": "Getting 429 errors on our webhook endpoint",
  "priority": "high"
}
```

**Response** — the created ticket with a generated `id` and `createdAt`.

---

### `PATCH /api/tickets/:id/response`

Save a finalized response template to an existing ticket.

**Body**

```json
{
  "response": "Hi Acme Corp, this is caused by rate limiting on webhook delivery…"
}
```

---

### `GET /api/status`

Returns current platform status and any active incidents.

> **Swap point:** `routes/status.js` contains a single `fetch()` call. Replace the stub URL with any status-page API (GitHub Status, Statuspage.io, etc.) and the UI updates automatically.

---

### `GET /api/kb?q=search+terms`

Returns up to 3 knowledge base articles matching the query keywords.

> **Swap point:** `routes/kb.js` uses a local JSON file. Replacing it with an Algolia or Typesense call is a single-function change — the route signature stays the same.

---

## Roadmap (v2 ideas)

- [ ] Persist tickets to PostgreSQL or MongoDB
- [ ] Swap local KB for Algolia DocSearch or Typesense
- [ ] Connect `status.js` to a real status-page API
- [ ] Add a "Saved Responses" list (macro library)
- [ ] Basic auth so different agents have their own ticket queues
- [ ] Webhook simulation — trigger a fake incident and watch the banner update live

---

## Architecture Decisions & Tradeoffs

### Core Workflow & Scope

Built as an internal-style support dashboard unifying a platform status API, a knowledge-base search API, and a ticket management layer — designed to cut time-to-first-response by surfacing live incident context and relevant docs the moment a ticket is opened.

### Why Local JSON Before a Managed Search Provider

The route contract (`GET /api/kb?q=`) stays identical whether backed by local JSON or Algolia/Typesense. Seeding local JSON first kept the frontend, proxy routing, and UX testable with zero external API key dependencies — swapping in a real search provider is an isolated single-file change in `routes/kb.js`.

### Scaling Path for Production Teams

Replace the in-memory ticket store with PostgreSQL or MongoDB, move async side effects (like acknowledgement emails or Slack alerts) onto a job queue, and place SSO/RBAC auth in front of the Express router. The API surface and React client remain unchanged.
