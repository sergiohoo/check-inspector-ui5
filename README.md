# Check Inspector

**Configurable checklists & inspections — a Fiori-style app built with SAPUI5/OpenUI5.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Deploy to GitHub Pages](https://github.com/sergiohoo/check-inspector-ui5/actions/workflows/pages.yml/badge.svg)](https://github.com/sergiohoo/check-inspector-ui5/actions/workflows/pages.yml)

### ▶ [Try the live demo](https://sergiohoo.github.io/check-inspector-ui5/)

Runs entirely in your browser (OpenUI5 1.120.51, Horizon theme). All data is simulated.

![Check Inspector demo](docs/images/demo.gif)

## Screenshots

| | |
|---|---|
| ![Home overview with four KPI tiles and the latest inspections](docs/images/01-home.png)<br>**Home** — overview tiles and latest inspections | ![Template designer showing the general configuration and the first form section](docs/images/02-template-designer.png)<br>**Template designer** — sections, questions and settings |
| ![Inspection execution showing the Exterior Condition section with Take Photo buttons](docs/images/03-execution.png)<br>**Execution** — step-by-step form with photo capture | ![Inspection review with the vehicle photos attached to the answers](docs/images/04-review.png)<br>**Review** — answers with their attached photos |
| ![Dashboard with KPI tiles and pass, fail and pending counts](docs/images/05-dashboard.png)<br>**Dashboard** — pass rate, pending and scores | |

## What this demonstrates

- MVC structure with a router and eight views.
- OData v2 consumption through a model backed by the OpenUI5 MockServer.
- Reusable XML fragments (question renderer, photo capture, signature pad, filter bar).
- English and Spanish i18n resource bundles, plus formatters.
- Build and deployment with GitHub Actions to GitHub Pages.

## Features and use cases

- **Template designer:** build checklists from sections and questions, with a live preview. Question types include text, number, date, yes/no, OK/NOK/N/A, single and multiple choice, rating, photo and signature.
- **Execution:** fill in a checklist step by step, attach photos and capture a handwritten signature.
- **Review and approval:** look at completed checklists with their answers and images, and approve them.
- **History:** list and filter past checklists by template, location, result and date range.
- **Dashboard:** pass rate and status overview.
- **English and Spanish** UI.

The sample data ships with eight templates, which double as use cases:

| Use case | Template |
|---|---|
| Vehicle inspection | Vehicle Intake Checklist — Workshop; Vehicle Handover Checklist — Post-Service; Pre-Route Vehicle Inspection |
| Materials receiving | Materials Receiving Control |
| 5S | 5S Workstation Audit |
| HACCP | HACCP Control — Temperature and Sanitation |
| Extinguishers and emergency equipment | Monthly Inspection of Extinguishers and Emergency Equipment |
| Onboarding | Onboarding Checklist — New Employee |

## Stack and patterns

- OpenUI5 1.120, loaded from the OpenUI5 CDN
- MVC with views, controllers and a router (`sap.m`, `sap.f`, `sap.tnt`, `sap.uxap`, `sap.ui.table`)
- OData v2 model backed by the OpenUI5 MockServer
- XML fragments for reusable pieces (question renderer, photo capture, signature pad, filter bar)
- i18n resource bundles (en/es) and formatters
- UI5 CLI 3 for serving and building; ESLint 9 and `@ui5/linter` for linting

## Architecture

```mermaid
flowchart LR
    B[Browser] --> A["UI5 app<br/>MVC, router, fragments, i18n"]
    A --> M["OData v2 model"]
    M --> S["MockServer<br/>in-memory, JSON mock data"]
```

## Backend (status: pending)

Backend: not implemented yet. The app runs against an in-memory OData v2 mock (OpenUI5 MockServer) with sample data. An ABAP OData v2 backend is planned; the implementation environment (classic SEGW/Gateway or RAP) has not been decided yet.

The app is not connected to any real system. To connect a real OData v2 service, changing the `dataSource` URI in `webapp/manifest.json` should be enough (the MockServer start-up in `webapp/index.html` would also need to be removed).

## Run locally

Requires Node 20.11+ or 22, and internet access for the OpenUI5 CDN.

```bash
npm install
npm start
```

| Script | What it does |
|---|---|
| `npm run lint` | ESLint on `webapp/` |
| `npm run lint:ui5` | UI5 linter (informational; reports warnings) |
| `npm run check:images` | Checks that every image referenced by the mock data exists, and vice versa |
| `npm run build` | Production build into `dist/` |

## Language

The UI starts in English. Switch to Spanish from the avatar menu, or open the app with `?sap-ui-language=es`.

## Known limitations

- Data is simulated in memory: nothing is persisted, and a page reload resets it.
- There is no real backend or authentication.
- `npm run lint:ui5` reports warnings that have not been addressed yet.
- Automated tests are pending.

## AI note

Developed with AI coding assistance; design, review and decisions by the author.

## Credits

Photos and other third-party material are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## About the author

Built by Sergio, an SAP developer focused on Fiori/SAPUI5.
GitHub: [@sergiohoo](https://github.com/sergiohoo).

## Trademarks

SAP, SAP Fiori and SAPUI5 are trademarks or registered trademarks of SAP SE. This project is not affiliated with, endorsed by, or sponsored by SAP.
