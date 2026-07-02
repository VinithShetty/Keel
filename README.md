# Keel

**Lay the keel before you build.**

Describe a product idea and Keel returns an honest MVP scope, a pragmatic tech stack, a realistic timeline, and a ranked risk register — reasoned live by an LLM, not filled from a template.

## Quick start

```bash
# Install dependencies
npm install

# Add your free Groq API key (no credit card required)
# 1. Sign up at https://console.groq.com/
# 2. Create an API key
# 3. Edit .env.local and set GROQ_API_KEY=gsk_...

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Required environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Yes | Free API key from [console.groq.com](https://console.groq.com/) — no credit card required |
| `GROQ_MODEL` | No | Model override (default: `llama-3.3-70b-versatile`) |

The API key is **server-only** — it never reaches the browser. All model calls go through the Next.js API route at `/api/generate`.

### Why Groq + Llama 3.3?

- **Free** — Groq's free tier includes 14,400 requests/day with no credit card
- **Fast** — Groq's LPU inference engine is the fastest available (~10x faster than GPU)
- **Open source** — Llama 3.3 70B is Meta's open-weight model, excellent at structured output
- **Tool use** — Groq supports OpenAI-compatible function calling for guaranteed JSON structure

## How it works

1. User describes an idea, picks a platform, and optionally adds constraints.
2. "Generate plan" fires **four parallel requests** to `/api/generate`, one per section.
3. Each request calls Groq's API with **tool use** (`tool_choice` forced) to guarantee structured JSON output matching the exact schema.
4. Results are validated with **Zod** before rendering. On validation failure, the API retries once automatically.
5. Each section renders independently — one section failing doesn't block the others.

### Architecture

```
Browser (client component)
  ├── 4 parallel POST /api/generate requests (SSE)
  └── Per-section loading / error / success states

Next.js API Route (/api/generate)
  ├── Input validation (Zod)
  ├── Groq SDK → Llama 3.3 70B (server-side, tool use)
  ├── Output validation (Zod)
  └── SSE response stream

No database, no auth — single-page stateless app.
```

### Output schemas (enforced via tool use)

- **Scope**: summary, hypothesis, buildNow/doLater/notNow feature lists
- **Stack**: per-layer choice + rationale, de-risk-first callout
- **Timeline**: total estimate, assumptions, numbered phase rail with deliverables
- **Risks**: severity-ranked risk cards with area tags and mitigations

## Tech stack

- **Next.js 16** (App Router) + TypeScript (strict)
- **Tailwind CSS v4** — CSS-native configuration with `@theme` blocks
- **Groq SDK** + Llama 3.3 70B — free, fast, open-source inference with tool use
- **Zod** — input and output validation
- **Framer Motion** — card entrance animations
- **Lucide React** — icons

## Features

- Four color-coded result sections (Scope, Stack, Timeline, Risks)
- Per-section regenerate without re-running the others
- Dark mode (system preference + manual toggle, persisted to localStorage)
- Mobile responsive (tested down to 375px)
- Keyboard submit (Cmd/Ctrl + Enter)
- Example idea pre-fill
- Markdown export
- Accessible: ARIA live regions, focus management, reduced motion support
- Print stylesheet (hides controls, clean output)

## Project structure

```
src/
├── app/
│   ├── api/generate/route.ts   API route (Groq + Zod)
│   ├── globals.css              Design system (CSS variables, dark mode)
│   ├── layout.tsx               Root layout (3 fonts)
│   └── page.tsx                 Main page (client component)
├── components/
│   ├── EmptyState.tsx           Before-first-run invitation
│   ├── ExportButton.tsx         Markdown download
│   ├── Header.tsx               Logo + dark mode toggle
│   ├── IdeaForm.tsx             Input form
│   ├── RisksCard.tsx            Risk register section
│   ├── ScopeCard.tsx            MVP scope section
│   ├── SectionCard.tsx          Shared card wrapper
│   ├── StackCard.tsx            Tech stack section
│   └── TimelineCard.tsx         Build timeline section
└── lib/
    ├── example.ts               Example idea data
    ├── export.ts                Markdown generation
    ├── prompts.ts               System prompt + tool definitions
    ├── schemas.ts               Zod schemas + types
    └── utils.ts                 cn() utility
```

## Deploy

The app deploys to Vercel with zero config. Set `GROQ_API_KEY` as an environment variable in your Vercel project settings.

```bash
npm run build   # Verify clean build
vercel          # Deploy
```
