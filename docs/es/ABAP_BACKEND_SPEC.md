# SAP Check Inspector — Especificación Backend ABAP/OData

## 1. Servicio OData — SEGW

### Proyecto de Servicio Gateway
- **Nombre técnico**: `ZCHECK_INSPECTOR`
- **Nombre del servicio**: `ZCHECK_INSPECTOR_SRV`
- **Versión OData**: 2.0
- **Clase DPC**: `ZCL_ZCHECK_INSPECTOR_DPC_EXT`
- **Clase MPC**: `ZCL_ZCHECK_INSPECTOR_MPC_EXT`

---

## 2. Entity Types y Propiedades

### 2.1 Template (Plantilla de Checklist)

| Propiedad | Tipo ABAP | Tipo OData | Key | Nullable | Descripción |
|-----------|-----------|------------|-----|----------|-------------|
| TemplateId | CHAR20 | Edm.String(20) | ✓ | No | ID único (ej: TPL001) |
| Title | CHAR100 | Edm.String(100) | | No | Nombre de la plantilla |
| Description | STRING | Edm.String(500) | | Sí | Descripción detallada |
| Category | CHAR20 | Edm.String(20) | | No | SAFETY/QUALITY/VEHICLE/RECEPTION/AUDIT/OTHER |
| Version | INT4 | Edm.Int32 | | Sí | Versión de la plantilla |
| Status | CHAR20 | Edm.String(20) | | No | DRAFT/ACTIVE/ARCHIVED |
| ScoringEnabled | BOOLE_D | Edm.Boolean | | Sí | ¿Usa scoring? |
| MaxScore | INT4 | Edm.Int32 | | Sí | Puntaje máximo |
| PassThreshold | DEC5_2 | Edm.Decimal(5,2) | | Sí | % mínimo para aprobar |
| RequiresApproval | BOOLE_D | Edm.Boolean | | Sí | ¿Requiere aprobación? |
| QuestionCount | INT4 | Edm.Int32 | | Sí | Conteo de preguntas (calculado) |
| CreatedBy | SYUNAME | Edm.String(40) | | Sí | Usuario creador |
| CreatedAt | TIMESTAMP | Edm.DateTime | | Sí | Fecha creación |
| ChangedAt | TIMESTAMP | Edm.DateTime | | Sí | Última modificación |

**Navegaciones**: `Sections` → TemplateSections (1:N)

### 2.2 TemplateSection (Sección de Plantilla)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| TemplateId | CHAR20 | Edm.String(20) | ✓ | FK a Template |
| SectionId | CHAR20 | Edm.String(20) | ✓ | ID de sección |
| Title | CHAR100 | Edm.String(100) | | Título de la sección |
| Description | STRING | Edm.String(500) | | Instrucciones |
| SortOrder | INT4 | Edm.Int32 | | Orden |
| IsRequired | BOOLE_D | Edm.Boolean | | ¿Obligatoria? |

**Navegaciones**: `Questions` → TemplateQuestions (1:N)

### 2.3 TemplateQuestion (Pregunta de Plantilla)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| TemplateId | CHAR20 | Edm.String(20) | ✓ | FK a Template |
| SectionId | CHAR20 | Edm.String(20) | ✓ | FK a Section |
| QuestionId | CHAR20 | Edm.String(20) | ✓ | ID de pregunta |
| QuestionText | STRING | Edm.String(500) | | Texto de la pregunta |
| QuestionType | CHAR20 | Edm.String(20) | | Tipo (ver enum abajo) |
| IsRequired | BOOLE_D | Edm.Boolean | | ¿Obligatoria? |
| SortOrder | INT4 | Edm.Int32 | | Orden |
| Options | STRING | Edm.String(1000) | | Opciones separadas por "\|" |
| ScoreWeight | INT4 | Edm.Int32 | | Peso en scoring |
| CorrectAnswer | CHAR200 | Edm.String(200) | | Respuesta correcta |
| PhotoRequired | BOOLE_D | Edm.Boolean | | ¿Requiere foto? |
| HelpText | STRING | Edm.String(500) | | Tooltip/ayuda |
| ValidationRule | CHAR200 | Edm.String(200) | | Regla (MIN:0\|MAX:100) |
| ConditionalOn | CHAR20 | Edm.String(20) | | QuestionId condición |
| ConditionalValue | CHAR200 | Edm.String(200) | | Valor que activa |

**Enum QuestionType**:
```
YES_NO, OK_NOK_NA, TEXT, TEXTAREA, NUMBER, SELECT, MULTI_SELECT,
RADIO, DATE, DATETIME, RATING, PHOTO, SIGNATURE, GPS, BARCODE, HEADER
```

