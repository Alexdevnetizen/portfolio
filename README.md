# Alex — Portfolio

Personal portfolio for Alex: web apps, n8n automations and Python services. Built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4 in a light-only "Museum" theme: white surfaces, charcoal ink and a terracotta accent.

## Run locally

On Windows PowerShell, use `npm.cmd` if script execution is restricted.

```bash
npm.cmd install
npm.cmd run dev      # http://localhost:3000
npm.cmd run build    # production build
npm.cmd run lint
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | Hero, Work (2 web projects + 4 n8n automations), Stack, Services, Contact |
| `/work/telegram-finance-bot` | Interactive n8n canvas (main + finance sub-workflow) |
| `/work/indeed-cfo-outreach` | Interactive n8n canvas (main + email sub-workflow) |
| `/work/ai-compliance-lead-intake` | Interactive n8n canvas (intake + error workflow) |
| `/work/message-classifier` | Interactive n8n canvas |

The two web app cards in Work link straight to their live sites (`https://clientos.space` and the ROAM demo on Vercel), configured in `src/data/site.ts`. Only the n8n workflows have internal case-study pages.

## How it is put together

- **Design tokens** live in `src/app/globals.css` under `:root` and map into Tailwind v4 with `@theme inline` (`bg-bg`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `rounded-card`, `font-display`, `font-serif`, `font-hand`). Change the palette once in `:root`.
- **Fonts** via `next/font/google`: Bricolage Grotesque (display), DM Sans (body), Instrument Serif (italic accents), Caveat (handwritten notes). No external font requests at runtime.
- **Home copy** is in `src/app/page.tsx`. Contact links and live project URLs are in `src/data/site.ts`.
- **Automation case studies** are content-driven: `src/data/workflows.ts` holds case-study copy plus per-node metadata (friendly label, subtitle, description, parameters) keyed to the raw n8n workflow JSON in `public/downloads/`. The canvas component is `src/components/WorkflowCanvas.tsx`.
- **Canvas**: renders the exported workflow JSON directly — nodes are placed from their real export coordinates (with small `dx`/`dy` display offsets in `src/data/workflows.ts` where cards would otherwise collide). Supports drag-to-pan, wheel zoom, drag nodes, fit view, reset layout, minimap, workflow tabs and a click-for-parameters panel. It is a read-only replica, not connected to n8n.
- **Downloads** under `public/downloads/` are the sanitised workflow JSON exports, also downloadable from each automation case study.
- **Images** live in `public/images/` (`clientos.jpg`, `roam-hero.png`).
- **Doodles** (`src/components/Doodles.tsx`) are original inline SVGs, animated with CSS and disabled under `prefers-reduced-motion`.

## Editing workflow data

Each entry in `AUTOMATIONS` (`src/data/workflows.ts`) has:

- `files[]`: one or more exported workflows (`raw` JSON, `download` path, `meta` for nodes, `play` order retained from the walkthrough build)
- `summary`, `highlights`, `facts`, `credentials`, `placeholders`, `importSteps`, `sanitization`

To add or update a workflow: drop the sanitised JSON in `public/downloads/`, import it in `src/data/workflows.ts`, add node metadata (labels and descriptions), and add an `Automations` entry. The home card uses the `short` line and `tags`; the mini flow on the home card is `FLOW_STEPS` in `src/app/page.tsx`.

## Deploy

Vercel-ready: import the repo, framework preset Next.js, no environment variables required. All case-study routes are generated statically.
