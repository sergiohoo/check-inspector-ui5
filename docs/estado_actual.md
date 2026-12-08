# Estado actual — Check Inspector · Fiori/SAPUI5 (publicación)

**Última actualización:** 2026-12-08 (GIF de la demo en el README)
**Sprint actual:** S0 · Seguro de publicar (CI-03 hecho, pendiente de revisión)
**Rama activa:** `docs/demo-gif` (sale de `main`; sin push)
**Último ticket aprobado:** — (CI-01 y CI-01b entregados, a la espera de aprobación)

## Hecho
- `docs/images/demo.gif` (grabado por Sergio, 380 KB) enlazado en el README en lugar del marcador.
- CI-05c: 5 capturas en `docs/images/` (1440x900, demo en vivo, < 300 KB cada una) y galería en el README, con la sección "What this demonstrates". `scripts/capture-screenshots.mjs` pilota Edge por DevTools (sin dependencias), espera a que la app y las imágenes carguen y hace los clics de la captura de ejecución. Falta el GIF (`<!-- demo.gif goes here -->`).
- CI-05a (parcial): README en inglés con todas las secciones; capturas y GIF pendientes (marcadores HTML). Script `scripts/capture-screenshots.mjs` (Edge headless, sin dependencias) listo pero sin ejecutar para commit; su ruta de ejecución (`CHK-2026-000005`) debe revisarse para que muestre foto y firma.
- CI-05pre2: "Completed Today" cuenta solo checklists finalizados hoy (CompletedAt desde las 00:00 locales; con la demo cargada a partir de las ~02:30 salen 2); colores de los números del Dashboard corregidos (las variables CSS de tema no existen en 1.120, se usan con valor de respaldo; ver BC-47).
- CI-05pre: fechas del mockdata relativas a hoy (desplazamiento al iniciar el MockServer; los JSON en disco no cambian); Dashboard con una sola regla de "Pending" (Result = PENDING, suma 15); contraste del naranja con `--sapCriticalTextColor`; "Control Panel" → "Overview"; textos de Home distinguen "My Inspections In Progress" y "Awaiting Approval".
- CI-03: `index.html` carga OpenUI5 desde `https://sdk.openui5.org/1.120.51/resources/sap-ui-core.js`; el CDN ya no sirve 1.120.12 (solo el último parche de cada línea), así que `ui5.yaml` también pasó a 1.120.51 (misma línea LTS). Favicon inline (`data:,`). `npm run build` genera `dist/` (2,8 MB, 18 imágenes, 8 JSON). Probado en subdirectorio simulando Pages. Workflow `.github/workflows/pages.yml` escrito y validado (no ejecutado; Pages requiere repo público).
- CI-01/CI-01b: .gitignore, imágenes movidas fuera del repo, marcas y patente neutralizadas en el mockdata (valores y nombres de imagen), renombre a check-inspector-ui5, importación de la app, LICENSE MIT, docs/es, ESLint 9 (`npm run lint` en 0) y @ui5/linter (`npm run lint:ui5`, informativo; ver BC-20). Historial local reescrito para que la patente no exista en ningún commit.
- Imágenes originales (12 archivos, fuera del repo): "<project folder>/_originales_privados/".
- La app existe y funciona localmente con MockServer (8 vistas, OpenUI5 1.120.51).
- Revisión de publicabilidad: los datos de prueba son ficticios; **las imágenes no se pueden publicar** (marcas de terceros, una patente y una foto de origen desconocido).

## Próximo paso
- Sergio aprueba el merge de `docs/demo-gif` a `main`.

## Decisiones vigentes
- No se reescribe la app; solo se pule para publicarla.
- Demo en vivo en GitHub Pages con MockServer.
- Inglés por defecto, con español disponible.
- El README presenta el backend ABAP solo como pendiente (sin fecha ni entorno decidido: SEGW/Gateway clásico o RAP) y dice que los datos son simulados con MockServer.

## Decisiones pendientes (Sergio)
- [x] **Nombre del repo:** `check-inspector-ui5` (decidido el 2026-12-08). Repo creado **privado y vacío** en GitHub: https://github.com/sergiohoo/check-inspector-ui5 . Se hace público al cierre de CI-03. Pendiente: corregir la descripción del repo, que quedó con una errata ("Fior-style" en vez de "Fiori-style").
- [x] **Fuente de las imágenes:** Pexels, con atribución en `ATTRIBUTIONS.md` (decidido por el CTO en CI-02).
- [x] **¿Existe implementación ABAP del backend?** No (respondido el 2026-12-08). El README lo presenta como pendiente. La implementación queda como proyecto 4 (BC-10).

## Riesgos abiertos
- Versión del CDN: verificada en CI-03 (1.120.51 sí existe; 1.120.12 no). Si el CDN retira 1.120.51 en el futuro, hay que subir el parche.
- Historial de git: las imágenes actuales no deben entrar en ningún commit (verificado en CI-01b).
- La rama `chore/repo-hygiene` está sin publicar; no hacer push sin aprobación de Sergio.

## Cómo levantarlo
- `npm install && npm start` (UI5 CLI; abre `index.html` con MockServer).
