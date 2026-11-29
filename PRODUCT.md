# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Confirmed (PRD §3):**
- **Buyer:** SME founder or operations manager at Hong Kong SMEs / professional services teams; responsible for recurring internal questions and process consistency. Needs a clear demonstration, predictable spending, credible data handling, and enough control to introduce the product to a small team.
- **Daily user:** an employee looking for an answer while performing a task. Needs a readable response, a source passage, and an easy way to report a problem. Model/token/retrieval configuration must stay out of their workflow.
- **Workspace administrator:** maintains the shared knowledge collection and team membership; needs clear document states, version replacement, usage visibility.
- **Technical / procurement reviewer:** needs accurate subprocessor, retention, access-control, and support details.

*(Recorded from the project's own PRD; the user interview probe went unanswered this session.)*

## Product Purpose

Stargazer helps businesses evaluate, purchase, and use practical AI software. The first paid product is the **Knowledge Workspace**: a shared collection of approved business documents that employees question in English or Traditional Chinese, with answers linked to supporting passages. The release must deliver one complete journey: understand → try sample questions → register → upload → get a useful answer → inspect sources → purchase. Success is organizations returning because answers are useful and inspectable (PRD §4 activation/retention targets are decision thresholds, not claims).

## Positioning

Answers carry citations to the exact source passage, assembled from server-controlled metadata and validated against authorized records — the model cannot invent a valid source identifier. The generation engine is deterministic and extractive (it quotes retrieved passages, so it cannot hallucinate); missing evidence produces an honest insufficient-evidence response rather than plausible text. *(Mechanism confirmed in PRD §1–2 and README architecture notes.)*

## Operating Context

- Bilingual product: English and Traditional Chinese at launch, locale-prefixed routes (`/en`, `/zh-hant`), hreflang alternates; the language switcher preserves the equivalent page or task.
- Hong Kong market: HKD pricing (Trial free 14d / Starter 499 / Team 1499 / Business quoted).
- Documents: text-based PDF, DOCX, TXT, MD; ≤10 MB / 200 pages / 500k chars; versioned replacement; tombstoned deletion.
- Roles: owner / administrator / member; conversations are private to their creator even though the library is shared.
- Runs anywhere with zero provisioning: embedded SQLite behind `src/lib/data-access.ts`, simulated Stripe-shaped billing (clearly labelled), dev-outbox email at `/dev/outbox` — no external services or API keys required.
- Demo: synthetic company "Northlight Trading Co.", 5 questions/session, labelled dataset, no registration.

## Capabilities and Constraints

**Functionality (implemented, README):** public bilingual site (home, product, 2 solutions, pricing, demo, resources +6 articles/locale, about, contact, security, privacy, terms); anonymous demo; verified-email signup + recovery; onboarding; document ingestion with versions; Q&A with citations, insufficient-evidence and conflict handling, cancel/regenerate/feedback, private conversations with rename/export/delete; roles + expiring invitations; plans + atomic answer-unit ledger + proration + grace + webhook reconciliation; staff console (leads, orgs, content, feature flags); deterministic retrieval (BM25, EN + 中文-bigram) and extractive synthesis; background job queue; audit trail; sitemap/robots excluding `/app`, `/api`, `/invite`, `/dev`.

**Marketing constraints (PRD §1, §8 — binding):** no unverified percentages; no promises of perfect accuracy; no claim that a subscription replaces professional judgment; customer logos, testimonials, certifications, outcome claims only after ownership/permission are verified — none exist yet, so none may appear. Product previews must represent implemented behavior; synthetic examples must be labelled. Planned (P1/P2) capabilities must never be shown as available.

## Brand Commitments

From the project's PRD §7 ("Brand and interface direction") — the product's own brief, treated as binding direction:
- Minimal technology identity with **restrained astronomical references**; subtle orbital lines or small star details may support the brand.
- Public site: **deep navy hero, warm white content sections, one blue-violet accent** (PRD wording: "can use" — proposed direction).
- **The product demonstration is the strongest visual element** — interface at work over ornament.
- Workspace prioritizes **reading**: neutral surfaces, clear document list, strong text contrast, stable navigation rail; the public dark hero does not require a dark application.
- Consistent spacing scale, ~16–18px body text, comfortable line height, **readable Chinese typography**, bounded desktop content width.
- Status never depends on color alone; motion clarifies state changes only (no autoplay video, no mandatory 3D, no continuous animated backgrounds); reduced-motion respected.
- Name: **Stargazer**. Existing asset: `src/components/star-mark.tsx` (orbit ring + four-point star).
- *Incumbent divergence, recorded as evidence not authority:* current code uses a green accent on the public site and a brass/paper workspace with an Erode serif display — two worlds merged from separate redesigns; the PRD direction was never realized as one system.

## Evidence on Hand

- `PRD.docx` — full v1.0 product requirements ("Prepared for Ivan Tang", 24 October 2026).
- `README.md` — the complete implemented journey and architecture substitutions.
- `src/lib/demo-corpus.ts` — reviewed synthetic corpus ("Northlight Trading Co.") usable as real demonstration content, labelled synthetic.
- `assets/` — public-domain astronomical engravings (celestial chart, Venus orbit chart, astrolabe, star poster), a Victoria Harbour photograph, and `credits.json` with sources.
- **Absences that must not be fabricated:** no customer logos, testimonials, case studies, benchmarks, or revenue figures exist; no real subprocessor list or deployment region is selected; prices are proposals, not quotes.

## Product Principles

1. **Evidence over eloquence** — every factual claim carries a checkable source; the interface demonstrates the citation contract rather than describing it.
2. **Honesty is the feature** — insufficient evidence stated plainly; synthetic data and simulated payments labelled; gaps explained, never papered over.
3. **Reading first** — answers and documents are the interface; navigation and ornament recede, contrast is strong, Chinese text sets as well as English.
4. **Bilingual parity** — every surface, state, and error works in English and Traditional Chinese with equal care.
5. **Runs anywhere, claims nothing it lacks** — zero-provisioning truth in the architecture, zero unverified claims in the marketing.

## Accessibility & Inclusion

PRD §7/§18: complete keyboard behavior, visible focus, disabled and error states on every component; status never conveyed by color alone; `prefers-reduced-motion` respected; readable Chinese typography (Microsoft JhengHei / PingFang TC / Noto equivalents in the stacks); bounded content width; mobile primary actions visible without covering content.
