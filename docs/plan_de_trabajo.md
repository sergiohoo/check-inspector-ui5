# Plan de trabajo — Check Inspector · Fiori/SAPUI5 (publicación)

**Presupuesto total:** 6–8 h, en dos bloques de 05:00 a 09:00.
**Hito:** demo en vivo en GitHub Pages al cierre del Sprint 1.
**Prefijo de tickets:** CI-NN.

| Sprint | Meta | Horas | Tickets |
|---|---|---:|---|
| S0 | Seguro de publicar | 3 | CI-01, CI-02 |
| S1 | En vivo | 2 | CI-03 |
| S2 | Calidad y vitrina | 3 | CI-04, CI-05 |

## S0 · Seguro de publicar

**CI-01 · Higiene del repo** (Sonnet, sesión nueva, en `<project folder>\sap-check-inspector`)
- Hacer `git init`, con un primer commit en `main` que tenga **solo** el código actual, sin `node_modules`. Después: `git checkout -b chore/repo-hygiene`.
- `.gitignore`, LICENSE MIT, `CLAUDE.md` en la raíz y `docs/` con `estado_actual.md`, `backlog.md`, `plan_de_trabajo.md` y `puente.md`.
- Mover `DOCUMENTACION.md` y `ABAP_BACKEND_SPEC.md` a `docs/es/`.
- ESLint funcionando (o quitar el script). **Verificar** si existe `@ui5/linter` y agregarlo.
- **Importante:** el primer commit en `main` no debe contener las imágenes actuales de `mockdata/images`. Code las saca **antes** de ese commit y deja la carpeta vacía con un `.gitkeep`, para que no queden en el historial cuando el repo se haga público.
- **Aceptación:** `npm start` funciona (las imágenes rotas son aceptables por ahora), `npm run lint` pasa y no hay imágenes con marcas en ningún commit.

**CI-02 · Imágenes, datos y nombre** (Sonnet, la misma sesión, rama `chore/assets-rename`)
- Antes de empezar, Sergio decide el nombre y la fuente de las imágenes.
- Incorporar las imágenes nuevas (las de Sergio, o de Pexels/Unsplash con `ATTRIBUTIONS.md`).
- Ajustar los JSON: vehículo genérico, patente ficticia coherente, sin marcas.
- Renombrar la app según la decisión de Sergio.
- Inglés por defecto, con selector o parámetro para el español; revisar los textos en duro.
- **Aceptación:** **prueba de humo del CTO en Chrome** con `ui5 serve`: recorrer las 8 vistas en inglés, sin errores en la consola y con las imágenes visibles.

## S1 · En vivo

**CI-03 · GitHub Pages** (Sonnet, rama `chore/gh-pages`)
- Bootstrap desde el CDN de OpenUI5 en la versión fijada (**verificar** la URL).
- GitHub Action con build y deploy a Pages.
- Sergio crea el repo público y activa Pages: el CTO le entrega un PDF paso a paso.
- **Aceptación:** la URL pública funciona y el CTO la prueba en Chrome.

## S2 · Calidad y vitrina

**CI-04 · Tests QUnit + CI** (Sonnet, rama `test/qunit`)
- Tests del formatter y de la lógica de puntaje y aprobación.
- Runner headless en CI (**verificar** la herramienta). Badge en el README.
- **Aceptación:** el CI está en verde con los tests corriendo.

**CI-05 · README y docs en inglés** (Sonnet, rama `docs/readme`)
- README según la especificación (§3.5); `docs/architecture.md` y `docs/abap-backend-spec.md` en inglés.
- Capturas y GIF: Code genera las capturas o Sergio graba el GIF siguiendo un guion del CTO.
- **Aceptación:** Sergio aprueba; revisión final opcional de un agente "cliente SAP" (Fable).

## Después de publicar
- El CTO prepara el texto para agregar el proyecto al portafolio de Upwork y de Malt, y las palabras clave de SAP Fiori para el perfil.
