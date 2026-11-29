---
name: Stargazer
description: The Observing Log — a deep navy night field over warm-white ruled paper; one blue-violet ink carries actions, stamps, and selection; mono records the session data.
colors:
  night: "#10142e"
  night-raised: "#1a2044"
  night-ink: "#eeecdf"
  night-soft: "#b7b8cd"
  night-faint: "rgba(238, 236, 223, 0.16)"
  night-accent: "#a89df6"
  bg: "#faf8f1"
  surface: "#fffdf6"
  surface-2: "#f1edde"
  paper-app: "#f7f4ec"
  surface-raised-app: "#efeadc"
  ink: "#1d2135"
  ink-soft: "#454a63"
  muted: "#5e6379"
  ink-faint: "#9ba0b5"
  accent: "#4635b8"
  accent-strong: "#36299b"
  accent-ink: "#ffffff"
  accent-soft: "#e9e5f8"
  accent-selection: "#d9d2f4"
  warn: "#8a5300"
  warn-soft: "#f6ecd8"
  danger: "#b3261e"
  danger-soft: "#f9e5e1"
  ok: "#22764a"
  line: "#ded9c6"
  line-strong: "#c9c2a8"
typography:
  display:
    fontFamily: "Archivo, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  display-lg:
    fontFamily: "Archivo, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif"
    fontSize: "44px"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.025em"
  display-xl:
    fontFamily: "Archivo, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif"
    fontSize: "52px"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Archivo, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist Sans, 'PingFang TC', 'Microsoft JhengHei', 'Noto Sans TC', ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  doc-voice:
    fontFamily: "'STIX Two Text', 'Noto Serif TC', 'PingFang TC', Georgia, serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.65
  label-mono:
    fontFamily: "'Geist Mono', ui-monospace, 'SFMono-Regular', monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0.12em"
  caption:
    fontFamily: "Geist Sans, 'PingFang TC', 'Microsoft JhengHei', 'Noto Sans TC', ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "6px"
  lg: "10px"
  stamp: "4px"
  pill: "99px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "64px"
  section-lg: "112px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "500 15px/1 Geist Sans, ui-sans-serif, sans-serif"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "500 15px/1 Geist Sans, ui-sans-serif, sans-serif"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
  button-secondary-night:
    backgroundColor: "transparent"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    typography: "400 15px/1.5 Geist Sans, ui-sans-serif, sans-serif"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  citation-ticket:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "400 13.5px/1.4 Geist Sans, ui-sans-serif, sans-serif"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  app-nav-link-active:
    backgroundColor: "rgba(168, 157, 246, 0.12)"
    textColor: "#ffffff"
    typography: "500 14px/20px Geist Sans, ui-sans-serif, sans-serif"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "36px"
---

# Design System: Stargazer

## Overview

**Creative North Star: "The Observing Log"**

Stargazer's interface is one night at the telescope. A deep navy observatory field (`--night` #10142e) commits whole regions — the public hero band, every interior page hero, the footer, and the workspace navigation rail — while everything between is warm-white ruled paper (`--bg` #faf8f1) where the product actually reads. The two worlds meet at the **sky-line**: a hairline rule carrying 96px survey tick marks that closes every night band, kept visible by a 48px paper inset before content resumes. One blue-violet ink (#4635b8) carries every action, citation stamp, and selection; ivory star points and hairline orbital arcs appear only as field marks, held right of the text column, never as decoration piles. The demonstration is the strongest visual element: the homepage demo is drawn as the session log itself, opening on the paper just below the night band, answers materializing as timestamped entries with citations stamped in like tickets.