### 2.4 Checklist (Inspección Ejecutada)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| ChecklistId | CHAR20 | Edm.String(20) | ✓ | ID (CHK-YYYY-NNNNNN) |
| TemplateId | CHAR20 | Edm.String(20) | | FK a Template |
| TemplateTitle | CHAR100 | Edm.String(100) | | Desnormalizado |
| Status | CHAR20 | Edm.String(20) | | DRAFT/IN_PROGRESS/COMPLETED/APPROVED/REJECTED |
| Inspector | SYUNAME | Edm.String(40) | | SY-UNAME del inspector |
| InspectorName | CHAR80 | Edm.String(80) | | Nombre completo |
| LocationId | CHAR20 | Edm.String(20) | | FK a Location |
| LocationName | CHAR100 | Edm.String(100) | | Desnormalizado |
| ReferenceObject | CHAR100 | Edm.String(100) | | Referencia libre |
| ReferenceType | CHAR20 | Edm.String(20) | | VEHICLE/EQUIPMENT/PLANT/ORDER/OTHER |
| StartedAt | TIMESTAMP | Edm.DateTime | | Inicio |
| CompletedAt | TIMESTAMP | Edm.DateTime | | Fin |
| Score | DEC5_2 | Edm.Decimal(5,2) | | Puntaje (%) |
| Result | CHAR20 | Edm.String(20) | | PASS/FAIL/PENDING |
| Latitude | DEC10_7 | Edm.Decimal(10,7) | | GPS |
| Longitude | DEC10_7 | Edm.Decimal(10,7) | | GPS |
| ApprovedBy | SYUNAME | Edm.String(40) | | Supervisor |
| ApprovedAt | TIMESTAMP | Edm.DateTime | | Fecha aprobación |
| Comments | STRING | Edm.String(1000) | | Observaciones generales |

**Navegaciones**: `Responses` → ChecklistResponses (1:N), `Attachments` → Attachments (1:N)

### 2.5 ChecklistResponse (Respuesta Individual)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| ChecklistId | CHAR20 | Edm.String(20) | ✓ | FK a Checklist |
| ResponseId | CHAR20 | Edm.String(20) | ✓ | ID de respuesta |
| QuestionId | CHAR20 | Edm.String(20) | | FK a Question |
| SectionId | CHAR20 | Edm.String(20) | | FK a Section |
| QuestionText | STRING | Edm.String(500) | | Desnormalizado |
| QuestionType | CHAR20 | Edm.String(20) | | Desnormalizado |
| Value | STRING | Edm.String(2000) | | Valor (siempre string) |
| NumericValue | DEC13_3 | Edm.Decimal(13,3) | | Valor numérico |
| IsCompliant | BOOLE_D | Edm.Boolean | | ¿Cumple? |
| Score | INT4 | Edm.Int32 | | Puntaje obtenido |
| Observation | STRING | Edm.String(1000) | | Observación |
| HasPhoto | BOOLE_D | Edm.Boolean | | ¿Tiene foto? |
| Timestamp | TIMESTAMP | Edm.DateTime | | Momento de respuesta |

### 2.6 Attachment (Adjuntos)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| AttachmentId | CHAR20 | Edm.String(20) | ✓ | ID |
| ChecklistId | CHAR20 | Edm.String(20) | | FK a Checklist |
| ResponseId | CHAR20 | Edm.String(20) | | FK a Response (opcional) |
| FileName | CHAR200 | Edm.String(200) | | Nombre archivo |
| MimeType | CHAR50 | Edm.String(50) | | image/jpeg, etc. |
| FileSize | INT4 | Edm.Int32 | | Bytes |
| FileContent | XSTRING | Edm.Binary (stream) | | Contenido binario |
| AttachmentType | CHAR20 | Edm.String(20) | | PHOTO/SIGNATURE/DOCUMENT |
| CreatedAt | TIMESTAMP | Edm.DateTime | | Fecha |

> **Nota**: Para archivos en SAP, considerar usar **GOS (Generic Object Services)** o **DMS (Document Management System)** en lugar de almacenar binarios en tabla Z. Alternativa: SAP Content Server o CMIS.

### 2.7 Location (Ubicaciones)

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| LocationId | CHAR20 | Edm.String(20) | ✓ | ID |
| Name | CHAR100 | Edm.String(100) | | Nombre |
| Address | CHAR200 | Edm.String(200) | | Dirección |
| Plant | WERKS_D | Edm.String(4) | | Centro SAP |
| IsActive | BOOLE_D | Edm.Boolean | | ¿Activa? |

### 2.8 User (Usuarios) — Opcional

