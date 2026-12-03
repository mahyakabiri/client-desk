# ClientDesk

**Client projects, without the chaos.** A multi-tenant SaaS for freelancers and small agencies to manage clients, projects and tasks in one fast workspace.

Built with **Next.js 16 (App Router, Cache Components, Server Actions)**, **React 19** and **TypeScript**, with a focus on performance, accessibility and tested business logic.

<!-- Live demo: add the Vercel URL here once deployed -->
> **Live demo:** coming soon. One click on **Try the live demo** gives every visitor a private, pre-filled workspace, no sign-up needed.

![Dashboard](docs/screenshots/dashboard.png)

| Kanban board | Dark mode | Mobile |
| --- | --- | --- |
| ![Kanban board](docs/screenshots/board.png) | ![Dark mode](docs/screenshots/board-dark.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Features

- **Accounts and workspaces.** Sign up, log in, or open a private demo workspace with one click. Every organization's data is isolated.
- **Dashboard.** Active projects, open tasks, completion rate, budget in flight, and a 14-day throughput chart.
- **Clients and projects.** Add clients, create projects with budgets and due dates, and see progress at a glance.
- **Kanban board.** Drag tasks with mouse, touch **or keyboard**. The board updates instantly (optimistic UI) and the server catches up in the background. A status menu on every card offers a non-drag alternative.
- **Plans and billing.** Free plan limited to 3 projects, Pro plan unlimited, with an upgrade flow that is enforced on the server.
- **Dark mode** that follows the system setting, with a manual toggle and no flash on load.

## Technical highlights

### Performance
- **Partial Prerendering with Cache Components.** Every app page ships a static shell instantly; only the session-dependent parts stream in behind `<Suspense>` with skeletons. Marketing pages are fully static.
- **Zero-JS chart.** The dashboard chart is a server-rendered SVG with no charting library, so it adds nothing to the client bundle.
- **Small client surface.** Only the interactive pieces (forms, kanban, theme toggle) are Client Components. Data fetching runs in parallel with `Promise.all`.
- **Self-hosted fonts** through the `geist` package, so no third-party font requests and no layout shift.

### Security and architecture
- **Data Access Layer.** `requireUser()` is the only place a cookie becomes a user. Every page and every Server Action calls it, because Server Actions are public POST endpoints and must never trust the client.
- **Tenant isolation by design.** Every store method takes an `orgId` from the verified session, never from form input. Tests prove one organization cannot read, write or delete another's rows.
- **Signed sessions** with HMAC-SHA256 over the Web Crypto API (works in both Node and the proxy), `httpOnly` + `sameSite=lax` cookies, and an optimistic route guard in `proxy.ts`.
- **Passwords** hashed with `scrypt` and compared in constant time. Login returns the same error for an unknown email and a wrong password.
- **Validation** of every input with Zod 4, with field errors returned to accessible forms through `useActionState`.
- **Swappable storage.** Pages talk to a `DataStore` interface. The in-memory store powers local development, tests and the demo; a Supabase (Postgres + Row Level Security) store is the next step and changes only `lib/data/index.ts`.

### Pure, tested domain logic
The kanban move is one pure function, `moveTask()`. The client uses it for optimistic updates and the server uses it for the real write, so both always agree.

### Accessibility
- Labelled form fields with `aria-invalid` and `aria-describedby` error messages
- Keyboard drag and drop with screen-reader instructions and live announcements
- Skip link, visible focus rings, `prefers-reduced-motion` support
- A hidden data table behind the chart for screen readers

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, Cache Components, Partial Prerendering), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 with design tokens, class-variance-authority, lucide-react icons |
| Interaction | dnd-kit (pointer, touch and keyboard sensors), `useOptimistic`, `useActionState` |
| Validation | Zod 4 |
| Testing | Vitest, React Testing Library, jsdom |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Click **Try the live demo** for a seeded workspace, or create an account.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Vitest in watch mode |
| `npm run test:run` | Run all unit and component tests once |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run lint` | ESLint (Next.js core-web-vitals rules) |

### Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | In production | 32+ random characters used to sign session cookies. A dev-only fallback is used locally. |

## Project structure

```text
src/
├── app/
│   ├── actions/            # Server Actions (auth, workspace mutations)
│   ├── app/                # Signed-in area: dashboard, projects, clients, billing
│   ├── login/ signup/      # Auth pages
│   ├── pricing/            # Static marketing page
│   └── page.tsx            # Landing page
├── components/
│   ├── app/                # Kanban board, chart, forms, sidebar
│   ├── marketing/          # Header, footer, plans
│   └── ui/                 # Button, Field, Card, Badge primitives
├── lib/
│   ├── auth/               # Session tokens, password hashing, Data Access Layer
│   ├── data/               # DataStore interface, in-memory store, demo seed
│   └── domain/             # Types, Zod schemas, pure task and stats logic
└── proxy.ts                # Optimistic route guard
```

## Testing

```bash
npm run test:run
```

23 tests cover the kanban move logic, dashboard statistics, session token signing and tampering, tenant isolation in the data store, and accessible form fields.

## Roadmap

- [ ] Playwright end-to-end tests (sign up, create a project, move a task)
- [ ] GitHub Actions CI: lint, typecheck, unit tests, E2E and Lighthouse CI on every pull request
- [ ] Supabase store with Postgres Row Level Security
- [ ] Stripe Checkout in test mode for the Pro upgrade
- [ ] Deploy the live demo to Vercel

## Author

Built by **Mahya Kabiri**, Senior Frontend Engineer (React, Next.js, TypeScript).
[Portfolio](https://mahyakabiri.github.io/portfolio/) · [LinkedIn](https://linkedin.com/in/mahya-kabiri)

## License

MIT
