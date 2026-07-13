# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is an EmDash site — a CMS built on Astro with a full admin UI. Package manager: **pnpm**.

## Commands

```bash
pnpm install          # Install dependencies (first-time setup)
npx emdash dev        # Start dev server (runs migrations, seeds, generates types)
npx emdash types      # Regenerate TypeScript types from schema
pnpm build            # Production build (outputs to dist/)
pnpm start            # Run production build (node ./dist/server/entry.mjs)
pnpm typecheck        # Type-check with astro check
```

Dev server: `http://localhost:4322` — Admin UI: `http://localhost:4322/_emdash/admin`

## Key Files

| File | Purpose |
| ---- | ------- |
| `astro.config.mjs` | Astro config with `emdash()` integration, SQLite, local storage, and the `marketing-blocks` plugin |
| `seed/seed.json` | Schema definition + demo content (only `pages` collection + `primary` menu) |
| `emdash-env.d.ts` | Generated types for collections (auto-regenerated on `npx emdash dev`) |
| `src/layouts/Base.astro` | Full site shell: sticky dark header with logo/menu, footer with contact info, SEO wiring |
| `src/styles/global.css` | Design tokens (CSS variables), Google Fonts, reset, and utility classes |
| `src/utils/site-identity.ts` | Wraps `getSiteSettings()` with defaults for title, tagline, logo |
| `src/plugins/marketing-blocks/index.ts` | Custom plugin: registers all `lottus.*` Portable Text block types in the admin UI |
| `src/components/MarketingBlocks.astro` | Dispatches Portable Text blocks to their Astro component renderers |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** — Querying content, rendering Portable Text, schema design, seed files, site features.
- **creating-plugins** — Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** — CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. Call `search_docs` to verify APIs, hooks, and config options — don't rely on training-data recall.

## Site Architecture

This is a **single-page marketing site**. All visible content comes from a single CMS entry: the `pages` collection entry with slug `"inicio"`.

- `/` — fetches `pages/inicio` and renders it with `<MarketingBlocks>`
- `/[slug]` — currently a catch-all that also renders the `inicio` entry (placeholder for future pages)
- `/404` — static fallback

There are no `posts`, taxonomies, widget areas, or archive pages. The schema in `seed/seed.json` defines only one collection (`pages`) and one menu (`primary`).

## Marketing Blocks Architecture

Page content is structured as Portable Text. Each block has a `_type` of the form `lottus.*`. The flow for adding a new block:

1. **Register in plugin** (`src/plugins/marketing-blocks/index.ts`): add a new entry to `admin.portableTextBlocks` with its `type`, `label`, `category: "Lottus"`, and `fields` array.
2. **Create Astro component** (`src/components/blocks/LottusMyBlock.astro`): receive data via `Astro.props.node` (e.g. `const { items } = Astro.props.node`).
3. **Wire in dispatcher** (`src/components/MarketingBlocks.astro`): import the component and add `"lottus.my_block": LottusMyBlock` to the `types` map.

Current blocks (all under the `"Lottus"` category in the admin):

| Block type | Component | Description |
| ---------- | --------- | ----------- |
| `lottus.hero_tabs` | `LottusHeroTabs` | Tabbed hero with full-bleed background images |
| `lottus.about_cards` | `LottusAboutCards` | Three fixed presentation cards with links |
| `lottus.services` | `LottusServices` | Repeating service cards with icon and URL |
| `lottus.philosophy` | `LottusPhilosophy` | Dark section with pill headline and subheadline |
| `lottus.stats_row` | `LottusStatsRow` | Row of large statistics (up to 8) |
| `lottus.image_cta` | `LottusImageCta` | Full-bleed image with CTA overlay |
| `lottus.industries` | `LottusIndustries` | Radar chart + industry list |
| `lottus.testimonials` | `LottusTestimonials` | Testimonial cards with metric |
| `lottus.insights` | `LottusInsights` | Blog/post preview cards |
| `lottus.cta_banner` | `LottusCtaBanner` | CTA banner with headline, subheadline, button |
| `lottus.ticker` | `LottusTicker` | Animated horizontal scrolling text |

## Design System

`src/styles/global.css` defines all tokens. Reference them in `<style>` blocks or inline styles:

```css
--font-display: "Work Sans", sans-serif;   /* headings */
--font-body: "Poppins", sans-serif;        /* body text */

--color-accent: #B4E717;     /* lime-green CTA color */
--color-dark: #1C4B42;       /* dark green (header, footer background) */
--color-dark-2: #163D36;     /* darker green (mobile nav) */
--color-text: #2a2a2a;
--color-surface: #f5f7f5;

--radius: 6px;  --radius-lg: 12px;  --radius-btn: 100px;
--container: 1280px;
--section-py: 5rem;
```

Icons use Iconify (loaded via CDN in `Base.astro`): use `<iconify-icon icon="lucide:arrow-right">` inline or the `icon` field in block data (e.g. `"lucide:truck"`).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID.
- Always call `Astro.cache.set(cacheHint)` on pages that query content.
- Block components receive data via `Astro.props.node` — not `Astro.props` directly.
- Image fields in the CMS are objects (`{ src, alt }`). Block image fields currently use plain URL strings stored in text inputs.
