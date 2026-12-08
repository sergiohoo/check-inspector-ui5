# SAP Check Inspector - Documentacion del Proyecto

## Que es SAP Check Inspector

SAP Check Inspector es una aplicacion Fiori/OpenUI5 para gestionar checklists e inspecciones configurables en entornos SAP. Permite crear plantillas de inspeccion, ejecutar checklists en campo, calcular puntajes automaticamente, gestionar aprobaciones y visualizar analiticas en un dashboard.

**Casos de uso**: inspecciones vehiculares, control de calidad, auditorias 5S, seguridad alimentaria (HACCP), recepcion de materiales, onboarding de personal, entre otros.

---

## Arquitectura general

```
+-----------------------------------------------------+
|              SAP Fiori Launchpad (Browser)           |
+-----------------------------------------------------+
|         App SAPUI5 - sap.check.inspector             |
|  Template Designer | Ejecucion | Historial | Dashboard |
+-----------------------------------------------------+
|            OData v2 (JSON sobre HTTP/S)              |
+-----------------------------------------------------+
|    SAP Gateway (SEGW) o Mock Server (desarrollo)     |
|    Proyecto: ZCHECK_INSPECTOR_SRV                    |
+-----------------------------------------------------+
|           Tablas Z en SAP (backend real)              |
|  ZCHK_TEMPLATE | ZCHK_TMPL_SEC | ZCHK_TMPL_QST     |
|  ZCHK_CHECKLIST | ZCHK_RESPONSE | ZCHK_ATTACH       |
|  ZCHK_LOCATION  | ZCHK_USER_CFG                     |
+-----------------------------------------------------+
```

---

## Stack tecnologico

| Componente | Tecnologia |
|---|---|
| Framework UI | OpenUI5 1.120.12 |
| Librerias SAP | sap.m, sap.f, sap.tnt, sap.uxap, sap.ui.table |
| Tema visual | Horizon (Fiori 3.0) |
| Patron | MVC (Model-View-Controller) |
| Comunicacion | OData v2 |
| Idiomas | Espanol (predeterminado), Ingles |
| Build tool | UI5 CLI |

---

## Estructura de carpetas

```
sap-check-inspector/
├── webapp/
│   ├── Component.js              # Componente raiz UIComponent
│   ├── manifest.json             # Descriptor de la app (rutas, modelos, datasources)
│   ├── index.html                # Punto de entrada HTML
│   │
│   ├── controller/               # Controladores (logica de cada vista)
│   │   ├── App.controller.js         # Shell principal, navegacion lateral
│   │   ├── Home.controller.js        # Dashboard inicial con KPIs
│   │   ├── TemplateList.controller.js    # Listado de plantillas
│   │   ├── TemplateDesigner.controller.js # Editor de plantillas (CRUD secciones/preguntas)
│   │   ├── ChecklistExecution.controller.js # Ejecucion de inspeccion en campo
│   │   ├── ChecklistReview.controller.js    # Revision/aprobacion de inspeccion
│   │   ├── ChecklistHistory.controller.js   # Historial de inspecciones
│   │   └── Dashboard.controller.js          # Analiticas y graficos
│   │
│   ├── view/                     # Vistas XML (layouts de UI)
│   │   ├── App.view.xml              # Shell con ToolPage y navegacion lateral
│   │   ├── Home.view.xml             # Tiles de KPI, inspecciones recientes
│   │   ├── TemplateList.view.xml     # Tabla de plantillas con filtros
│   │   ├── TemplateDesigner.view.xml # Formulario de diseno de plantilla
│   │   ├── ChecklistExecution.view.xml # Formulario dinamico de inspeccion
│   │   ├── ChecklistReview.view.xml    # Vista de revision con respuestas agrupadas
│   │   ├── ChecklistHistory.view.xml   # Lista filtrable de inspecciones pasadas
│   │   └── Dashboard.view.xml         # Graficos y metricas
│   │
│   ├── model/
│   │   ├── models.js             # Fabricas de modelos (device, app)
│   │   └── formatter.js          # 70+ funciones de formato (estados, iconos, fechas)
│   │
│   ├── fragment/                 # Fragmentos XML reutilizables (dialogos, filtros)
│   ├── i18n/                     # Textos internacionalizados
│   │   ├── i18n.properties           # Ingles
│   │   └── i18n_es.properties        # Espanol
│   │
│   ├── css/                      # Estilos CSS personalizados
│   │
│   └── localService/             # Mock OData para desarrollo
│       ├── mockserver.js             # Configuracion del mock server
│       ├── metadata.xml              # Esquema EDMX del servicio OData
│       └── mockdata/                 # Datos de prueba JSON
│           ├── Templates.json
│           ├── TemplateSections.json
│           ├── TemplateQuestions.json
│           ├── Checklists.json
│           ├── ChecklistResponses.json
│           ├── Locations.json
│           ├── Users.json
│           └── Attachments.json
│
├── package.json                  # Dependencias npm y scripts
├── ui5.yaml                      # Configuracion de build UI5
└── ABAP_BACKEND_SPEC.md          # Especificacion del backend ABAP
```

