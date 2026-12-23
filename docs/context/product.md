# Product Context - Lamplit Labs Website

## Organization & Purpose

**Lamplit Labs** is a technology organization building practical tools that solve real problems. The website (formerly "Bites In Byte") serves as:
- Corporate homepage and brand
- Central hub linking to all products
- Showcase of current and upcoming product offerings
- Landing page for all Lamplit Labs properties

Lamplit Labs now presents two connected pillars: practical products and Forge (Forge by Lamplit Labs, formerly Lamplit Light, renamed 2026-12-23 by TASK-338): custom small AI models you can self-host, compact and specialised so they run where customers need them. The catalogue slug stays `light` (`/products/light`) so published links keep working; model IDs such as `light-<purpose>-<version>` are unchanged.

## Current Products

| Product | Purpose | Technology | Status |
|---------|---------|-----------|--------|
| **Forge** | Forge by Lamplit Labs: custom small AI models you can self-host (browser, laptop, on-prem, private cloud, app, edge) | Python distillation toolkit + React/Vite site; models exported to ONNX for transformers.js | In development (ai.lamplitlabs.com resolves and serves the AI site as of 2026-09-17; catalog status flip to Live awaits owner confirmation) |
| **Kenntnistrainer** | KI-gestützte medical exam prep (Germany) | Next.js | Live |
| **Fachsprachprüfung** | FSP simulation & training (Germany) | Next.js | Live |
| **Leben in Deutschland** | German citizenship test prep (310 questions) | Next.js | Live |
| **Eszett** | German tutor A1–C2 that runs on the phone, offline | Android app (Android first) with an on-device Forge model; app framework not recorded | In development (website live at [eszett.lamplitlabs.com](https://eszett.lamplitlabs.com); Android app in Google Play internal testing, public listing follows Google's review; see [the feature spec](../features/eszett-product-entry.md)) |
| **Developer Tools** | JSON formatter, Base64, UUID, etc. | Next.js | Live |
| **Hive** | Open-source harness for coding agents that runs on the user's own machine: does tasks, runs automations and improves the projects it works on | Rust (one binary), SQLite store, local web console | Live (website [hivefleet.dev](https://hivefleet.dev), which is the domain and not the product's name; source at [github.com/lamplitlabs/hive](https://github.com/lamplitlabs/hive), MIT; see [the feature spec](../features/hive-product-entry.md)) |
| **EDMX Tools** | Tools for EDMX/OData metadata files | Next.js | Live |
| **Azure Draw.io Assets** | Searchable Azure service icons for Draw.io architecture diagrams | Not recorded | Live |
| **Azure Compliance Matrix** | Interactive compliance coverage matrix for Azure services | Not recorded | Live |

Product descriptions and availability follow the website catalog in [`lib/site-data.ts`](../../lib/site-data.ts). Each product lives in its own repository and deploys independently; technologies not documented here are marked "Not recorded". Amistio (then a visual AI agent builder) was retired from the catalog on 2026-10-31 (see [the ADR](../decisions/2026-10-31-retire-amistio-from-website.md)) and came back on 2026-12-14 as what it has been since 2026-11-27: animated greeting cards and invitations at amistio.com ([feature spec](../features/amistio-product-entry.md)).

Product categories are now catalog data too. Each `Product` carries a `category` value used by the homepage product filter: `AI`, `Education`, `Developer Tools`, `Azure`, or `Celebrations` (Amistio).

Public channels are catalog data as well (`socialLinks` in `lib/site-data.ts`): Facebook, Instagram, the blog, X, LinkedIn, and the Lamplit Labs Hugging Face organisation at [huggingface.co/lamplitlabs](https://huggingface.co/lamplitlabs) (the public home for Forge model releases; two models are published there as of 2026-10: `licht-german-tutor` and `licht-german-tutor-medium`).

## Users & Goals

**Primary Users:**
- Team members and developers maintaining products
- Prospective customers visiting the website
- Existing customers discovering other products

**Key Goals:**
- Maintain a professional, cohesive brand presence
- Drive traffic to individual product repositories
- Showcase organization capabilities and values
- Support company growth and visibility

## Product Outcomes (Verified)

1. **Brand presence** — Professional website representing Lamplit Labs
2. **Product discovery** — Links and marketing for all current products
3. **Deployment reliability** — Automatic deployment to Vercel, high uptime

## Known Constraints

- **Static export:** No server-side rendering (set in `next.config.js`)
- **Performance:** Must load quickly for all users (Vercel global CDN)
- **Maintenance:** Small team managing multiple products
- **Localization:** Some products target German-speaking users

## Future Directions (Open Questions)

Tracked centrally in [`open-questions.md`](open-questions.md) (i18n: #6, analytics/conversion goals: #5, product release cadence: #1, roadmap/changelog on product pages: #7).

## Changes Made by PULSE Bootstrap

This bootstrap added documentation in `docs/context/` to capture product understanding. No product code was modified.
