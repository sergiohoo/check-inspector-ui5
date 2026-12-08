# Backlog — Check Inspector · Fiori/SAPUI5

Formato: `ID · título · origen · prioridad · esfuerzo · nota`. Lo que está aquí **no** se implementa sin que Sergio lo decida.

## Candidatos
- BC-01 · Recorrido OPA5 (crear plantilla → ejecutar → aprobar) · CTO · Media · M · Muy valorado por revisores de UI5.
- BC-02 · Modo oscuro (Horizon Dark) con un toggle · CTO · Baja · S
- BC-03 · Pruebas de accesibilidad básicas (foco y etiquetas) · CTO · Baja · S

## Next steps (se mencionan en el README o van a otro proyecto)
- BC-10 · **Backend en RAP (ABAP Cloud) en la BTP ABAP trial**, con service binding OData V2 compatible con el frontend actual, código en el repo vía abapGit y ABAP Unit para el puntaje y las transiciones. Alternativa: ABAP Cloud Developer Trial en Docker/WSL2 (requiere 32 GB de RAM). · CTO · Alta (fase 2) · L · Es el **proyecto 4** (carpeta "4 - Backend ABAP Check Inspector"), pendiente de disco y RAM.
- BC-11 · Migración a TypeScript para UI5 · CTO · — · L
- BC-12 · Variante en Fiori Elements (List Report + Object Page) sobre el mismo servicio · CTO · — · L
- BC-13 · Despliegue en el Fiori Launchpad de BTP (trial) · CTO · — · M

## Hallazgos de CI-01 (sin implementar)
- BC-20 · `npm run lint:ui5` (@ui5/linter 1.23.10): 130 problemas (59 errores, 71 avisos), sin corregir · CI-01 · Media · M · Por regla: 67 no-ambiguous-event-handler (aviso); 49 no-globals (error; sap.ui.getCore(), jQuery, etc.); 8 no-deprecated-api (error; jQuery.sap.*); 3 no-deprecated-api (aviso); 1 csp-unsafe-inline-script (aviso); 1 no-outdated-manifest-version (error); 1 no-legacy-ui5-version-in-manifest (error).
- BC-21 · ChecklistReview.view.xml pide 60 nombres de imagen y solo existían 12 (ahora 0 en el repo): imágenes rotas hasta CI-02 · CI-01 · Alta · M
- BC-22 · Agregar .gitattributes para normalizar finales de línea (avisos LF/CRLF de git) · CI-01 · Baja · S
- BC-23 · `npm audit` reporta vulnerabilidades en dependencias transitivas; revisar · CI-01 · Media · S
- BC-24 · El mockdata aún tiene textos en español y datos de dominio automotriz (CI-02) · CI-01 · Media · M
- BC-25 · package.json tiene `"type": "module"` (necesario para eslint.config.js); verificar que no afecte otras herramientas · CI-01 · Baja · S

## Descartados
- (ninguno por ahora)
