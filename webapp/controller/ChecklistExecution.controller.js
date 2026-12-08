sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/m/Page",
	"sap/m/VBox",
	"sap/m/HBox",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/Title",
	"sap/m/Input",
	"sap/m/TextArea",
	"sap/m/Select",
	"sap/m/MultiComboBox",
	"sap/m/DatePicker",
	"sap/m/DateTimePicker",
	"sap/m/SegmentedButton",
	"sap/m/SegmentedButtonItem",
	"sap/m/RatingIndicator",
	"sap/m/Button",
	"sap/m/RadioButtonGroup",
	"sap/m/RadioButton",
	"sap/m/Link",
	"sap/ui/core/Item",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, Filter, MessageBox, MessageToast,
	Page, VBox, HBox, Label, Text, Title, Input, TextArea, Select, MultiComboBox,
	DatePicker, DateTimePicker, SegmentedButton, SegmentedButtonItem,
	RatingIndicator, Button, RadioButtonGroup, RadioButton, Link, Item, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.ChecklistExecution", {
		formatter: formatter,

		onInit: function () {
			var oExecModel = new JSONModel({
				busy: false,
				inspectionStarted: false,
				title: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("execTitle"),
				selectedTemplateId: "",
				selectedLocationId: "",
				referenceObject: "",
				referenceType: "VEHICLE",
				currentSectionIndex: 0,
				totalSections: 0,
				isLastSection: false,
				progressValue: 0,
				progressPercent: "0%",
				progressText: "",
				sectionIndicator: "",
				sections: [],
				responses: {},
				checklistId: ""
			});
			oExecModel.setSizeLimit(1000);
			this.getView().setModel(oExecModel, "exec");

			this.getOwnerComponent().getRouter()
				.getRoute("checklistExecution")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function (oEvent) {
			var sChecklistId = oEvent.getParameter("arguments").checklistId;
			var oExecModel = this.getView().getModel("exec");

			// Resetear estado
			oExecModel.setProperty("/inspectionStarted", false);
			oExecModel.setProperty("/currentSectionIndex", 0);
			oExecModel.setProperty("/responses", {});
			oExecModel.setProperty("/selectedTemplateId", "");
			oExecModel.setProperty("/selectedLocationId", "");
			oExecModel.setProperty("/referenceObject", "");

			// Limpiar NavContainer
			var oNavContainer = this.byId("sectionNavContainer");
			if (oNavContainer) {
				oNavContainer.removeAllPages();
			}

			this._loadSelectOptions();

			if (sChecklistId !== "new") {
				this._loadExistingChecklist(sChecklistId);
			}
		},

		/**
		 * Carga opciones de selección (plantillas y ubicaciones)
		 */
		_loadSelectOptions: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oTemplateSelect = this.byId("templateSelect");
			var oLocationSelect = this.byId("locationSelect");

			// Cargar plantillas activas
			oModel.read("/Templates", {
				filters: [new Filter("Status", "EQ", "ACTIVE")],
				success: function (oData) {
					oTemplateSelect.removeAllItems();
					oTemplateSelect.addItem(new Item({ key: "", text: oBundle.getText("selectOption") }));
					oData.results.forEach(function (t) {
						oTemplateSelect.addItem(new Item({
							key: t.TemplateId,
							text: t.Title + " (" + oBundle.getText("templateQuestionCount", [t.QuestionCount]) + ")"
						}));
					});
				}
			});

			// Cargar ubicaciones activas
			oModel.read("/Locations", {
				filters: [new Filter("IsActive", "EQ", true)],
				success: function (oData) {
					oLocationSelect.removeAllItems();
					oLocationSelect.addItem(new Item({ key: "", text: oBundle.getText("selectOption") }));
					oData.results.forEach(function (l) {
						oLocationSelect.addItem(new Item({ key: l.LocationId, text: l.Name }));
					});
				}
			});
		},

		/**
		 * Carga un checklist existente para continuar
		 */
		_loadExistingChecklist: function (sChecklistId) {
			var oModel = this.getOwnerComponent().getModel();
			var oExecModel = this.getView().getModel("exec");

			oModel.read("/Checklists('" + sChecklistId + "')", {
				success: function (oChecklist) {
					oExecModel.setProperty("/selectedTemplateId", oChecklist.TemplateId);
					oExecModel.setProperty("/selectedLocationId", oChecklist.LocationId);
					oExecModel.setProperty("/referenceObject", oChecklist.ReferenceObject);
					oExecModel.setProperty("/referenceType", oChecklist.ReferenceType);
					oExecModel.setProperty("/checklistId", sChecklistId);

					// Si ya está en progreso, cargar directamente
					if (oChecklist.Status === "IN_PROGRESS" || oChecklist.Status === "DRAFT") {
						this._startInspection(oChecklist.TemplateId);
					}
				}.bind(this)
			});
		},

		/**
		 * Inicia la inspección
		 */
		onStartInspection: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oExecModel = this.getView().getModel("exec");
			var sTemplateId = oExecModel.getProperty("/selectedTemplateId");
			var sLocationId = oExecModel.getProperty("/selectedLocationId");

			if (!sTemplateId) {
				MessageBox.warning(oBundle.getText("msgSelectTemplate"));
				return;
			}
			if (!sLocationId) {
				MessageBox.warning(oBundle.getText("msgSelectLocation"));
				return;
			}

			// Generar ID de checklist
			var sChecklistId = "CHK-" + new Date().getFullYear() + "-" + Date.now().toString().slice(-6);
			oExecModel.setProperty("/checklistId", sChecklistId);

			this._startInspection(sTemplateId);
		},

		/**
		 * Carga plantilla y renderiza las secciones
		 */
		_startInspection: function (sTemplateId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oExecModel = this.getView().getModel("exec");

			oExecModel.setProperty("/busy", true);

			// Leer secciones
			oModel.read("/TemplateSections", {
				filters: [new Filter("TemplateId", "EQ", sTemplateId)],
				success: function (oSections) {
					// Leer preguntas
					oModel.read("/TemplateQuestions", {
						filters: [new Filter("TemplateId", "EQ", sTemplateId)],
						success: function (oQuestions) {
							var aSections = oSections.results.sort(function (a, b) { return a.SortOrder - b.SortOrder; });
							var aQuestions = oQuestions.results.sort(function (a, b) { return a.SortOrder - b.SortOrder; });

							// Agrupar preguntas por sección
							var mQuestionsBySection = {};
							aQuestions.forEach(function (q) {
								if (!mQuestionsBySection[q.SectionId]) {
									mQuestionsBySection[q.SectionId] = [];
								}
								mQuestionsBySection[q.SectionId].push(q);
							});

							// Guardar estructura
							var aSectionsWithQ = aSections.map(function (s) {
								return {
									SectionId: s.SectionId,
									Title: s.Title,
									Description: s.Description,
									Questions: mQuestionsBySection[s.SectionId] || []
								};
							});

							oExecModel.setProperty("/sections", aSectionsWithQ);
							oExecModel.setProperty("/totalSections", aSectionsWithQ.length);
							oExecModel.setProperty("/inspectionStarted", true);
							oExecModel.setProperty("/title",
								oModel.getProperty("/Templates('" + sTemplateId + "')/Title") || oBundle.getText("defaultInspectionTitle"));
							oExecModel.setProperty("/busy", false);

							// Renderizar páginas de secciones
							this._buildSectionPages(aSectionsWithQ);
							this._updateProgress();
							this._updateSectionIndicator();
						}.bind(this),
						error: function () {
							oExecModel.setProperty("/busy", false);
						}
					});
				}.bind(this),
				error: function () {
					oExecModel.setProperty("/busy", false);
				}
			});
		},

		/**
		 * Construye las páginas de cada sección con sus controles
		 */
		_buildSectionPages: function (aSections) {
			var oNavContainer = this.byId("sectionNavContainer");
			oNavContainer.removeAllPages();
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			aSections.forEach(function (oSection) {
				var oPage = new Page({
					showHeader: false,
					enableScrolling: true
				});

				var oSectionBox = new VBox({ class: "sapUiSmallMargin" });

				// Header de sección
				oSectionBox.addItem(new Title({ text: oSection.Title, level: "H3", class: "sapUiSmallMarginBottom" }));
				if (oSection.Description) {
					oSectionBox.addItem(new Text({ text: oSection.Description, class: "sapUiSmallMarginBottom" }));
				}

				// Renderizar cada pregunta
				oSection.Questions.forEach(function (oQuestion) {
					var oQuestionBox = this._buildQuestionControl(oQuestion, oBundle);
					oSectionBox.addItem(oQuestionBox);
				}.bind(this));

				oPage.addContent(oSectionBox);
				oNavContainer.addPage(oPage);
			}.bind(this));

			// Mostrar primera página
			if (oNavContainer.getPages().length > 0) {
				oNavContainer.to(oNavContainer.getPages()[0]);
			}
		},

		/**
		 * Construye el control UI para una pregunta según su tipo
		 */
		_buildQuestionControl: function (oQuestion, oBundle) {
			var sQuestionId = oQuestion.QuestionId;

			// Contenedor de la pregunta
			var oContainer = new VBox({
				class: "sapCheckQuestionCard sapUiSmallMarginBottom"
			});

			// Header: si es HEADER, solo mostrar título
			if (oQuestion.QuestionType === "HEADER") {
				oContainer.addItem(new Title({ text: oQuestion.QuestionText, level: "H5" }));
				return oContainer;
			}

			// Label de pregunta
			var sLabelText = oQuestion.QuestionText;
			oContainer.addItem(new Label({
				text: sLabelText,
				required: oQuestion.IsRequired,
				design: "Bold"
			}));

			// Help text
			if (oQuestion.HelpText) {
				oContainer.addItem(new Text({
					text: oQuestion.HelpText,
					class: "sapUiTinyMarginBottom sapThemeLightText"
				}));
			}

			// Control según tipo
			var oControl;
			var that = this;

			switch (oQuestion.QuestionType) {
				case "YES_NO":
					oControl = new SegmentedButton({
						items: [
							new SegmentedButtonItem({ text: oBundle.getText("yes"), key: "YES" }),
							new SegmentedButtonItem({ text: oBundle.getText("no"), key: "NO" })
						],
						selectionChange: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getParameter("item").getKey());
						}
					});
					break;

				case "OK_NOK_NA":
					oControl = new SegmentedButton({
						items: [
							new SegmentedButtonItem({ text: oBundle.getText("ok"), key: "OK" }),
							new SegmentedButtonItem({ text: oBundle.getText("nok"), key: "NOK" }),
							new SegmentedButtonItem({ text: oBundle.getText("na"), key: "NA" })
						],
						selectionChange: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getParameter("item").getKey());
						}
					});
					break;

				case "TEXT":
					oControl = new Input({
						placeholder: oBundle.getText("placeholderAnswerLong"),
						width: "100%",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
					break;

				case "TEXTAREA":
					oControl = new TextArea({
						placeholder: oBundle.getText("placeholderAnswerLong"),
						rows: 3,
						width: "100%",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
					break;

				case "NUMBER":
					oControl = new Input({
						type: "Number",
						placeholder: "0",
						width: "200px",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
					break;

				case "SELECT":
					oControl = new Select({
						width: "100%",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getParameter("selectedItem").getKey());
						}
					});
					oControl.addItem(new Item({ key: "", text: oBundle.getText("selectOption") }));
					(oQuestion.Options || "").split("|").forEach(function (opt) {
						if (opt.trim()) {
							oControl.addItem(new Item({ key: opt.trim(), text: opt.trim() }));
						}
					});
					break;

				case "MULTI_SELECT":
					oControl = new MultiComboBox({
						width: "100%",
						selectionChange: function (oEvt) {
							var aSelected = oEvt.getSource().getSelectedKeys();
							that._setResponse(sQuestionId, aSelected.join("|"));
						}
					});
					(oQuestion.Options || "").split("|").forEach(function (opt) {
						if (opt.trim()) {
							oControl.addItem(new Item({ key: opt.trim(), text: opt.trim() }));
						}
					});
					break;

				case "RADIO":
					oControl = new RadioButtonGroup({
						columns: 1,
						select: function (oEvt) {
							var iIndex = oEvt.getParameter("selectedIndex");
							var sText = oEvt.getSource().getButtons()[iIndex].getText();
							that._setResponse(sQuestionId, sText);
						}
					});
					(oQuestion.Options || "").split("|").forEach(function (opt) {
						if (opt.trim()) {
							oControl.addButton(new RadioButton({ text: opt.trim() }));
						}
					});
					break;

				case "DATE":
					oControl = new DatePicker({
						width: "200px",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
					break;

				case "DATETIME":
					oControl = new DateTimePicker({
						width: "300px",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
					break;

				case "RATING":
					oControl = new RatingIndicator({
						maxValue: 5,
						value: 0,
						change: function (oEvt) {
							that._setResponse(sQuestionId, String(oEvt.getSource().getValue()));
						}
					});
					break;

				case "PHOTO":
					oControl = new Button({
						text: oBundle.getText("execTakePhoto"),
						icon: "sap-icon://camera",
						press: function () {
							that._capturePhoto(sQuestionId);
						}
					});
					break;

				case "SIGNATURE":
					oControl = new Button({
						text: oBundle.getText("execSign"),
						icon: "sap-icon://signature",
						press: function () {
							that._captureSignature(sQuestionId);
						}
					});
					break;

				case "GPS":
					oControl = new Button({
						text: oBundle.getText("execCaptureLocation"),
						icon: "sap-icon://map",
						press: function () {
							that._captureGPS(sQuestionId);
						}
					});
					break;

				case "BARCODE":
					oControl = new Button({
						text: oBundle.getText("execScanBarcode"),
						icon: "sap-icon://bar-code",
						press: function () {
							that._setResponse(sQuestionId, "BARCODE-" + Date.now().toString().slice(-8));
							MessageToast.show(oBundle.getText("msgBarcodeScanned"));
						}
					});
					break;

				default:
					oControl = new Input({
						placeholder: oBundle.getText("placeholderAnswer"),
						width: "100%",
						change: function (oEvt) {
							that._setResponse(sQuestionId, oEvt.getSource().getValue());
						}
					});
			}

			oContainer.addItem(oControl);

			// Botón agregar observación
			var oObsLink = new Link({
				text: oBundle.getText("execAddObservation"),
				press: function () {
					var oTextArea = new TextArea({
						placeholder: oBundle.getText("execObservationPlaceholder"),
						rows: 2,
						width: "100%",
						change: function (oEvt) {
							that._setObservation(sQuestionId, oEvt.getSource().getValue());
						}
					});
					oContainer.addItem(oTextArea);
					oObsLink.setVisible(false);
				}
			});
			oContainer.addItem(oObsLink);

			return oContainer;
		},

		/**
		 * Guarda respuesta en el modelo
		 */
		_setResponse: function (sQuestionId, sValue) {
			var oExecModel = this.getView().getModel("exec");
			var oResponses = oExecModel.getProperty("/responses");
			if (!oResponses[sQuestionId]) {
				oResponses[sQuestionId] = {};
			}
			oResponses[sQuestionId].value = sValue;
			oResponses[sQuestionId].timestamp = new Date();
			oExecModel.setProperty("/responses", oResponses);
			this._updateProgress();
		},

		/**
		 * Guarda observación
		 */
		_setObservation: function (sQuestionId, sObservation) {
			var oExecModel = this.getView().getModel("exec");
			var oResponses = oExecModel.getProperty("/responses");
			if (!oResponses[sQuestionId]) {
				oResponses[sQuestionId] = {};
			}
			oResponses[sQuestionId].observation = sObservation;
			oExecModel.setProperty("/responses", oResponses);
		},

		/**
		 * Simula captura de foto
		 */
		_capturePhoto: function (sQuestionId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			// En producción usaría navigator.mediaDevices.getUserMedia o input file
			this._setResponse(sQuestionId, "photo_" + Date.now() + ".jpg");
			MessageToast.show(oBundle.getText("msgPhotoCaptured"));
		},

		/**
		 * Simula captura de firma
		 */
		_captureSignature: function (sQuestionId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			this._setResponse(sQuestionId, "signature_" + Date.now() + ".png");
			MessageToast.show(oBundle.getText("msgSignatureCaptured"));
		},

		/**
		 * Captura GPS
		 */
		_captureGPS: function (sQuestionId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			if (navigator.geolocation) {
				navigator.geolocation.getCurrentPosition(
					function (pos) {
						this._setResponse(sQuestionId, pos.coords.latitude + "," + pos.coords.longitude);
						MessageToast.show(oBundle.getText("msgLocationCaptured"));
					}.bind(this),
					function () {
						// Simulamos coordenadas de Santiago
						this._setResponse(sQuestionId, "-33.4489,-70.6693");
						MessageToast.show(oBundle.getText("msgLocationCapturedSim"));
					}.bind(this)
				);
			} else {
				this._setResponse(sQuestionId, "-33.4489,-70.6693");
				MessageToast.show(oBundle.getText("msgLocationCapturedSim"));
			}
		},

		/**
		 * Actualiza barra de progreso
		 */
		_updateProgress: function () {
			var oExecModel = this.getView().getModel("exec");
			var aSections = oExecModel.getProperty("/sections");
			var oResponses = oExecModel.getProperty("/responses");

			// Contar preguntas obligatorias totales y respondidas
			var iTotalRequired = 0;
			var iAnswered = 0;

			aSections.forEach(function (s) {
				s.Questions.forEach(function (q) {
					if (q.QuestionType !== "HEADER") {
						if (q.IsRequired) {
							iTotalRequired++;
						}
						if (oResponses[q.QuestionId] && oResponses[q.QuestionId].value) {
							iAnswered++;
						}
					}
				});
			});

			var iPercent = iTotalRequired > 0 ? Math.round(iAnswered / iTotalRequired * 100) : 0;
			if (iPercent > 100) { iPercent = 100; }

			oExecModel.setProperty("/progressValue", iPercent);
			oExecModel.setProperty("/progressPercent", iPercent + "%");
			oExecModel.setProperty("/progressText",
				iAnswered + " " + this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("of") + " " + iTotalRequired);
		},

		/**
		 * Actualiza indicador de sección
		 */
		_updateSectionIndicator: function () {
			var oExecModel = this.getView().getModel("exec");
			var iCurrent = oExecModel.getProperty("/currentSectionIndex");
			var iTotal = oExecModel.getProperty("/totalSections");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			oExecModel.setProperty("/sectionIndicator", oBundle.getText("execSection", [iCurrent + 1, iTotal]));
			oExecModel.setProperty("/isLastSection", iCurrent === iTotal - 1);
		},

		/**
		 * Navegar a sección anterior
		 */
		onPreviousSection: function () {
			var oExecModel = this.getView().getModel("exec");
			var iCurrent = oExecModel.getProperty("/currentSectionIndex");
			if (iCurrent > 0) {
				oExecModel.setProperty("/currentSectionIndex", iCurrent - 1);
				var oNavContainer = this.byId("sectionNavContainer");
				oNavContainer.back();
				this._updateSectionIndicator();
			}
		},

		/**
		 * Navegar a sección siguiente
		 */
		onNextSection: function () {
			var oExecModel = this.getView().getModel("exec");
			var iCurrent = oExecModel.getProperty("/currentSectionIndex");
			var iTotal = oExecModel.getProperty("/totalSections");
			if (iCurrent < iTotal - 1) {
				oExecModel.setProperty("/currentSectionIndex", iCurrent + 1);
				var oNavContainer = this.byId("sectionNavContainer");
				oNavContainer.to(oNavContainer.getPages()[iCurrent + 1]);
				this._updateSectionIndicator();
			}
		},

		/**
		 * Guardar borrador
		 */
		onSaveDraft: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			MessageToast.show(oBundle.getText("execDraftSaved"));
		},

		/**
		 * Completar inspección
		 */
		onCompleteInspection: function () {
			var oExecModel = this.getView().getModel("exec");
			var aSections = oExecModel.getProperty("/sections");
			var oResponses = oExecModel.getProperty("/responses");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			// Validar preguntas obligatorias
			var aMissing = [];
			aSections.forEach(function (s) {
				s.Questions.forEach(function (q) {
					if (q.IsRequired && q.QuestionType !== "HEADER") {
						if (!oResponses[q.QuestionId] || !oResponses[q.QuestionId].value) {
							aMissing.push(q.QuestionText);
						}
					}
				});
			});

			if (aMissing.length > 0) {
				MessageBox.warning(
					oBundle.getText("msgMissingRequired", [aMissing.length]) + "\n\n• " +
					aMissing.slice(0, 5).join("\n• ") +
					(aMissing.length > 5 ? "\n• " + oBundle.getText("msgAndMore", [aMissing.length - 5]) : "")
				);
				return;
			}

			MessageBox.confirm(oBundle.getText("execConfirmComplete"), {
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						this._calculateScoreAndComplete();
					}
				}.bind(this)
			});
		},

		/**
		 * Calcula score y completa la inspección
		 */
		_calculateScoreAndComplete: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oExecModel = this.getView().getModel("exec");
			var aSections = oExecModel.getProperty("/sections");
			var oResponses = oExecModel.getProperty("/responses");

			// Calcular score
			var iTotalWeight = 0;
			var iEarnedScore = 0;

			aSections.forEach(function (s) {
				s.Questions.forEach(function (q) {
					if (q.ScoreWeight > 0) {
						iTotalWeight += q.ScoreWeight;
						var oResp = oResponses[q.QuestionId];
						if (oResp && oResp.value) {
							if (q.CorrectAnswer && oResp.value === q.CorrectAnswer) {
								iEarnedScore += q.ScoreWeight;
							} else if (q.QuestionType === "RATING") {
								// Para rating, el score es proporcional al valor
								var fRatio = parseInt(oResp.value) / 5;
								iEarnedScore += Math.round(q.ScoreWeight * fRatio);
							}
						}
					}
				});
			});

			var fScorePercent = iTotalWeight > 0 ? Math.round(iEarnedScore / iTotalWeight * 1000) / 10 : 100;
			var sResult = fScorePercent >= 80 ? "PASS" : "FAIL";

			// Mostrar resultado
			var sMessage = oBundle.getText("msgInspectionCompleted") + "\n\n" +
				oBundle.getText("msgScoreLine", [fScorePercent.toFixed(1)]) + "\n" +
				oBundle.getText("msgResultLine", [sResult === "PASS" ? oBundle.getText("resultPassedLabel") : oBundle.getText("resultFailedLabel")]);

			var sIcon = sResult === "PASS" ? MessageBox.Icon.SUCCESS : MessageBox.Icon.ERROR;

			MessageBox.show(sMessage, {
				icon: sIcon,
				title: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("execCompleted"),
				actions: [MessageBox.Action.OK],
				onClose: function () {
					// Navegar al review
					var sChecklistId = oExecModel.getProperty("/checklistId");
					this.getOwnerComponent().getRouter().navTo("checklistReview", {
						checklistId: sChecklistId || "CHK-2026-000001"
					});
				}.bind(this)
			});
		},

		onTemplateSelect: function () {
			// Template seleccionado, no acción adicional necesaria
		},

		onNavBack: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oExecModel = this.getView().getModel("exec");
			if (oExecModel.getProperty("/inspectionStarted")) {
				MessageBox.confirm(oBundle.getText("msgConfirmLeave"), {
					onClose: function (sAction) {
						if (sAction === MessageBox.Action.OK) {
							this.getOwnerComponent().getRouter().navTo("home");
						}
					}.bind(this)
				});
			} else {
				this.getOwnerComponent().getRouter().navTo("home");
			}
		}
	});
});