Four type voices divide the work: Archivo speaks the print voice (every headline, tight and tracked -0.02 to -0.025em), Geist Sans works the interface (body, controls, navigation), STIX Two Text is the document's own voice (passages and answers read as documents), and Geist Mono records the session data (timestamps, entry numbers, plate references — small, uppercase, letter-spaced). Motion runs on one clock: a single ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`) and three durations (150/320/560ms) plus one deliberate exception — the homepage night's arrival (`.rise`), an authored focal entrance at 640ms/14px with 80ms-beat stagger (140ms steps), permitted by the 500–800ms focal-entrance tier. The orchestrated motions are exactly three: the entry cascade (an answer rises, then its citation tickets stamp in), the night's arrival, and the brand orbit draw (stroke-dashoffset, once, 900ms, on the public masthead and footer). Data figures count up from their previous value (ease-out cubic ~700ms, reduced-motion renders the final value immediately). The homepage night is a WebGL title sequence (three.js, `hero-scene.tsx`): the camera dollies in once over 2.4s while stars fade to magnitude and the wireframe celestial sphere turns, then rendering stops entirely — pointer and scroll parallax are render-on-demand, the tab hidden state pauses it, and the SVG StarField underneath remains the fallback for reduced motion, no WebGL, or no JS. The band is never a continuous animated background. Supporting interaction grammar: the sticky masthead is glass (`ps-nav-glass`, translucent night + backdrop blur); the hero band carries a static survey dot grid; interactive cards spring-lift (`lift`, 380ms spring); committed cards carry a pointer-following violet spotlight wash (`data-spotlight`, one page listener); loading states shimmer (`shimmer`, paper-toned sweep); headline type arrives as staggered words (English) or characters (繁體中文) capped at nine beats; the log masthead datum decodes once from instrument glyphs; the workspace rail's current link is one measured pill that springs between entries (`app-nav__pill`). `prefers-reduced-motion` collapses all of it, and a `?noanim` URL capture affordance settles every entrance for full-page screenshots.

The canonical world is **light-only**: an auto-dark public variant was retired deliberately — the product brief pins warm-white content sections, and the navy hero carries the night. `:root` declares `color-scheme: light`; no dark palette exists to fall back on. The public site runs in Persuade mode; the Knowledge Workspace runs in Operate mode, and the world reaches it only as type, palette, density, and one signature move — paper surfaces, a navy navigation rail, violet ink, and mono entry numbers. Imagery is almost absent by design: the only authored graphic is the StarField SVG (drawn in code), beside one pre-existing licensed photograph of Victoria Harbour on the homepage's local band. Direction provenance: "The Observing Log," assigned by concept-seed roll (seed `1e68517494b41998`), built code-led.