| Propiedad | Tipo ABAP | Tipo OData | Key | Descripción |
|-----------|-----------|------------|-----|-------------|
| UserId | SYUNAME | Edm.String(40) | ✓ | SY-UNAME |
| FullName | CHAR80 | Edm.String(80) | | Nombre completo |
| Email | CHAR100 | Edm.String(100) | | Email |
| Role | CHAR20 | Edm.String(20) | | ADMIN/INSPECTOR/SUPERVISOR |
| Plant | WERKS_D | Edm.String(4) | | Centro |
| IsActive | BOOLE_D | Edm.Boolean | | ¿Activo? |

> **Nota**: Considerar usar datos de SU01/BAPI_USER_GET_DETAIL en lugar de tabla Z separada.

---

## 3. Entity Sets

| Entity Set | Entity Type | Dirección |
|------------|-------------|-----------|
| Templates | Template | CRUD |
| TemplateSections | TemplateSection | CRUD |
| TemplateQuestions | TemplateQuestion | CRUD |
| Checklists | Checklist | CRU (sin delete) |
| ChecklistResponses | ChecklistResponse | CR (sin update/delete) |
| Attachments | Attachment | CR (sin update/delete) |
| Locations | Location | R (solo lectura en OData, se mantienen en customizing) |
| Users | User | R (solo lectura, datos de SU01) |

---

## 4. Associations y Navigation Properties

| Association | From | To | Multiplicity | Constraint |
|-------------|------|------|-------------|------------|
| TemplateToSections | Template | TemplateSection | 1:N | TemplateId |
| SectionToQuestions | TemplateSection | TemplateQuestion | 1:N | TemplateId + SectionId |
| ChecklistToResponses | Checklist | ChecklistResponse | 1:N | ChecklistId |
| ChecklistToAttachments | Checklist | Attachment | 1:N | ChecklistId |

---

## 5. Function Imports

### 5.1 StartChecklist
```
POST /StartChecklist?TemplateId='TPL001'&LocationId='LOC001'&ReferenceObject='BBXK-45'&ReferenceType='VEHICLE'
Returns: Checklist entity
```

**Lógica**:
```abap
METHOD /iwbep/if_mgw_appl_srv_runtime~execute_action.
  CASE iv_action_name.
    WHEN 'StartChecklist'.
      " 1. Generar ChecklistId con número consecutivo
      "    Usar rango de números ZCHK_NUM
      CALL FUNCTION 'NUMBER_GET_NEXT'
        EXPORTING object = 'ZCHK_NUM' nr_range_nr = '01'
        IMPORTING number = lv_number.
      
      ls_checklist-checklist_id = |CHK-{ sy-datum(4) }-{ lv_number ALPHA = IN }|.
      
      " 2. Leer datos del template para desnormalizar
      SELECT SINGLE title FROM zchk_template
        WHERE template_id = iv_template_id
        INTO ls_checklist-template_title.
      
      " 3. Leer datos de location para desnormalizar
      SELECT SINGLE name FROM zchk_location
        WHERE location_id = iv_location_id
        INTO ls_checklist-location_name.
      
      " 4. Setear datos del inspector desde SY-UNAME
      ls_checklist-inspector = sy-uname.
      " Leer nombre completo desde SU01
      CALL FUNCTION 'BAPI_USER_GET_DETAIL'
        EXPORTING username = sy-uname
        IMPORTING address = ls_address.
      ls_checklist-inspector_name = |{ ls_address-firstname } { ls_address-lastname }|.
      
      " 5. Setear campos iniciales
      ls_checklist-template_id = iv_template_id.
      ls_checklist-location_id = iv_location_id.
      ls_checklist-reference_object = iv_reference_object.
      ls_checklist-reference_type = iv_reference_type.
      ls_checklist-status = 'IN_PROGRESS'.
      ls_checklist-result = 'PENDING'.
      ls_checklist-started_at = sy-datum && sy-uzeit.
      ls_checklist-created_by = sy-uname.
      
      " 6. Insertar en BD
      INSERT zchk_checklist FROM ls_checklist.
      
      " 7. Retornar entidad
  ENDCASE.
ENDMETHOD.
```

### 5.2 CompleteChecklist
```
POST /CompleteChecklist?ChecklistId='CHK-2026-000001'
Returns: Checklist entity
```

