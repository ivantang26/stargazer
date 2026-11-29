# Handoff — Stargazer UI/UX & 3D upgrade (graphite observatory)

Date: 2026-11-30 · Branch: `main` · Status: implemented, typechecked, production-built, browser-verified.

## What shipped

The public site is redesigned as a **graphite-dark precision observatory**: four layered
charcoal surfaces (`--bg #0a0c10` → `--surface #12151c` → `--surface-2 #0d0f14` (sunk) →
`--surface-3 #1a1f29` (raised)), one restrained violet (`#a595f8`) and one ice-blue
(`#7cc4f8`) carrying intent, Archivo display type over Geist, glass navigation, a
stationary survey grid with a slow aurora field, and one React Three Fiber hero canvas —
a faceted metallic star core with thin orbital rings carrying **one satellite per approved
service**. The Knowledge Workspace keeps its light "paper" surfaces (`:root` tokens); the
dark system lives entirely inside the `.public-site` scope in `globals.css`, so the two
worlds share token names but never values.

All marketing copy remains the previously approved content (`src/lib/i18n/en.ts` +
`zh-hant.ts`); the only new strings are the service-selector label and the motion-control
labels, added with full 繁體中文 parity. No logos, testimonials, metrics, or case studies
were invented; the demo dataset remains labelled synthetic.

## The ten techniques, and where they live

| # | Technique | Implementation |
|---|-----------|----------------|
| 1 | Short scramble accents + readable staggered reveals | `src/components/scramble.tsx` (mono eyebrows `01/02/03 · <approved heading>`, demo-log masthead datum, ≤48-char guard); headline word-stagger via CSS `.word` (chars for 繁體中文); `data-reveal` block reveals |
| 2 | Glassmorphism nav + selected surfaces | `.ps-nav-glass` (translucent charcoal + `backdrop-filter`, opaque `@supports` fallback), `.g-glass` service panel + hero badge chip; tokens `--glass-bg/--glass-border` |
| 3 | Responsive services bento grid | `src/components/home/feature-bento.tsx` — 4 cards, `lg:grid-cols-3` with 2-col spans, SpringCard surfaces |
| 4 | Damped spring micro-interactions | `src/components/spring-card.tsx` + `src/lib/motion-tokens.ts` (`SPRING` stiffness 320 / damping 26 / mass 0.9), Motion `layoutId` pills |
| 5 | Subtle aurora + stationary grid | `.g-grid` (static 48px hairline grid), `.g-aurora` (two faint radial fields, 36s drift, `html[data-motion="full"]` only) |
| 6 | Spotlight cards + keyboard equivalents | `[data-spotlight]` pointer radial driven by one page listener (`spotlight-layer.tsx`); `:focus-within` centers the same wash + inset ring |
| 7 | Native-scroll reveals + restrained parallax | `home/reveal.tsx` (IntersectionObserver, rebinds per route); scene camera pointer/scroll parallax is damped and bounded (±~0.5 world units) |
| 8 | Skeleton shimmer only for real async | `.shimmer` (dark charcoal sweep) used only in live-ask busy, demo-client busy, ask-client generating |
| 9 | Dynamic pills from actual route/section state | `nav-links.tsx` (route pill via `usePathname` + `layoutId`), hero service tabs (`aria-selected` + layout pill), footer motion toggle pill |
| 10 | Layered dark surfaces + explicit interactive-state tokens | `.public-site` block: `--hover-wash`, `--active-wash`, `--disabled-opacity`, `--glass-*`, four surface layers; component classes consume them |

## One motion policy (Motion · CSS · Three.js · timers)

- **Store**: `src/lib/motion-store.ts` — framework-agnostic; `motionLevel()` ("full"/"reduced"),
  `motionMode()` ("system"/"reduced"), visibility, `damp()` helper. The WebGL scene and the
  scramble timer import this store directly; there is no second policy.
- **React**: `motion-provider.tsx` wraps both root layouts with `MotionConfig reducedMotion="always|never"`.
- **CSS**: `html[data-motion="full"|"reduced"]` gates every hidden initial state, the aurora, shimmer,
  and the brand-orbit draw; `html[data-visible="false"]` pauses the aurora when the document hides.