---

## Pantallas y flujo de navegacion

### Rutas

| Ruta | Patron URL | Vista | Descripcion |
|---|---|---|---|
| home | `` (raiz) | Home | Dashboard con KPIs y accesos rapidos |
| templateList | `templates` | TemplateList | Listado de plantillas por estado |
| templateDesigner | `templates/{templateId}/edit` | TemplateDesigner | Editor de plantilla |
| templateCreate | `templates/create` | TemplateDesigner | Crear nueva plantilla |
| checklistExecution | `checklists/{checklistId}/execute` | ChecklistExecution | Ejecutar inspeccion |
| checklistReview | `checklists/{checklistId}` | ChecklistReview | Revisar inspeccion completada |
| checklistHistory | `history` | ChecklistHistory | Historial de inspecciones |
| dashboard | `dashboard` | Dashboard | Analiticas y reportes |

### Descripcion de cada pantalla

**Home** - Pantalla inicial con tiles de KPI: inspecciones pendientes, pendientes de aprobacion, puntaje promedio y ultima inspeccion. Muestra listado de inspecciones recientes.

**Template List** - Lista todas las plantillas agrupables por estado (Borrador, Activa, Archivada). Permite buscar, filtrar por categoria y crear nuevas plantillas.

**Template Designer** - Editor completo de plantillas con secciones y preguntas. Permite configurar titulo, categoria, scoring, umbral de aprobacion, y gestionar secciones con sus preguntas (agregar, editar, eliminar, reordenar).

**Checklist Execution** - Formulario dinamico que renderiza las preguntas segun su tipo. Navegacion por secciones, barra de progreso, captura de fotos y firmas. Soporta guardado parcial como borrador.

**Checklist Review** - Muestra la inspeccion completada con todas las respuestas agrupadas por seccion. Permite al supervisor aprobar o rechazar con comentarios.

**Checklist History** - Lista filtrable de todas las inspecciones con filtros por estado, fecha, inspector y plantilla. Permite buscar y navegar al detalle.

**Dashboard** - Analiticas con graficos: puntaje por plantilla, distribucion por ubicacion, no conformidades principales, tendencias temporales.

---

## Modelo de datos OData

### Entidades principales

#### Template (Plantilla)
Define la estructura de un checklist reutilizable.

| Propiedad | Tipo | Descripcion |
|---|---|---|
| TemplateId | String(20) | ID unico (clave) |
| Title | String(100) | Titulo |
| Description | String(255) | Descripcion |
| Category | String(20) | SAFETY, QUALITY, VEHICLE, RECEPTION, AUDIT, OTHER |
| Version | Int32 | Numero de version |
| Status | String(10) | DRAFT, ACTIVE, ARCHIVED |
| ScoringEnabled | Boolean | Si tiene sistema de puntaje |
| MaxScore | Int32 | Puntaje maximo |
| PassThreshold | Decimal(5,2) | % minimo para aprobar |
| RequiresApproval | Boolean | Requiere aprobacion de supervisor |
| CreatedBy | String(12) | Usuario creador |
| CreatedAt | DateTime | Fecha de creacion |

#### TemplateSection (Seccion)
Agrupa preguntas dentro de una plantilla.

| Propiedad | Tipo | Descripcion |
|---|---|---|
| TemplateId | String(20) | FK a Template |
| SectionId | String(20) | ID de seccion |
| Title | String(100) | Titulo de la seccion |
| SortOrder | Int32 | Orden de aparicion |
| IsRequired | Boolean | Seccion obligatoria |