**Lógica**:
```abap
" 1. Validar que status = 'IN_PROGRESS'
" 2. Validar que todas las preguntas obligatorias estén respondidas
SELECT * FROM zchk_tmpl_qst
  WHERE template_id = ls_checklist-template_id
    AND is_required = abap_true
  INTO TABLE lt_required.

SELECT * FROM zchk_response
  WHERE checklist_id = iv_checklist_id
  INTO TABLE lt_responses.

" Verificar completitud
LOOP AT lt_required INTO ls_req.
  READ TABLE lt_responses WITH KEY question_id = ls_req-question_id
    TRANSPORTING NO FIELDS.
  IF sy-subrc <> 0.
    " Falta respuesta obligatoria
    RAISE EXCEPTION TYPE /iwbep/cx_mgw_busi_exception
      EXPORTING textid = 'Respuesta obligatoria faltante'.
  ENDIF.
ENDLOOP.

" 3. Calcular score
DATA: lv_total_weight TYPE i,
      lv_earned       TYPE i.

LOOP AT lt_responses INTO ls_resp.
  READ TABLE lt_questions WITH KEY question_id = ls_resp-question_id
    INTO ls_question.
  IF ls_question-score_weight > 0.
    lv_total_weight = lv_total_weight + ls_question-score_weight.
    " Verificar si respuesta es correcta
    IF ls_question-correct_answer IS NOT INITIAL
       AND ls_resp-value = ls_question-correct_answer.
      lv_earned = lv_earned + ls_question-score_weight.
    ELSEIF ls_question-question_type = 'RATING'.
      " Proporcional al valor del rating
      lv_earned = lv_earned + ( ls_resp-numeric_value / 5 * ls_question-score_weight ).
    ENDIF.
  ENDIF.
ENDLOOP.

" Calcular porcentaje
IF lv_total_weight > 0.
  ls_checklist-score = lv_earned / lv_total_weight * 100.
ELSE.
  ls_checklist-score = 100.
ENDIF.

" 4. Determinar resultado según threshold de la plantilla
SELECT SINGLE pass_threshold FROM zchk_template
  WHERE template_id = ls_checklist-template_id
  INTO lv_threshold.

IF ls_checklist-score >= lv_threshold.
  ls_checklist-result = 'PASS'.
ELSE.
  ls_checklist-result = 'FAIL'.
ENDIF.

" 5. Actualizar checklist
ls_checklist-status = 'COMPLETED'.
ls_checklist-completed_at = sy-datum && sy-uzeit.
UPDATE zchk_checklist FROM ls_checklist.
```

### 5.3 ApproveChecklist
```
POST /ApproveChecklist?ChecklistId='CHK-2026-000001'
Returns: Checklist entity
```

**Lógica**:
```abap
" 1. Validar status = 'COMPLETED'
" 2. Validar que el usuario tiene rol SUPERVISOR
" 3. Validar autorización objeto ZCHK_APPR
AUTHORITY-CHECK OBJECT 'ZCHK_APPR'
  ID 'ACTVT' FIELD '02'     " Cambiar
  ID 'ZCHK_PLANT' FIELD ls_checklist-plant.

" 4. Actualizar
ls_checklist-status = 'APPROVED'.
ls_checklist-approved_by = sy-uname.
ls_checklist-approved_at = sy-datum && sy-uzeit.
UPDATE zchk_checklist FROM ls_checklist.
```

### 5.4 RejectChecklist
```
POST /RejectChecklist?ChecklistId='CHK-2026-000001'&Reason='Evidencia fotográfica insuficiente'
Returns: Checklist entity
```

**Lógica**: Similar a Approve pero con `Status = 'REJECTED'` y guardando el motivo en Comments.

### 5.5 DuplicateTemplate
```
POST /DuplicateTemplate?TemplateId='TPL001'
Returns: Template entity (nueva)
```

**Lógica**:
```abap
" 1. Leer template original
" 2. Generar nuevo TemplateId
" 3. Copiar template con Title = 'Copia de ' && original-title
"    Status = 'DRAFT', Version = 1
" 4. Copiar todas las secciones con nuevo TemplateId
" 5. Copiar todas las preguntas con nuevo TemplateId + SectionId
" 6. Retornar nuevo template
```

---

## 6. Tablas Z (Base de Datos)

### ZCHK_TEMPLATE — Plantillas de Checklist
```
Campos clave: MANDT, TEMPLATE_ID
```
| Campo | Elem. Datos | Tipo | Long | Descripción |
|-------|-------------|------|------|-------------|
| MANDT | MANDT | CLNT | 3 | Mandante |
| TEMPLATE_ID | ZCHK_TMPL_ID | CHAR | 20 | ID de plantilla |
| TITLE | ZCHK_TITLE | CHAR | 100 | Título |
| DESCRIPTION | ZCHK_DESC | STRG | | Descripción |
| CATEGORY | ZCHK_CATEGORY | CHAR | 20 | Categoría |
| VERSION | ZCHK_VERSION | INT4 | | Versión |
| STATUS | ZCHK_STATUS | CHAR | 20 | Estado |
| SCORING_ENABLED | BOOLE_D | CHAR | 1 | Scoring habilitado |
| MAX_SCORE | INT4 | INT4 | | Puntaje máximo |
| PASS_THRESHOLD | ZCHK_PERCENT | DEC | 5,2 | % para aprobar |
| REQUIRES_APPROVAL | BOOLE_D | CHAR | 1 | Requiere aprobación |
| CREATED_BY | SYUNAME | CHAR | 12 | Creado por |
| CREATED_AT | TIMESTAMP | DEC | 15 | Fecha creación |
| CHANGED_BY | SYUNAME | CHAR | 12 | Modificado por |
| CHANGED_AT | TIMESTAMP | DEC | 15 | Fecha modificación |

