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
- BC-26 · Revisar los 12 checklists con fotos/firmas en el navegador (consola sin 404); en CI-02 solo se verificó por HTTP que las 40 URLs de imagen responden 200 · CI-02 · Media · S
- BC-27 · Adjunto ATT-000030 (acta_recepcion_vehiculo_DEMO01.pdf, MimeType application/pdf) apunta a un PDF que no existe; no es imagen y no se tocó · CI-02 · Baja · S
- BC-28 · La pregunta "Foto del colaborador" (CHK-2026-000014) usa una foto de bodega porque no hay imágenes de personas; considerar un avatar genérico · CI-02 · Baja · S
- BC-29 · RESUELTO en CI-02b: nombres de usuarios y ubicaciones ficticios y en inglés · CI-02 · — · —
- BC-30 · `scripts/process-images.ps1` depende de System.Drawing (Windows PowerShell); si se rehace en otro SO, portar a Node con sharp como devDependency · CI-02 · Baja · S
- BC-31 · Con ?sap-ui-language=es la interfaz está en español pero los datos del mockdata siguen en inglés (solo hay una versión de los datos) · CI-02b · Baja · M
- BC-32 · No se probó con clics el selector de idioma del menú de usuario (solo carga de las 9 rutas en inglés y español, sin errores de consola) ni los flujos de ejecución completa; faltan pruebas OPA/QUnit · CI-02b · Media · M
- BC-33 · Los UserId (CMUNOZ, JPEREZ, …) y los comentarios de código en español no se tocaron (son IDs / fuera del alcance de CI-02b); los comentarios de código siguen en español en gran parte de los controladores · CI-02b · Baja · S
- BC-34 · Opciones de marca de vehículo reemplazadas por marcas inventadas (Acme, Apex, Borealis…) para no mostrar marcas reales; los IDs TPL/CHK no cambian · CI-02b · — · —
- BC-37 · La plantilla de extintores cita normas chilenas (D.S. 594, NCh 2120); neutralizar o dejar como ejemplo genérico · CI-03 · Baja · S
- BC-38 · El CDN solo conserva el último parche de cada línea (1.120.12 ya no existe): el workflow y index.html dependen de 1.120.51; considerar autoalojar las librerías en dist/ (ui5 build --all) si se necesita reproducibilidad · CI-03 · Media · M
- BC-39 · Con `ui5 serve` (npm start) el navegador pide Component-preload.js que no existe en webapp/ (404 inofensivo, UI5 carga los archivos sueltos); en el sitio compilado no ocurre · CI-03 · Baja · S
- BC-40 · Mensaje "Permissions policy violation: unload is not allowed" en consola (viene de OpenUI5 ResizeHandler, no del proyecto); es informativo en Edge/Chrome recientes · CI-03 · Baja · —
- BC-41 · docs/estado_actual.md y docs/plan_de_trabajo.md contienen rutas locales (<user home>...) y _private/ las excluye solo en disco; revisar antes de hacer público el repo · CI-03 · Media · S
- BC-47 · El tema sap_horizon de 1.120 no expone las variables CSS `--sap*` en la página, así que las reglas de style.css que usan `var(--sap…)` sin valor de respaldo no tienen efecto; revisar el resto de style.css · CI-05pre2 · Media · S

## Resueltos
- BC-35 · Fechas del mockdata: `mockserver.js` las desplaza al iniciar para que la inspección más reciente quede 1 h en el pasado (CI-05pre)
- BC-36 · "Control Panel" → "Overview" en inglés (CI-05pre)
- BC-42 · Capturas del README hechas (CI-05c). La vista de ejecución no muestra fotos ni firmas, solo los botones "Take Photo"/"Sign"; las imágenes reales se ven en la revisión
- BC-43 · Dashboard: "Pending" y el gráfico Pass/Fail/Pending usan la misma regla (Result = PENDING, 7 de 15) (CI-05pre)
- BC-44 · Contraste: naranja del Dashboard con `--sapCriticalTextColor` (5,17:1 sobre blanco; antes 3,36:1) (CI-05pre)
- BC-45 · Números del Dashboard (PASS verde, FAIL rojo, Pending naranja): clases con tokens `--sap*TextColor` y valor de respaldo de Horizon (CI-05pre2)
- BC-46 · Home "Completed Today" cuenta solo los finalizados hoy (hora del navegador); las fechas se desplazan para que el último termine hace 20 min (CI-05pre2)

## Descartados
- (ninguno por ahora)