#### TemplateQuestion (Pregunta)
Define una pregunta individual con su tipo y configuracion de scoring.

| Propiedad | Tipo | Descripcion |
|---|---|---|
| TemplateId | String(20) | FK a Template |
| SectionId | String(20) | FK a Section |
| QuestionId | String(20) | ID de pregunta |
| QuestionText | String(255) | Texto de la pregunta |
| QuestionType | String(20) | Tipo (ver lista abajo) |
| IsRequired | Boolean | Respuesta obligatoria |
| Options | String | Opciones separadas por "\|" |
| ScoreWeight | Int32 | Peso para scoring |
| CorrectAnswer | String(100) | Respuesta esperada |
| PhotoRequired | Boolean | Requiere foto |

**Tipos de pregunta soportados (16)**:
`YES_NO`, `OK_NOK_NA`, `TEXT`, `TEXTAREA`, `NUMBER`, `SELECT`, `MULTI_SELECT`, `RADIO`, `DATE`, `DATETIME`, `RATING`, `PHOTO`, `SIGNATURE`, `GPS`, `BARCODE`, `HEADER`

#### Checklist (Inspeccion ejecutada)
Registro de una inspeccion realizada.

| Propiedad | Tipo | Descripcion |
|---|---|---|
| ChecklistId | String(20) | ID unico (ej: CHK-2026-000001) |
| TemplateId | String(20) | Plantilla usada |
| Status | String(15) | DRAFT, IN_PROGRESS, COMPLETED, APPROVED, REJECTED |
| Inspector | String(12) | Usuario inspector |
| LocationId | String(10) | Ubicacion |
| Score | Decimal(5,2) | Puntaje obtenido (%) |
| Result | String(10) | PASS, FAIL, PENDING |
| ApprovedBy | String(12) | Supervisor que aprobo/rechazo |

#### ChecklistResponse (Respuesta)
Respuesta individual a una pregunta.

| Propiedad | Tipo | Descripcion |
|---|---|---|
| ResponseId | String(30) | ID unico |
| ChecklistId | String(20) | FK a Checklist |
| QuestionId | String(20) | FK a Question |
| Value | String | Valor de la respuesta |
| NumericValue | Decimal(15,3) | Valor numerico |
| IsCompliant | Boolean | Cumple con lo esperado |
| Score | Int32 | Puntaje obtenido |

#### Attachment (Adjunto)
Metadatos de fotos, firmas y documentos.

#### Location (Ubicacion)
Ubicaciones fisicas donde se realizan inspecciones.

#### UserConfig (Configuracion de usuario)
Rol y preferencias del usuario (ADMIN, INSPECTOR, SUPERVISOR).

### Navegaciones (Navigation Properties)

- Template -> Sections (1:N)
- Template -> Questions (1:N)
- TemplateSection -> Questions (1:N)
- Checklist -> Responses (1:N)
- Checklist -> Attachments (1:N)
- Checklist -> Template (N:1)

---

## Flujo de trabajo de una inspeccion

```
1. Seleccionar plantilla activa + ubicacion
         |
2. StartChecklist (Function Import)
   -> Crea registro con Status = IN_PROGRESS
         |
3. Inspector responde preguntas seccion por seccion
   -> Cada respuesta se guarda en ChecklistResponse
   -> Fotos/firmas se guardan como Attachments
         |
4. CompleteChecklist (Function Import)
   -> Valida preguntas obligatorias
   -> Calcula score si ScoringEnabled
   -> Status = COMPLETED, Result = PASS/FAIL
         |
5. Si RequiresApproval:
   |-- ApproveChecklist -> Status = APPROVED
   |-- RejectChecklist  -> Status = REJECTED
                              -> Puede reabrir (IN_PROGRESS)
```

### Transiciones de estado validas

**Plantilla**:
- DRAFT -> ACTIVE (si tiene secciones con preguntas)
- ACTIVE -> ARCHIVED
- ACTIVE -> DRAFT (solo si no tiene checklists asociados)
- ARCHIVED -> ACTIVE