### ZCHK_TMPL_SEC — Secciones de Plantilla
```
Campos clave: MANDT, TEMPLATE_ID, SECTION_ID
```
| Campo | Tipo | Long | Descripción |
|-------|------|------|-------------|
| TEMPLATE_ID | CHAR | 20 | FK a plantilla |
| SECTION_ID | CHAR | 20 | ID de sección |
| TITLE | CHAR | 100 | Título |
| DESCRIPTION | STRG | | Instrucciones |
| SORT_ORDER | INT4 | | Orden |
| IS_REQUIRED | CHAR | 1 | Obligatoria |

### ZCHK_TMPL_QST — Preguntas de Plantilla
```
Campos clave: MANDT, TEMPLATE_ID, SECTION_ID, QUESTION_ID
```
| Campo | Tipo | Long | Descripción |
|-------|------|------|-------------|
| TEMPLATE_ID | CHAR | 20 | FK a plantilla |
| SECTION_ID | CHAR | 20 | FK a sección |
| QUESTION_ID | CHAR | 20 | ID pregunta |
| QUESTION_TEXT | STRG | | Texto |
| QUESTION_TYPE | CHAR | 20 | Tipo |
| IS_REQUIRED | CHAR | 1 | Obligatoria |
| SORT_ORDER | INT4 | | Orden |
| OPTIONS | STRG | | Opciones (pipe-separated) |
| SCORE_WEIGHT | INT4 | | Peso scoring |
| CORRECT_ANSWER | CHAR | 200 | Respuesta correcta |
| PHOTO_REQUIRED | CHAR | 1 | Requiere foto |
| HELP_TEXT | STRG | | Ayuda |
| VALIDATION_RULE | CHAR | 200 | Regla validación |
| CONDITIONAL_ON | CHAR | 20 | Pregunta condición |
| CONDITIONAL_VALUE | CHAR | 200 | Valor condición |

### ZCHK_CHECKLIST — Inspecciones Ejecutadas
```
Campos clave: MANDT, CHECKLIST_ID
```
| Campo | Tipo | Long | Descripción |
|-------|------|------|-------------|
| CHECKLIST_ID | CHAR | 20 | ID inspección |
| TEMPLATE_ID | CHAR | 20 | FK a plantilla |
| TEMPLATE_TITLE | CHAR | 100 | Desnormalizado |
| STATUS | CHAR | 20 | Estado |
| INSPECTOR | CHAR | 12 | SY-UNAME inspector |
| INSPECTOR_NAME | CHAR | 80 | Nombre completo |
| LOCATION_ID | CHAR | 20 | FK ubicación |
| LOCATION_NAME | CHAR | 100 | Desnormalizado |
| REFERENCE_OBJECT | CHAR | 100 | Referencia libre |
| REFERENCE_TYPE | CHAR | 20 | Tipo referencia |
| STARTED_AT | DEC | 15 | Timestamp inicio |
| COMPLETED_AT | DEC | 15 | Timestamp fin |
| SCORE | DEC | 5,2 | Puntaje % |
| RESULT | CHAR | 20 | PASS/FAIL/PENDING |
| LATITUDE | DEC | 10,7 | GPS |
| LONGITUDE | DEC | 10,7 | GPS |
| APPROVED_BY | CHAR | 12 | Supervisor |
| APPROVED_AT | DEC | 15 | Timestamp aprobación |
| COMMENTS | STRG | | Observaciones |

### ZCHK_RESPONSE — Respuestas
```
Campos clave: MANDT, CHECKLIST_ID, RESPONSE_ID
```
| Campo | Tipo | Long | Descripción |
|-------|------|------|-------------|
| CHECKLIST_ID | CHAR | 20 | FK a inspección |
| RESPONSE_ID | CHAR | 20 | ID respuesta |
| QUESTION_ID | CHAR | 20 | FK a pregunta |
| SECTION_ID | CHAR | 20 | FK a sección |
| QUESTION_TEXT | STRG | | Desnormalizado |
| QUESTION_TYPE | CHAR | 20 | Desnormalizado |
| VALUE | STRG | | Valor respuesta |
| NUMERIC_VALUE | DEC | 13,3 | Valor numérico |
| IS_COMPLIANT | CHAR | 1 | ¿Cumple? |
| SCORE | INT4 | | Puntaje |
| OBSERVATION | STRG | | Observación |
| HAS_PHOTO | CHAR | 1 | ¿Tiene foto? |
| TIMESTAMP | DEC | 15 | Momento respuesta |