- **Pre-paint bootstrap**: an inline script in both layouts sets `data-motion`/`data-visible`
  before first paint, so a stored "Reduce" choice never flashes entrance animations (verified on reload).
- **Control**: footer segmented toggle — *Follow system / Reduce motion* (`motion-toggle.tsx`,
  strings `common.followSystem` / `common.reduceMotion`), persisted in `localStorage("stargazer.motion")`.
  Reduced mode: scramble static, parallax/tilt/aurora/shimmer/scene off, entrances settled —
  all content and state feedback preserved (verified in-browser: `canvasCount: 0`, `wordAnim: none`,
  reveals visible).
- **Hidden document**: aurora pauses via CSS; the scene's frameloop goes `"never"` (zero GPU work);
  Motion throttles itself on rAF.

## Hero scene lifecycle (client-only, fault-tolerant)

`hero.tsx` (server) → `hero-stage.tsx` (client composition) → `hero-canvas.tsx` (the
`next/dynamic` `ssr:false` boundary **inside a Client Component**, as Next requires).

- **State machine**: poster first → mount on hero-visible → 4s visible-time loading clock →
  ready (crossfade) / timeout (terminal poster; late results ignored via ref flags) →
  renderer/module/context-loss failure (terminal poster; `SceneErrorBoundary` +
  `webglcontextlost` + `failIfMajorPerformanceCaveat`) → reduced policy (terminal poster, any time).
- **Quality tiers** (`detectTier`): high (dpr ≤2, 420 pts, AA) / medium (dpr 1.6, 280 pts) /
  low (dpr 1, no AA, 150 pts) from `hardwareConcurrency`/`deviceMemory`/`devicePixelRatio`.
- **Frame discipline**: all animation is refs + delta time (`damp()`), no per-frame setState;
  `frameloop = visible ? "always" : "never"` — continuous rendering only while the scene is
  genuinely animated on screen; offscreen hero pauses only the scene.
- **Cleanup**: owned geometries/materials/textures disposed on unmount; three/drei shared
  caches untouched.
- **Without 3D**: `scene-poster.tsx` (matching SVG composition) covers no-JS, reduced,
  timeout, blocked WebGL; the copy, service selector (real ARIA tabs, arrow/Home/End keys),
  demo panel, and all CTAs are plain HTML — verified functional with the scene unmounted.

## Contact form (real backend, idempotent)

- Client (`contact-form.tsx`): one idempotency key per form session (UUID), **reused across
  retries**; success shown only after acceptance; uncontrolled fields preserve input on failure.
- Server (`api/leads/route.ts`): reference derived deterministically from the key
  (SHA-256 → `SG-XXXXXXXXXX`), `INSERT OR IGNORE`, retries return the stored reference with no
  duplicate row — verified: same key → `SG-XPNDSYC3VL` twice; new key → different reference.
- Analytics: `track("lead_submitted")` carries only the enquiry type — no message/name/email,
  commented in code.

## Verification evidence

- `tsc --noEmit` clean; `next build` clean (49 pages; homepage first-load JS 185 kB — Motion
  included, the R3F scene is a separate chunk mounted only when the hero is visible).
- Production server (`next start`) smoke: all 12 public routes 200 in both locales; `/app` 307
  for anonymous; `/api/demo/ask` 405 on GET as designed.
- Browser (Chromium via in-app browser):
  - ARIA tree: glass banner with real links, h1 with `aria-label` + word units, `tablist` with
    4 tabs, `tabpanel` following selection, demo log, section eyebrows.
  - WebGL live: canvas mounted (1425×849), poster faded (`opacity 0`), motion `full`.
  - Service selector: click selects + panel swaps; ArrowRight moves selection **and focus**.
  - Demo ask: suggested question → answer with 5 citation chips.
  - Reduced toggle: canvas unmounted, poster restored, word/aurora animations `none`,
    reveals visible, `localStorage` persisted; "Follow system" restores.
  - Reload with stored preference: `data-motion="reduced"` present from the pre-paint bootstrap.
  - Mobile 390×844: nav collapses to Sheet, tabs stack, scene recedes to 55% opacity.
