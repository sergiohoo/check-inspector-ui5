# CLAUDE.md — conventions for Claude Code in this repo

Project: check-inspector-ui5 — configurable checklists & inspections, a Fiori-style app built with SAPUI5/OpenUI5 (OData v2 + MockServer). The ABAP backend is **specified, not implemented**; never imply otherwise.

## Language
- Repo, commits, README, code comments: English. App default language: English, Spanish available.
- Reports to the PM (Sergio): neutral Spanish with "tú"; never voseo.

## Workflow
- Work only on the branch named in the ticket. Atomic commits, Conventional Commits, in English.
- NEVER push, merge to main, force-push, or rewrite published history without Sergio's explicit approval.
- Never `git add .` / `-A`. Add files by name and check `git status` before each commit.
- Improvements outside the ticket go to `docs/backlog.md`; do not implement them.
- Update `docs/estado_actual.md` in the same commit as the change it describes.
- Do not invent missing files or data; report them as pending.

## Publication safety (hard rules)
- No third-party brands, real plates, real people, real companies or real tax IDs in code, mock data, images or docs.
- Images only from `webapp/localService/mockdata/images/` once approved; every external image is listed in `ATTRIBUTIONS.md` (source, author, license). Strip EXIF.
- Do not use "SAP" as a product name; use "... for SAP Fiori" or "... built with SAPUI5".
- Verify CDN URLs, library versions and test tooling in official docs before pinning them.

## UI
- Adequate contrast. In tables: numbers right-aligned; dates and badges centered; text left-aligned.

## Commands
- `npm install`, `npm start` (ui5 serve, usually :8080/:8081), `npm run lint`, `npm run lint:ui5` (advisory), `npm run build`.

## Report format (Code -> CTO)
```
REPORTE <project>-<n>
Rama: <branch> · Commits: <short hash + message, one per line>
Hecho: <bullets>
Verificación: <commands run + summarized result>
Cómo probarlo: <URL/port/demo user>
Decisiones tomadas: <what and why>
Desvíos respecto del ticket: <or "ninguno">
Riesgos / dudas: <or "ninguno">
Propuestas al backlog: <or "ninguna">
```