**Checklist**:
- (nuevo) -> IN_PROGRESS (via StartChecklist)
- IN_PROGRESS -> COMPLETED (via CompleteChecklist)
- COMPLETED -> APPROVED (via ApproveChecklist)
- COMPLETED -> REJECTED (via RejectChecklist)
- REJECTED -> IN_PROGRESS (reabrir para correccion)

---

## Logica de scoring

Cuando una plantilla tiene `ScoringEnabled = true`:

1. Se leen todas las preguntas con `ScoreWeight > 0`
2. Se compara cada respuesta con `CorrectAnswer`
3. Para `YES_NO`, `OK_NOK_NA`, `SELECT`, `RADIO`: comparacion directa de valor
4. Para `RATING`: valor >= 4 se considera correcto
5. Para `NUMBER`: se valida contra rango definido en `ValidationRule`
6. Score = (peso obtenido / peso total) * 100
7. Result = PASS si Score >= PassThreshold, FAIL si no

---

## Backend (por implementar)

El frontend actualmente funciona con **OData Mock Server**. El backend real se implementa en SAP con:

- **Proyecto SEGW**: `ZCHECK_INSPECTOR_SRV`
- **Clase DPC**: `ZCL_ZCHECK_INSPECTOR_SRV_DPC_EXT`
- **Clase MPC**: `ZCL_ZCHECK_INSPECTOR_SRV_MPC_EXT`
- **Logica de negocio**: `ZCL_CHECK_INSPECTOR_LOGIC`
- **8 tablas Z** en el diccionario ABAP

### Function Imports del servicio OData

| Funcion | Metodo | Descripcion |
|---|---|---|
| StartChecklist | POST | Inicia una nueva inspeccion |
| CompleteChecklist | POST | Completa inspeccion y calcula score |
| ApproveChecklist | POST | Supervisor aprueba inspeccion |
| RejectChecklist | POST | Supervisor rechaza con motivo |
| DuplicateTemplate | POST | Copia una plantilla existente |

### Roles y autorizaciones

| Rol | Permisos |
|---|---|
| ADMIN | CRUD plantillas, ver todo, dashboard completo |
| INSPECTOR | Ejecutar inspecciones, ver las propias, ver plantillas activas |
| SUPERVISOR | Ver inspecciones del equipo, aprobar/rechazar, dashboard |

### Opciones de despliegue

**Opcion A - On-Premise (recomendada para MVP)**:
- Backend OData en SAP Gateway (SEGW) con tablas Z
- Frontend en repositorio BSP
- Sin dependencia de BTP

**Opcion B - SAP BTP (Cloud)**:
- Backend con CAP (Node.js o Java)
- Base de datos SAP HANA Cloud
- Frontend en HTML5 Application Repository

### Integraciones opcionales (post-MVP)

- **SAP PM**: Crear avisos de mantenimiento en inspecciones fallidas
- **SAP MM**: Vincular con entradas de mercancia
- **SAP QM**: Crear lotes de inspeccion
- **SAP HR**: Datos de empleados para onboarding
- **Notificaciones**: Email (CL_BCS) y notificaciones Fiori

---

## Como ejecutar en desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar servidor local con Mock Server
npm start

# Build para produccion
npm run build
```

El Mock Server intercepta las llamadas OData y responde con los datos JSON de `localService/mockdata/`. Para conectar al backend real, cambiar el `uri` del datasource en `manifest.json`:

```json
"dataSources": {
  "mainService": {
    "uri": "/sap/opu/odata/sap/ZCHECK_INSPECTOR_SRV/",
    "type": "OData",
    "settings": {
      "odataVersion": "2.0"
    }
  }
}
```

---

## Formatter.js - Funciones principales

El archivo `model/formatter.js` contiene 70+ funciones para formatear datos en la UI:

- **Estados**: `checklistStatusState()`, `checklistStatusText()`, `checklistStatusIcon()`
- **Resultados**: `resultState()`, `resultText()`, `resultIcon()`
- **Categorias**: `categoryText()`, `categoryIcon()`
- **Plantillas**: `templateStatusState()`, `templateStatusText()`
- **Preguntas**: `questionTypeText()`, `questionTypeIcon()`
- **Scoring**: `scoreState()`, `scoreText()`
- **Fechas**: `dateFromNow()`, `dateTime()`, `dateOnly()`
- **OK/NOK/NA**: `okNokNaState()`, `okNokNaIcon()`