- Not run in this environment (no devices available): iOS Safari, Android Chrome, real
  slow-network and forced context-loss hardware paths. The code paths exist for all of them
  (`webglcontextlost`, timeout tier, `@supports` glass fallback, `low` tier); test on hardware
  before release.

## Design / motion tokens (quick reference)

- Surfaces: `--bg #0a0c10` · `--surface #12151c` · `--surface-2 #0d0f14` · `--surface-3 #1a1f29` · bands `--night #06070a`
- Ink: `--ink #e9ecf4` · `--ink-soft #9aa3b5` · `--muted #6d7688` · hairlines `rgba(233,236,244,.09/.18)`
- Accent: `--accent #a595f8` (hover `--accent-strong #b9acfa`, ink-on-accent `#0b0d12`) · ice `--ice #7cc4f8`
- States: `--ok #5ecf8f` · `--warn #d9a24a` · `--danger #f07f7f` (low-alpha washes)
- Motion: durations 140/260/440 ms; ease `cubic-bezier(.22,1,.36,1)`; spring 320/26/0.9 (soft 210/28/1.0)
- Tailwind: `ps.*` family (+ `raised`, `ink-soft`, `accent-text`, `ice`, `ok`) resolves to the scoped vars; `shadow-glow` for featured surfaces.

## Asset notes

- `public/fonts/` (committed): self-hosted Archivo + STIX Two Text variable woff2 (latin,
  latin-ext), `font-display: swap`, unicode-range split. Geist Sans/Mono ship via the `geist` npm package.
- `scene-poster.tsx` is code-drawn SVG (no binary asset); `star-field.tsx` remains the interior-band mark set.
- `assets/` (committed): public-domain astronomical engravings + Victoria Harbour photograph with
  `credits.json`; footer credit line unchanged. `public/assets/` holds the served copies.

## Changed files (this increment)

- Tokens/CSS: `src/app/globals.css` (`.public-site` graphite scope, motion gates, observatory utilities), `tailwind.config.ts`
- Motion system: `src/lib/motion-store.ts`, `src/lib/motion-tokens.ts`, `src/components/{motion-provider,motion-toggle,scramble,nav-links,spring-card}.tsx`
- Hero/3D: `src/components/hero-stage.tsx`, `hero-canvas.tsx`, `hero-scene.tsx` (rewritten for R3F), `scene-poster.tsx` (new), `src/components/home/hero.tsx`
- Sections: `feature-bento.tsx`, `how-it-works.tsx`, `pricing-strip.tsx`, `final-cta.tsx`, `page-hero.tsx`, `live-ask.tsx`, `site-nav.tsx`, `site-footer.tsx`
- Layouts: `(public)/[locale]/layout.tsx`, `(workspace)/app/layout.tsx` (provider + bootstrap)
- Backend: `src/app/api/leads/route.ts`, `src/components/contact-form.tsx`
- i18n: `src/lib/i18n/en.ts`, `zh-hant.ts` (4 new keys each, parity kept)
- Deps: `package.json` / lockfile — added `motion@12.43.0`, `@react-three/fiber@8.18.0`, `@react-three/drei@9.122.0` (React 18 / Next 14 compatible; fiber v9 / drei v10 need React 19 and were deliberately avoided; no second animation library was introduced — `motion` replaces nothing, there was none)

## Unresolved / integration notes

1. **Preview injector**: the layouts ship an `impeccable-live` script pointing at
   `http://localhost:8400/live.js` (a local design-preview tool). In production it 404s
   silently, but it should be gated by an env check before external release.
2. **Tier detection**: `navigator.deviceMemory` is Chromium-only; other browsers fall back to
   cores + dpr (safe defaults, "medium").
3. **Content-level pending decisions** (from PRODUCT.md, unchanged by this work): deployment
   region/subprocessors unselected; prices remain proposals; no customer evidence exists.
4. `DESIGN.md` documents the previous "Observing Log" paper/night system (still accurate for
   the workspace surfaces); the public-site direction is now the graphite observatory
   described here.