### ZCHK_ATTACH — Adjuntos
```
Campos clave: MANDT, ATTACHMENT_ID
```
> **Recomendación**: Para el contenido binario de archivos, usar GOS (tabla SRGBTBREL + Content Repository) o archivos en el Application Server. La tabla solo debería almacenar los metadatos.

### ZCHK_LOCATION — Ubicaciones
```
Campos clave: MANDT, LOCATION_ID
```
| Campo | Tipo | Long | Descripción |
|-------|------|------|-------------|
| LOCATION_ID | CHAR | 20 | ID |
| NAME | CHAR | 100 | Nombre |
| ADDRESS | CHAR | 200 | Dirección |
| PLANT | CHAR | 4 | Centro SAP (WERKS) |
| IS_ACTIVE | CHAR | 1 | Activa |

---

## 7. Métodos DPC (Data Provider Class)

### 7.1 GET_ENTITYSET — Listar

Cada entity set debe soportar:
- **Filtros `$filter`**: Traducir a WHERE de la SELECT
- **Paginación `$skip` / `$top`**: Implementar con `io_tech_request_context`
- **Ordenamiento `$orderby`**: Traducir a ORDER BY
- **Conteo `$inlinecount`**: Retornar `es_response_context-inlinecount`

```abap
METHOD templateset_get_entityset.
  DATA: lt_filters TYPE /iwbep/t_mgw_select_option,
        lt_order   TYPE /iwbep/t_mgw_sorting_order.

  " Obtener filtros
  lt_filters = io_tech_request_context->get_filter( )->get_filter_select_options( ).

  " Obtener ordenamiento
  lt_order = io_tech_request_context->get_orderby( ).

  " Construir SELECT dinámico o usar CL_SQL_STATEMENT
  SELECT * FROM zchk_template
    INTO TABLE @DATA(lt_templates)
    WHERE ... " aplicar filtros
    ORDER BY ... " aplicar ordenamiento.

  " Mapear a estructura OData
  LOOP AT lt_templates INTO DATA(ls_tmpl).
    APPEND CORRESPONDING #( ls_tmpl ) TO et_entityset.
  ENDLOOP.

  " Paginación
  DATA(lv_skip) = io_tech_request_context->get_skip( ).
  DATA(lv_top) = io_tech_request_context->get_top( ).
  " Aplicar skip/top a et_entityset
ENDMETHOD.
```

### 7.2 GET_ENTITY — Leer uno

```abap
METHOD template_get_entity.
  " Obtener keys
  io_tech_request_context->get_converted_keys(
    IMPORTING es_key_values = ls_key ).

  SELECT SINGLE * FROM zchk_template
    WHERE template_id = ls_key-template_id
    INTO @DATA(ls_template).

  IF sy-subrc <> 0.
    RAISE EXCEPTION TYPE /iwbep/cx_mgw_busi_exception
      EXPORTING textid = 'Template no encontrado'.
  ENDIF.

  er_entity = CORRESPONDING #( ls_template ).
ENDMETHOD.
```

### 7.3 CREATE_ENTITY — Crear

```abap
METHOD template_create_entity.
  " Leer datos del body
  io_data_provider->read_entry_data(
    IMPORTING es_data = ls_template ).

  " Validaciones
  IF ls_template-title IS INITIAL.
    RAISE EXCEPTION ... " título obligatorio
  ENDIF.

  " Setear campos automáticos
  ls_template-created_by = sy-uname.
  GET TIME STAMP FIELD ls_template-created_at.
  ls_template-changed_at = ls_template-created_at.

  " Si no viene ID, generarlo
  IF ls_template-template_id IS INITIAL.
    CALL FUNCTION 'NUMBER_GET_NEXT' ...
  ENDIF.

  " Insertar
  INSERT zchk_template FROM ls_template.
  IF sy-subrc <> 0.
    RAISE EXCEPTION ... " error al insertar
  ENDIF.

  er_entity = CORRESPONDING #( ls_template ).
ENDMETHOD.
```

### 7.4 UPDATE_ENTITY — Actualizar