**Key Characteristics:**
- Night field and paper as whole regions, joined by the tick-marked sky-line — no gradient in-between.
- One blue-violet ink (#4635b8); on the night field it lifts to a lighter violet (#a89df6) for contrast.
- Print voice (Archivo 600, tracking −0.02 to −0.025em) leads every heading; interface voice carries body and controls.
- Document passages set in STIX Two Text — answers read as documents, not UI.
- Geist Mono for session data: timestamps, entry numbers, plate and version references.
- Hairline rules and tick marks rule section boundaries — every night band closes with the sky-line and a 48px paper inset; entries are numbered; citations are tickets of origin (document · version · passage).
- Quiet radii (6px controls, 10px panels, 4px stamps); elevation declared once and reserved for floating panels.
- Light-only canonical world; reduced-motion respected; `?noanim` capture affordance.

## Colors

A restrained two-region palette — deep observatory navy and warm ivory paper — with a single blue-violet ink carrying all intent, plus three semantic state colors that never decorate.

### Primary
- **Blue-Violet Ink** (#4635b8): the one accent. Buttons and primary actions, inline citation chips, focus outlines, caret color, selection tint, the workspace progress fill, and the featured pricing ring. Hover deepens to **Deep Violet** (#36299b); accent text on paper uses **Deep Violet** (#38299b, `--accent-text`).
- **Starlight Violet** (#a89df6, `--night-accent`): the same ink lifted for the night field — the star mark, active workspace nav tint, and entry markers on navy.

### Secondary
- **Ochre Warning** (#8a5300) on **Amber Wash** (#f6ecd8): pending states and the honest "insufficient evidence" entry — the insufficient-evidence border uses the wash family (#e3cf9a).
- **Signal Red** (#b3261e) on **Red Wash** (#f9e5e1): destructive actions and failed states only.
- **Verified Green** (#22764a) on green wash (#e2efe4): ready states and the ready document tag.

### Neutral
- **Observatory Night** (#10142e): the field itself — hero band, page heroes, footer, workspace rail. **Night Raised** (#1a2044): the mobile menu panel.
- **Ivory Ink** (#eeecdf): headline and body text on the night. **Ivory Soft** (#b7b8cd): secondary text on the night. **Night Hairline** (`rgba(238, 236, 223, 0.16)`): rules and borders on the night.
- **Warm Paper** (#faf8f1): the public content background. **Ruled Panel** (#fffdf6): raised cards and panels. **Sunk Row** (#f1edde): inset rows, question chips, source tickets. **Workspace Paper** (#f7f4ec) and **Workspace Raised** (#efeadc): the app variants (Tailwind `paper`, `--surface-raised-app`).
- **Logbook Ink** (#1d2135): primary text on paper. **Soft Ink** (#454a63) and **Faded Ink** (#5e6379): secondary and meta text. **Ghost Ink** (#9ba0b5): the faintest ink, used for hover borders.
- **Hairline Rule** (#ded9c6): the default border everywhere on paper. **Strong Rule** (#c9c2a8): table header rules and the paper sky-line.
- **Selection Violet** (#d9d2f4): the `::selection` background.

Tailwind's config also declares ramp ends the markup does not currently use — `navy-950` #0b0f24, `navy-700` #2a3160, `accent-400` #7a6ce0, and a `max-w-content` (72rem) — recorded in the sidecar's tonal ramps, not promoted to tokens here. The `navy`, `accent`, `paper`, `ink`, and `line` families in Tailwind alias the CSS custom properties, which are the canonical source (`ps-*` utilities resolve to `var(--…)`).

### Named Rules
**The One Ink Rule.** One blue-violet ink carries every action, stamp, and selection on both regions. It never gains a second accent; on the night field it changes value, not identity (#4635b8 → #a89df6). Warning, danger, and success are states, not accents — they mark document status and errors only.

**The Whole-Region Rule.** Navy commits entire regions (hero band, page hero, footer, workspace rail) and never appears as scattered shapes, chips, or cards on the paper. Between night bands, everything is warm-white paper; `color-scheme: light` is pinned.

## Typography

**Display Font:** Archivo (self-hosted variable woff2, latin + latin-ext), fallback to the Traditional-Chinese sans chain (Noto Sans TC / PingFang TC / Microsoft JhengHei).
**Body Font:** Geist Sans (via the `geist` npm package, exposed as `--font-geist-sans` on `<html>`), same Chinese sans fallbacks.
**Document Font:** STIX Two Text (self-hosted variable woff2, latin + latin-ext), fallback to Noto Serif TC / PingFang TC / Georgia.
**Label/Mono Font:** Geist Mono (via the `geist` package, exposed as `--font-geist-mono`), fallback to ui-monospace / SFMono-Regular.

*Provenance:* Archivo and STIX Two Text are vendored as self-hosted variable woff2 files in `public/fonts/` (fetched from Google Fonts; `@font-face` declared in `globals.css` with `font-display: swap` and unicode-range splits); Geist Sans and Geist Mono ship through the `geist` (^1.3.1) package and are wired as CSS variables in both the public and workspace layouts. Every stack names Chinese fallbacks for Traditional-Chinese parity.

**Character:** An instrument-clean print voice over a quiet interface — Archivo headlines read like an observatory logbook's printed masthead, Geist Sans works invisibly underneath, STIX Two Text lends passages the dignity of the source document, and Geist Mono marks machine truth (time, order, version).

### Hierarchy
- **Display** (Archivo 600, line-height 1.07–1.08, tracking −0.025em): the hero and page-hero `h1` only. The ramp ships four steps: **36px** base → **48px** at md (the interior-hero peak) → **46px** at lg and **52px** at xl on the homepage hero. The homepage headline block is capped at 720px with a 15em measure; interior heroes cap at 20ch.
- **Headline** (Archivo 600, 24→30px, tracking −0.02 to −0.025em): every `h2` — section titles, workspace page titles (34px in the app header), final CTA.
- **Title** (Archivo 600, 19px, tracking −0.02em): card and feature titles; 17px Geist Sans semibold for step titles beneath ruled headers.
- **Body** (Geist Sans 400, 16px / 1.6): default reading voice; dense UI rows at 14–15px. Long-form measures max out at 68ch (`doc-body`, prose) and 72ch (workspace subtitles).
- **Operational density steps (intentional, workspace only).** The Knowledge Workspace is an Operate surface and keeps its own compact scale off the marketing ramp: meta/labels 12px, table and list rows 14px, control text 15px, section titles 20px, stat values 28px, page titles 34px, usage figures 40px — always tabular where numeric. These steps are deliberate reading-first density, not off-system literals.
- **Document Voice** (STIX Two Text 400, 16.5px / 1.65; source excerpts 17px/28px): answers, citation excerpts, source-panel passages.
- **Label/Mono** (Geist Mono 500, 10.5–12px, uppercase, tracking 0.12–0.14em): the log masthead, entry timestamps, entry numbers, version references (`v3`), citation chips (11px/600).
- **Caption** (Geist Sans 400, 13px, Faded Ink): the quietest voice — the hero's caption line beneath the session log, footer legal notes, and small log annotations.

### Named Rules
**The Four Voices Rule.** Archivo speaks headlines, Geist Sans works the interface, STIX Two Text is the document's own voice, Geist Mono records the session. A heading is never set in the interface face; a passage is never set in the interface face; a timestamp is never set in a proportional face.

**The Document's Voice Rule.** Answers and cited excerpts render in STIX Two Text (`.doc-voice`) — the interface quotes the document; the document does not wear the interface's clothes.

## Layout

The public site sits in a centered container: **1200px max-width, 20px side padding (32px from 768px)**. Section rhythm is generous and even — 64px vertical (80px from 768px) for standard sections, 80→112px for the flagship feature and pricing bands. The homepage hero is a single-column night band — the headline block capped at **720px** (36→48→46→52px display steps) with its subline and two actions — closed by the sky-line; the session log then begins **on the paper, 48px below the line**, left-aligned on the same container axis and capped at **560px**, with the 13px caption note beneath it. No overlap or negative-margin composition: the band and the log stack cleanly, and the fold lands on the paper with the log already in view. Interior heroes split 1fr / 480px when they carry an aside.

The workspace keeps an operational density: **app pages max 1440px** (reading surfaces 1200px) padded 40/32/64px, a 256px sticky night rail from 1024px, and a 3fr/2fr dashboard grid that collapses below 1280px. The ask thread and composer center on a **768px column**; stat cards run 4-up → 2-up (below 1280px) → 1-up (below 768px).

Reading measures are bounded everywhere: 68ch for long-form prose and article bodies, 64ch for FAQ answers, 72ch for workspace subtitles, 15–20ch for display headlines.

Breakpoints are Tailwind defaults — **sm 640px, md 768px, lg 1024px, xl 1280px** — and the hand-written CSS hooks the same values (container padding at 768px, app shell row at 1024px, stat/dashboard collapses at 1280px/768px). The public masthead collapses its nav behind a `<details>` menu below 1024px; the workspace rail becomes a top bar with a drawer below 1024px. One structural constant: **every night band is followed by a 48px paper inset** (`h-12`, rendered explicitly after interior page heroes) so the boundary rule and its survey ticks stay visible between the band and the content that follows; the homepage log sits at the same 48px inset below its band.

## Elevation & Depth

This is a **flat, ruled world with tonal layering** — depth comes from hairline borders, sunk tonal rows (#f1edde / #efeadc), and the night/paper region split, not from shadow. Elevation is declared once as a soft offset shadow and reserved for elements that truly float over the page; everything else stays flat.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 2px 4px rgba(16, 20, 46, 0.05), 0 12px 32px -12px rgba(16, 20, 46, 0.18)`, `--shadow`): the hero session log, answer fragments, the mobile menu. The one shadow the world acknowledges.
- **Panel card** (`0 2px 4px rgba(16, 20, 46, 0.06), 0 16px 40px -16px rgba(16, 20, 46, 0.24)`, Tailwind `shadow-card`): the workspace's floating source panel only.
- **Active tab** (`0 1px 2px rgba(16, 20, 46, 0.05)`): the workspace tab control's 1px lift.

### Named Rules
**The One Shadow Rule.** Shadows appear only where an element genuinely floats above the page — the demo log, mobile menu, and slide-over source panel. Cards, rows, and sections on the paper are flat; their edges are hairlines, their depth is tonal.

## Shapes

Quiet radii on ruled paper: **6px for controls** (buttons, inputs, tabs, tickets, chips-with-borders), **10px for panels** (cards, the log panel, image frames), **4px for stamps** (inline citation chips, entry-number markers, highlight marks). The only pill is the document status tag (`99px`, `.ui-tag`); the progress bar runs at 2px. Edges are 1px hairlines everywhere — `#ded9c6` on paper, `rgba(238, 236, 223, 0.16)` on the night — with a single dashed border reserved for the workspace empty state. Two recurring silhouettes define the world: the **sky-line** (a ruled boundary carrying 1px survey ticks every 96px, drawn with `repeating-linear-gradient`) and the **entry row** (top-ruled rows with a numbered mono index in a 4px stamp). The StarField adds one geometry: nine second-magnitude round points, three four-point first-magnitude stars, and two hairline orbital arcs (centered at 1060,110, rotated −24°) — survey marks, not scenery.

### Named Rules
**The Quiet Radius Rule.** 6px controls, 10px panels, 4px stamps, one pill for status tags. Nothing is rounder; the world is ruled paper, not bubbles.

**The Quiet Field Rule.** Field marks never enter the text column: every StarField mark sits at x ≥ 850 in the 1200×520 viewBox, with the orbital arcs swung so their leftmost reach clears the headline; on phones the viewport crop takes the marks, leaving the quiet field.

## Components

### Buttons
- **Shape:** gently rounded rectangles (6px radius), inline-flex with an 8px icon gap.
- **Primary:** Blue-Violet Ink fill (#4635b8), white text, 10px 16px padding, 15px/500 Geist Sans. Hover deepens the fill to Deep Violet (#36299b); active presses down 1px (`translate-y`); disabled drops to 50% opacity with a not-allowed cursor. Focus-visible is the global violet outline (2px, offset 2px).
- **Secondary:** Ruled Panel fill (#fffdf6) with a Hairline Rule border, ink text, 9px 16px. Hover strengthens the border to Soft Ink (#454a63); active presses down 1px.
- **Secondary on night:** transparent fill, Ivory Ink text, ivory border at 38% opacity. Hover brings the border to full Ivory Ink over a 6% ivory wash.
- **Ghost** (workspace rail): no border, 6px radius; on the night rail its hover is an 8% ivory wash. **Danger** (workspace): red-wash family with a red border, never a filled red block.

### Chips & Stamps
- **Document status tag:** the pill (99px radius) — white or green-wash fill, 12.5px/500 text, muted or Verified Green.
- **Inline citation chip** (`ui-cite`): an 18px violet-wash square stamp (4px radius, Geist Mono 11px/600, Deep Violet text) sitting inline with the answer text — the citation as a stamp, not a superscript.
- **Entry-number marker** (workspace): a 20–24px violet-wash stamp (4px radius, tabular mono 11px) that indexes list rows and citations; hover deepens the wash to Selection Violet (#d9d2f4).

### Cards / Containers
- **Corner Style:** 10px radius panels with 1px hairline borders.
- **Background:** Ruled Panel (#fffdf6) on public paper; Workspace Raised variants in the app.
- **Shadow Strategy:** flat at rest (see Elevation); the float shadow only on the session log and answer fragments.
- **Border:** hairline #ded9c6; featured pricing card swaps to a violet border with a 1px violet ring.
- **Internal Padding:** 20px (public panels, mobile app cards) → 24px (workspace cards, feature tiles 24→32px).

### Inputs / Fields
- **Style:** white fill, hairline border, 6px radius, 15px text, violet caret.
- **Focus:** border shifts to violet with a 2px violet wash ring (`rgba(70, 53, 184, 0.2)`); the global focus-visible outline applies to everything else.
- **Error / Disabled:** error notices use Amber Wash with an ochre icon; disabled submits drop to 40% opacity.
- **The session composer:** borderless input on the paper background inside the log panel, with a 40px square violet submit stamp (arrow icon) that presses down 1px.

### Navigation
- **Public masthead:** sticky 64px night bar — star mark in Starlight Violet + Archivo wordmark, flat Ivory Soft links (15px/500) that brighten to Ivory Ink on hover, locale switch, one violet primary action ("Try the demo"). Below 1024px it folds into a `<details>` disclosure rendering a Night Raised panel.
- **Workspace rail:** the night carries navigation — 256px sticky rail (top bar with drawer below 1024px) with the brand mast, workspace name, and 36px links in Ivory Soft; the current page earns a Starlight Violet border-tint, a 12% violet wash, white text, and a 4px violet marker. Rail-internal ghost buttons restyle to ivory.
- **Workspace tabs:** a raised pill-track (4px inner padding) whose active tab sits on surface with a hairline border and the 1px lift.

### Signature Components
- **The Sky-Line:** every night band closes with a hairline rule carrying survey ticks (1px marks every 96px, 9px tall) — engraved precision at every region boundary. On paper it uses Strong Rule ink; on the night, the faint ivory. The band structure is always night field → sky-line → 48px paper inset → content, so the boundary never sits flush against what follows.
- **The Session Log Panel:** the homepage demo as a working logbook, seated on the paper 48px below the night band (560px column) — a mono masthead (label · date · synthetic company, 10.5px uppercase 0.12em) that wraps by design so the full corpus name is never truncated, suggested questions as pre-printed ruled entry lines with zero-padded mono numbers, and the answer materializing as a timestamped entry (`log-entry`: 560ms rise + clip-path wipe) whose citation tickets stamp in 260ms later (`stamp-in`: scale 1.5 → 0.96 → settle, −6° → 1° rotation). "Not in the documents" logs with the same dignity — an ochre-flagged entry, not an error skin.
- **The Citation Ticket:** every citation row is a ticket of origin — violet stamp number, document icon, title and section, mono version (`v3`) — on a Sunk Row, expanding to reveal the passage in STIX Two Text.
- **The Night Field Marks:** StarField SVG (ivory, 60–70% opacity, `aria-hidden`) — two hairline orbital arcs rotated −24° about (1060, 110), nine round star points of varying opacity, three four-point stars, all held at x ≥ 850 clear of the text column (the Quiet Field Rule); the StarMark brand (orbit ring + four-point star) anchors both nav rails.

## Do's and Don'ts

### Do:
- **Do** set every heading in Archivo 600 with tracking −0.02 to −0.025em — the print voice leads.
- **Do** render answers and cited passages in STIX Two Text (`.doc-voice`) — the document quotes itself.
- **Do** record timestamps, entry numbers, and version references in Geist Mono, uppercase and letter-spaced (0.12em+) for masthead data.
- **Do** close every night band with the sky-line and keep a 48px paper inset beneath it — the boundary rule and its ticks stay visible on every page.
- **Do** commit navy to whole regions and keep everything between on warm-white paper (#faf8f1) — the canonical world is light-only.
- **Do** keep the workspace reading-first: paper surfaces, 14px dense data, 68–72ch measures, violet reserved for stamps and current-state.
- **Do** respect `prefers-reduced-motion` (all animation collapses) and honor `?noanim` for capture runs.
- **Do** pair status color with a dot and text (`.status`), never color alone.

### Don't:
- **Don't** introduce a second accent; if violet lacks contrast on the night field, change its value (#a89df6), not its hue.
- **Don't** scatter navy onto paper as chips, cards, or shapes — night is a region, not a decoration.
- **Don't** add entrance choreography beyond the one cascade (reveal rise, log-entry, stamp-in) — one motion clock, one orchestrated moment.
- **Don't** animate the asked-question bubble — it mounts instantly as chat grammar; the user's own action echoes with zero latency.
- **Don't** give the outgoing demo panel content an exit animation — the click cut is subordinate to the arrival cascade and deliberately left as a cut.
- **Don't** darken the workspace or reintroduce an auto-dark public variant — the decision to retire it is deliberate.
- **Don't** pile on stars, nebulae, or space cliché — star points and orbital arcs are survey geometry at fixed opacities (0.45–0.9), hidden from the accessibility tree.
- **Don't** let field marks enter the text column — every StarField mark sits at x ≥ 850 in the 1200×520 field; on small screens the crop takes the marks and leaves the quiet field.
- **Don't** raise radii above 10px or add drop shadows to flat cards — depth is hairlines and tonal sinks.
- **Don't** show planned capabilities as real product UI — product fragments (`.ui-frag`) must represent implemented behavior, honestly labelled.
- **Don't** let the WebGL night loop continuously or outlive its sequence — dolly once, settle, render on demand; the SVG field is the canonical fallback.
- **Don't** skin shadcn primitives in their default zinc theme — vendored components (the mobile-nav Sheet) rebind to the Observing Log tokens (night-raised panel, hairline night borders, violet focus).
- **Don't** add flowing aurora, nebula glow, or any continuously animated background — the night's texture is the static survey dot grid and the bounded WebGL sequence.
- **Don't** decode/scramble more than the mono session datum — machine-truth materializes once; prose never types itself in.
- **Don't** lift non-interactive cards or spotlight text blocks — spring motion and the spotlight wash are reserved for committed, interactive surfaces.
