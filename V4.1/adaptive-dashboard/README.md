# Picasso Adaptive Dashboard

A React + TypeScript two-page application that orchestrates adaptive dashboards from JSON data, business intent, and a visual aesthetic prompt. The landing page collects inputs, the orchestration pipeline generates a deterministic `DashboardPlan`, and the `/dashboard` route renders the adaptive output.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

## Environment

The AI pipeline uses Gemini. Add the key in a `.env` file:

```
VITE_GOOGLE_API_KEY=your_key_here
VITE_GEMINI_MODEL=gemini-2.0-flash-lite
```

## Flow

1. Open `/`
2. Provide JSON data, a business intent prompt, and an aesthetic prompt
3. Click **Generate Dashboard**
4. `runPicassoPipeline()` executes the Theme, Priority, Density, and Composer engines
5. Navigate to `/dashboard` and render the adaptive layout

## Architecture

```
src/
├── pages/
│   ├── LandingPage.tsx           # Input + orchestration trigger
│   └── DashboardPage.tsx         # Generated adaptive dashboard
├── state/
│   └── OrchestrationContext.tsx  # Centralized orchestration state
├── langchain/
│   └── pipeline.ts               # Theme + Priority + Density → Composer
├── composer/                     # Deterministic layout planner
├── priority/                     # Semantic relevance scoring engine
├── semantic/                     # Semantic → Theme compiler
├── theme/                        # Token system + resolver
└── components/
    ├── charts/                   # Recharts renderers
    └── rendering/                # Adaptive dashboard renderer
```

## Input JSON Format

```json
[
  {
    "type": "bar",
    "title": "Sales Data",
    "data": [
      { "label": "Food", "value": 80 },
      { "label": "Bottle", "value": 45 }
    ]
  }
]
```

Supported `type` values: `"bar"` · `"pie"` · `"line"`

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tooling)
- **Tailwind CSS v4** (utility-first styling)
- **Recharts** (charts)
- **Framer Motion** (subtle motion)
- **DM Sans** + **Syne** (Google Fonts)
