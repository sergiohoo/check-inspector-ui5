# Backlog

> Archivo creado en CI-01 porque el original (backlog.md) no fue entregado. Fusionar con la version de Sergio.

## Pendiente de CI-01
- Copiar a docs/ estado_actual.md, plan_de_trabajo.md, puente.md y poner CLAUDE.md en la raiz (no estaban disponibles).

## Hallazgos de `npm run lint:ui5` (@ui5/linter 1.23.10) - sin corregir
Total: 130 problemas (59 errores, 71 avisos).

| Cantidad | Regla | Severidad |
|---|---|---|
| 67 | no-ambiguous-event-handler | aviso |
| 49 | no-globals (sap.ui.getCore(), jQuery, etc.) | error |
| 8 | no-deprecated-api (jQuery.sap.*) | error |
| 3 | no-deprecated-api | aviso |
| 1 | csp-unsafe-inline-script | aviso |
| 1 | no-outdated-manifest-version | error |
| 1 | no-legacy-ui5-version-in-manifest | error |

## Mejoras vistas y no hechas
- ChecklistReview.view.xml pide 60 nombres de imagen; solo existian 12 (y ahora 0 en repo): imagenes rotas hasta CI-02.
- Normalizar finales de linea (aviso LF/CRLF de git): agregar .gitattributes.
- `npm audit` reporta vulnerabilidades en dependencias transitivas; revisar.
- Mockdata aun contiene textos en espanol y datos de dominio automotriz (CI-02).
- package.json ahora tiene `"type": "module"` (necesario para eslint.config.js); verificar que no afecte otras herramientas.
