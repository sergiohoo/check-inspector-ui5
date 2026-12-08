# Estado actual — Check Inspector · Fiori/SAPUI5 (publicación)

**Última actualización:** 2026-12-08 (CI-02 ejecutado)
**Sprint actual:** S0 · Seguro de publicar (CI-02 hecho, pendiente de revisión)
**Rama activa:** `chore/assets-data` (sale de `main`; `main` y `chore/repo-hygiene` ya publicados en el repo privado; esta rama sin push)
**Último ticket aprobado:** — (CI-01 y CI-01b entregados, a la espera de aprobación)

## Hecho
- CI-01/CI-01b: .gitignore, imágenes movidas fuera del repo, marcas y patente neutralizadas en el mockdata (valores y nombres de imagen), renombre a check-inspector-ui5, importación de la app, LICENSE MIT, docs/es, ESLint 9 (`npm run lint` en 0) y @ui5/linter (`npm run lint:ui5`, informativo; ver BC-20). Historial local reescrito para que la patente no exista en ningún commit.
- Imágenes originales (12 archivos, fuera del repo): "<project folder>/_originales_privados/".
- La app existe y funciona localmente con MockServer (8 vistas, OpenUI5 1.120.12).
- Revisión de publicabilidad: los datos de prueba son ficticios; **las imágenes no se pueden publicar** (marcas de terceros, una patente y una foto de origen desconocido).

## Próximo paso
- El CTO revisa CI-02 (prueba de humo en http://localhost:8081/index.html) y escribe CI-02b (inglés por defecto y renombre).

## Decisiones vigentes
- No se reescribe la app; solo se pule para publicarla.
- Demo en vivo en GitHub Pages con MockServer.
- Inglés por defecto, con español disponible.
- El README declara que el backend ABAP está especificado, no implementado.

## Decisiones pendientes (Sergio)
- [x] **Nombre del repo:** `check-inspector-ui5` (decidido el 2026-12-08). Repo creado **privado y vacío** en GitHub: https://github.com/sergiohoo/check-inspector-ui5 . Se hace público al cierre de CI-03. Pendiente: corregir la descripción del repo, que quedó con una errata ("Fior-style" en vez de "Fiori-style").
- [x] **Fuente de las imágenes:** Pexels, con atribución en `ATTRIBUTIONS.md` (decidido por el CTO en CI-02).
- [x] **¿Existe implementación ABAP del backend?** No (respondido el 2026-12-08). El README dice "specified, not implemented". La implementación queda como proyecto 4 (BC-10).

## Riesgos abiertos
- Versión del CDN de OpenUI5 1.120 en GitHub Pages: verificar en CI-03.
- Historial de git: las imágenes actuales no deben entrar en ningún commit (verificado en CI-01b).
- La rama `chore/repo-hygiene` está sin publicar; no hacer push sin aprobación de Sergio.

## Cómo levantarlo
- `npm install && npm start` (UI5 CLI; abre `index.html` con MockServer).