```abap
METHOD template_update_entity.
  " Leer keys y datos
  io_tech_request_context->get_converted_keys(
    IMPORTING es_key_values = ls_key ).
  io_data_provider->read_entry_data(
    IMPORTING es_data = ls_template ).

  " Validar que existe
  SELECT SINGLE * FROM zchk_template
    WHERE template_id = ls_key-template_id
    INTO @DATA(ls_existing).
  IF sy-subrc <> 0.
    RAISE EXCEPTION ... " no encontrado
  ENDIF.

  " Validar transición de estado
  " DRAFT -> ACTIVE ✓
  " ACTIVE -> ARCHIVED ✓
  " ACTIVE -> DRAFT ✓ (crea nueva versión)
  " ARCHIVED -> DRAFT ✗

  " Actualizar
  ls_template-changed_by = sy-uname.
  GET TIME STAMP FIELD ls_template-changed_at.

  UPDATE zchk_template FROM ls_template.
  er_entity = CORRESPONDING #( ls_template ).
ENDMETHOD.
```

### 7.5 DELETE_ENTITY — Eliminar (solo secciones y preguntas)

```abap
METHOD templatesection_delete_entity.
  io_tech_request_context->get_converted_keys(
    IMPORTING es_key_values = ls_key ).

  " Eliminar preguntas de la sección primero
  DELETE FROM zchk_tmpl_qst
    WHERE template_id = ls_key-template_id
      AND section_id = ls_key-section_id.

  " Eliminar sección
  DELETE FROM zchk_tmpl_sec
    WHERE template_id = ls_key-template_id
      AND section_id = ls_key-section_id.
ENDMETHOD.
```

### 7.6 EXPAND — Navegaciones

```abap
METHOD /iwbep/if_mgw_appl_srv_runtime~get_expanded_entity.
  " Soportar $expand=Sections/Questions para cargar
  " template con todas sus secciones y preguntas en una llamada

  CASE iv_entity_name.
    WHEN 'Template'.
      " Leer template
      " Leer secciones
      " Leer preguntas
      " Construir respuesta expandida
  ENDCASE.
ENDMETHOD.
```

---

## 8. Lógica de Cálculo de Score

```abap
METHOD calculate_score.
  " Input: it_questions (preguntas del template), it_responses (respuestas)
  " Output: ev_score (porcentaje), ev_result (PASS/FAIL)

  DATA: lv_total_weight TYPE i,
        lv_earned       TYPE i.

  LOOP AT it_responses INTO DATA(ls_resp).
    " Buscar pregunta correspondiente
    READ TABLE it_questions INTO DATA(ls_q)
      WITH KEY question_id = ls_resp-question_id.
    CHECK sy-subrc = 0 AND ls_q-score_weight > 0.

    ADD ls_q-score_weight TO lv_total_weight.

    CASE ls_q-question_type.
      WHEN 'OK_NOK_NA'.
        IF ls_resp-value = ls_q-correct_answer.  " Normalmente 'OK'
          ADD ls_q-score_weight TO lv_earned.
        ENDIF.

      WHEN 'YES_NO'.
        IF ls_resp-value = ls_q-correct_answer.
          ADD ls_q-score_weight TO lv_earned.
        ENDIF.

      WHEN 'RATING'.
        " Score proporcional: rating 4/5 = 80% del peso
        DATA(lv_rating) = CONV decfloat34( ls_resp-numeric_value ).
        DATA(lv_partial) = lv_rating / 5 * ls_q-score_weight.
        ADD CONV i( round( val = lv_partial dec = 0 ) ) TO lv_earned.

      WHEN 'SELECT' OR 'RADIO'.
        IF ls_q-correct_answer IS NOT INITIAL
           AND ls_resp-value = ls_q-correct_answer.
          ADD ls_q-score_weight TO lv_earned.
        ENDIF.

      WHEN 'NUMBER'.
        " Validar contra regla: MIN:x|MAX:y
        " Si está en rango, full score
        IF ls_resp-value BETWEEN lv_min AND lv_max.
          ADD ls_q-score_weight TO lv_earned.
        ENDIF.

      WHEN OTHERS.
        " Tipos sin scoring (TEXT, PHOTO, etc.) se ignoran
    ENDCASE.
  ENDLOOP.

  " Calcular porcentaje
  IF lv_total_weight > 0.
    ev_score = lv_earned / lv_total_weight * 100.
  ELSE.
    ev_score = 100. " Sin preguntas con peso = aprobado
  ENDIF.

  " Determinar resultado
  IF ev_score >= iv_pass_threshold.
    ev_result = 'PASS'.
  ELSE.
    ev_result = 'FAIL'.
  ENDIF.
ENDMETHOD.
```

---

## 9. Validación de Transiciones de Estado

### Template
```
DRAFT → ACTIVE     (Activar: requiere al menos 1 pregunta)
ACTIVE → DRAFT     (Editar: crea nueva versión, incrementa VERSION)
ACTIVE → ARCHIVED  (Archivar: no se pueden crear nuevos checklists)
ARCHIVED → (ninguno, estado final)
```

### Checklist
```
(nuevo) → DRAFT         (Creado sin respuestas)
DRAFT → IN_PROGRESS     (Primera respuesta guardada)
IN_PROGRESS → COMPLETED (CompleteChecklist: todas las obligatorias respondidas)
COMPLETED → APPROVED    (ApproveChecklist: solo supervisor)
COMPLETED → REJECTED    (RejectChecklist: solo supervisor, con motivo)
REJECTED → IN_PROGRESS  (Re-abrir para corrección)
```

---

## 10. Autorizaciones

### Roles
| Rol | Descripción | Permisos |
|-----|-------------|----------|
| `ZCHK_ADMIN` | Administrador | CRUD de Templates, Locations. Lectura de todo. |
| `ZCHK_INSPECTOR` | Inspector | Crear/Editar Checklists. Lectura de Templates y Locations. |
| `ZCHK_SUPERVISOR` | Supervisor | Aprobar/Rechazar Checklists. Lectura de todo. Dashboard. |

### Objetos de Autorización

#### ZCHK_TMPL — Gestión de plantillas
| Campo | Descripción | Valores |
|-------|-------------|---------|
| ACTVT | Actividad | 01=Crear, 02=Modificar, 03=Visualizar, 06=Eliminar |
| ZCHK_CAT | Categoría | SAFETY, QUALITY, VEHICLE, etc. (o * para todas) |

#### ZCHK_CHKL — Gestión de inspecciones
| Campo | Descripción | Valores |
|-------|-------------|---------|
| ACTVT | Actividad | 01=Crear, 02=Modificar, 03=Visualizar |
| ZCHK_PLANT | Centro | Centro SAP (WERKS) |

#### ZCHK_APPR — Aprobación de inspecciones
| Campo | Descripción | Valores |
|-------|-------------|---------|
| ACTVT | Actividad | 02=Aprobar/Rechazar |
| ZCHK_PLANT | Centro | Centro SAP |

---

## 11. Rangos de Números

| Objeto | Descripción | Rango | Formato |
|--------|-------------|-------|---------|
| ZCHK_TMPL | Templates | 01 | TPL + 6 dígitos |
| ZCHK_SEC | Secciones | 01 | SEC + 6 dígitos |
| ZCHK_QST | Preguntas | 01 | Q + 6 dígitos |
| ZCHK_CHK | Checklists | 01 | CHK-YYYY- + 6 dígitos |
| ZCHK_RESP | Respuestas | 01 | R + 9 dígitos |
| ZCHK_ATT | Adjuntos | 01 | ATT + 6 dígitos |
| ZCHK_LOC | Ubicaciones | 01 | LOC + 6 dígitos |

---

## 12. Consideraciones para SAP BTP

Si se decide desplegar en **SAP BTP** en lugar de SAP on-premise:

### Opción A: CAP (Cloud Application Programming Model)
- Usar CDS (Core Data Services) para definir el modelo de datos
- Node.js o Java como runtime
- SAP HANA Cloud como base de datos
- Servicio OData v4 (el frontend puede adaptarse)

### Opción B: RAP (RESTful ABAP Programming Model) en S/4HANA Cloud
- CDS Views para modelo de datos
- Behavior Definitions para lógica
- Service Bindings para exposición OData v4
- Más "SAP nativo" que CAP

### Opción C: SAP Gateway on-premise (recomendada para fase 1)
- SEGW como se describe en este documento
- Más familiar para el equipo ABAP
- Migración a BTP posible después

---

## 13. Roadmap técnico sugerido

### Fase 1 — MVP (4-6 semanas)
1. Crear tablas Z y elementos de datos
2. Crear proyecto SEGW con Entity Types básicos
3. Implementar CRUD de Templates (sin scoring)
4. Implementar CRUD de Checklists + Responses
5. Implementar Function Imports: StartChecklist, CompleteChecklist
6. Pruebas con SAP Gateway Client (/IWFND/GW_CLIENT)

### Fase 2 — Features completas (3-4 semanas)
1. Scoring y cálculo automático
2. Function Imports: Approve, Reject, Duplicate
3. Navegaciones y $expand
4. Gestión de adjuntos (GOS o DMS)
5. Autorizaciones

### Fase 3 — Optimización (2-3 semanas)
1. Performance (índices, cache)
2. Batch processing
3. $filter avanzados
4. Logs de auditoría (change documents)

### Fase 4 — BTP / Cloud (timeline según decisión)
1. Migrar a RAP/CAP si aplica
2. Fiori Launchpad integration
3. SAP Build Work Zone deployment
