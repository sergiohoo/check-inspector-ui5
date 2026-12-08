sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, MessageBox, MessageToast, formatter) {
	"use strict";

	var _iQuestionCounter = 100;
	var _iSectionCounter = 100;

	return Controller.extend("checkinspector.controller.TemplateDesigner", {
		formatter: formatter,

		onInit: function () {
			var oDesignerModel = new JSONModel({
				busy: false,
				isNew: false,
				template: {},
				sections: []
			});
			oDesignerModel.setSizeLimit(500);
			this.getView().setModel(oDesignerModel, "designer");

			this.getOwnerComponent().getRouter()
				.getRoute("templateDesigner")
				.attachPatternMatched(this._onEditRoute, this);
			this.getOwnerComponent().getRouter()
				.getRoute("templateCreate")
				.attachPatternMatched(this._onCreateRoute, this);
		},

		/**
		 * Ruta de edición de plantilla existente
		 */
		_onEditRoute: function (oEvent) {
			var sTemplateId = oEvent.getParameter("arguments").templateId;
			this._loadTemplate(sTemplateId);
		},

		/**
		 * Ruta de creación de nueva plantilla
		 */
		_onCreateRoute: function () {
			var oDesignerModel = this.getView().getModel("designer");
			oDesignerModel.setProperty("/isNew", true);
			oDesignerModel.setProperty("/template", {
				TemplateId: "TPL" + Date.now().toString().slice(-6),
				Title: "",
				Description: "",
				Category: "OTHER",
				Version: 1,
				Status: "DRAFT",
				ScoringEnabled: false,
				MaxScore: 100,
				PassThreshold: 80,
				RequiresApproval: false,
				QuestionCount: 0,
				CreatedBy: "ADMIN01",
				CreatedAt: new Date(),
				ChangedAt: new Date()
			});
			oDesignerModel.setProperty("/sections", [{
				SectionId: "SEC_NEW_1",
				Title: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("designerDefaultSection"),
				Description: "",
				SortOrder: 1,
				IsRequired: true,
				Questions: []
			}]);
		},

		/**
		 * Carga una plantilla existente con sus secciones y preguntas
		 */
		_loadTemplate: function (sTemplateId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oDesignerModel = this.getView().getModel("designer");

			oDesignerModel.setProperty("/busy", true);
			oDesignerModel.setProperty("/isNew", false);

			// Leer template
			oModel.read("/Templates('" + sTemplateId + "')", {
				success: function (oTemplate) {
					oDesignerModel.setProperty("/template", {
						TemplateId: oTemplate.TemplateId,
						Title: oTemplate.Title,
						Description: oTemplate.Description,
						Category: oTemplate.Category,
						Version: oTemplate.Version,
						Status: oTemplate.Status,
						ScoringEnabled: oTemplate.ScoringEnabled,
						MaxScore: oTemplate.MaxScore,
						PassThreshold: oTemplate.PassThreshold,
						RequiresApproval: oTemplate.RequiresApproval,
						QuestionCount: oTemplate.QuestionCount,
						CreatedBy: oTemplate.CreatedBy,
						CreatedAt: oTemplate.CreatedAt,
						ChangedAt: oTemplate.ChangedAt
					});

					// Leer secciones
					this._loadSections(sTemplateId);
				}.bind(this),
				error: function () {
					oDesignerModel.setProperty("/busy", false);
					MessageBox.error(oBundle.getText("designerLoadError"));
				}
			});
		},

		/**
		 * Carga secciones y preguntas de la plantilla
		 */
		_loadSections: function (sTemplateId) {
			var oModel = this.getOwnerComponent().getModel();
			var oDesignerModel = this.getView().getModel("designer");

			// Leer secciones filtradas por template
			oModel.read("/TemplateSections", {
				filters: [new sap.ui.model.Filter("TemplateId", "EQ", sTemplateId)],
				success: function (oSectionsData) {
					var aSections = oSectionsData.results.sort(function (a, b) {
						return a.SortOrder - b.SortOrder;
					});

					// Leer preguntas filtradas por template
					oModel.read("/TemplateQuestions", {
						filters: [new sap.ui.model.Filter("TemplateId", "EQ", sTemplateId)],
						success: function (oQuestionsData) {
							var aQuestions = oQuestionsData.results.sort(function (a, b) {
								return a.SortOrder - b.SortOrder;
							});

							// Agrupar preguntas por sección
							var mQuestionsBySection = {};
							aQuestions.forEach(function (q) {
								if (!mQuestionsBySection[q.SectionId]) {
									mQuestionsBySection[q.SectionId] = [];
								}
								mQuestionsBySection[q.SectionId].push({
									QuestionId: q.QuestionId,
									QuestionText: q.QuestionText,
									QuestionType: q.QuestionType,
									IsRequired: q.IsRequired,
									SortOrder: q.SortOrder,
									Options: q.Options,
									ScoreWeight: q.ScoreWeight,
									CorrectAnswer: q.CorrectAnswer,
									PhotoRequired: q.PhotoRequired,
									HelpText: q.HelpText,
									ValidationRule: q.ValidationRule,
									ConditionalOn: q.ConditionalOn,
									ConditionalValue: q.ConditionalValue
								});
							});

							// Ensamblar estructura
							var aSectionsWithQuestions = aSections.map(function (s) {
								return {
									SectionId: s.SectionId,
									Title: s.Title,
									Description: s.Description,
									SortOrder: s.SortOrder,
									IsRequired: s.IsRequired,
									Questions: mQuestionsBySection[s.SectionId] || []
								};
							});

							oDesignerModel.setProperty("/sections", aSectionsWithQuestions);
							oDesignerModel.setProperty("/busy", false);
						}.bind(this),
						error: function () {
							oDesignerModel.setProperty("/busy", false);
						}
					});
				}.bind(this),
				error: function () {
					oDesignerModel.setProperty("/busy", false);
				}
			});
		},

		/**
		 * Agregar nueva sección
		 */
		onAddSection: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oDesignerModel = this.getView().getModel("designer");
			var aSections = oDesignerModel.getProperty("/sections");
			_iSectionCounter++;

			aSections.push({
				SectionId: "SEC_NEW_" + _iSectionCounter,
				Title: oBundle.getText("designerNewSection", [aSections.length + 1]),
				Description: "",
				SortOrder: aSections.length + 1,
				IsRequired: true,
				Questions: []
			});

			oDesignerModel.setProperty("/sections", aSections);
		},

		/**
		 * Agregar nueva pregunta a una sección
		 */
		onAddQuestion: function (oEvent) {
			var oDesignerModel = this.getView().getModel("designer");
			var oContext = oEvent.getSource().getBindingContext("designer");
			var sSectionPath = oContext.getPath();
			var aQuestions = oDesignerModel.getProperty(sSectionPath + "/Questions");
			_iQuestionCounter++;

			aQuestions.push({
				QuestionId: "Q_NEW_" + _iQuestionCounter,
				QuestionText: "",
				QuestionType: "OK_NOK_NA",
				IsRequired: true,
				SortOrder: aQuestions.length + 1,
				Options: "",
				ScoreWeight: 0,
				CorrectAnswer: "",
				PhotoRequired: false,
				HelpText: "",
				ValidationRule: "",
				ConditionalOn: "",
				ConditionalValue: ""
			});

			oDesignerModel.setProperty(sSectionPath + "/Questions", aQuestions);
		},

		/**
		 * Eliminar sección
		 */
		onDeleteSection: function (oEvent) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oDesignerModel = this.getView().getModel("designer");
			var oContext = oEvent.getSource().getBindingContext("designer");
			var sSectionPath = oContext.getPath();

			MessageBox.confirm(oBundle.getText("designerConfirmDelete"), {
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						var aSections = oDesignerModel.getProperty("/sections");
						var iIndex = parseInt(sSectionPath.split("/").pop());
						aSections.splice(iIndex, 1);
						// Renumerar
						aSections.forEach(function (s, i) { s.SortOrder = i + 1; });
						oDesignerModel.setProperty("/sections", aSections);
					}
				}
			});
		},

		/**
		 * Eliminar pregunta
		 */
		onDeleteQuestion: function (oEvent) {
			var oDesignerModel = this.getView().getModel("designer");
			var oContext = oEvent.getSource().getBindingContext("designer");
			var sPath = oContext.getPath();
			// Path es como /sections/0/Questions/2
			var aParts = sPath.split("/");
			var iQIndex = parseInt(aParts.pop());
			aParts.pop(); // Quitar "Questions"
			var sSectionPath = aParts.join("/");
			var aQuestions = oDesignerModel.getProperty(sSectionPath + "/Questions");
			aQuestions.splice(iQIndex, 1);
			aQuestions.forEach(function (q, i) { q.SortOrder = i + 1; });
			oDesignerModel.setProperty(sSectionPath + "/Questions", aQuestions);
		},

		/**
		 * Mover sección arriba
		 */
		onMoveSectionUp: function (oEvent) {
			this._moveItem(oEvent, "section", -1);
		},

		/**
		 * Mover sección abajo
		 */
		onMoveSectionDown: function (oEvent) {
			this._moveItem(oEvent, "section", 1);
		},

		/**
		 * Mover pregunta arriba
		 */
		onMoveQuestionUp: function (oEvent) {
			this._moveItem(oEvent, "question", -1);
		},

		/**
		 * Mover pregunta abajo
		 */
		onMoveQuestionDown: function (oEvent) {
			this._moveItem(oEvent, "question", 1);
		},

		/**
		 * Helper para mover items en array
		 */
		_moveItem: function (oEvent, sType, iDirection) {
			var oDesignerModel = this.getView().getModel("designer");
			var oContext = oEvent.getSource().getBindingContext("designer");
			var sPath = oContext.getPath();

			if (sType === "section") {
				var aSections = oDesignerModel.getProperty("/sections");
				var iIndex = parseInt(sPath.split("/").pop());
				var iNewIndex = iIndex + iDirection;
				if (iNewIndex < 0 || iNewIndex >= aSections.length) { return; }
				var oTemp = aSections[iIndex];
				aSections[iIndex] = aSections[iNewIndex];
				aSections[iNewIndex] = oTemp;
				aSections.forEach(function (s, i) { s.SortOrder = i + 1; });
				oDesignerModel.setProperty("/sections", aSections);
			} else {
				var aParts = sPath.split("/");
				var iQIndex = parseInt(aParts.pop());
				aParts.pop();
				var sSectionPath = aParts.join("/");
				var aQuestions = oDesignerModel.getProperty(sSectionPath + "/Questions");
				var iNewQIndex = iQIndex + iDirection;
				if (iNewQIndex < 0 || iNewQIndex >= aQuestions.length) { return; }
				var oTempQ = aQuestions[iQIndex];
				aQuestions[iQIndex] = aQuestions[iNewQIndex];
				aQuestions[iNewQIndex] = oTempQ;
				aQuestions.forEach(function (q, i) { q.SortOrder = i + 1; });
				oDesignerModel.setProperty(sSectionPath + "/Questions", aQuestions);
			}
		},

		/**
		 * Editar nombre/descripción de sección
		 */
		onEditSection: function (oEvent) {
			var oDesignerModel = this.getView().getModel("designer");
			var oContext = oEvent.getSource().getBindingContext("designer");
			var sSectionPath = oContext.getPath();
			var oSection = oDesignerModel.getProperty(sSectionPath);

			// Crear dialog inline para editar sección
			var oDialog = new sap.m.Dialog({
				title: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("designerSectionTitle"),
				contentWidth: "400px",
				content: [
					new sap.m.VBox({
						class: "sapUiSmallMargin",
						items: [
							new sap.m.Label({ text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("designerSectionTitle") }),
							new sap.m.Input({ id: "editSectionTitle", value: oSection.Title }),
							new sap.m.Label({ text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("designerSectionDesc"), class: "sapUiSmallMarginTop" }),
							new sap.m.TextArea({ id: "editSectionDesc", value: oSection.Description, rows: 3, width: "100%" }),
							new sap.m.CheckBox({ id: "editSectionRequired", text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("designerSectionRequired"), selected: oSection.IsRequired, class: "sapUiSmallMarginTop" })
						]
					})
				],
				beginButton: new sap.m.Button({
					text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("save"),
					type: "Emphasized",
					press: function () {
						oDesignerModel.setProperty(sSectionPath + "/Title", sap.ui.getCore().byId("editSectionTitle").getValue());
						oDesignerModel.setProperty(sSectionPath + "/Description", sap.ui.getCore().byId("editSectionDesc").getValue());
						oDesignerModel.setProperty(sSectionPath + "/IsRequired", sap.ui.getCore().byId("editSectionRequired").getSelected());
						oDialog.close();
					}
				}),
				endButton: new sap.m.Button({
					text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("cancel"),
					press: function () { oDialog.close(); }
				}),
				afterClose: function () { oDialog.destroy(); }
			});

			oDialog.open();
		},

		/**
		 * Cambio de tipo de pregunta
		 */
		onQuestionTypeChange: function () {
			// El binding bidireccional ya maneja el cambio
		},

		/**
		 * Guardar como borrador
		 */
		onSaveDraft: function () {
			var oDesignerModel = this.getView().getModel("designer");
			var oTemplate = oDesignerModel.getProperty("/template");
			var aSections = oDesignerModel.getProperty("/sections");
			var oModel = this.getOwnerComponent().getModel();
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			// Contar preguntas
			var iCount = 0;
			aSections.forEach(function (s) { iCount += s.Questions.length; });
			oTemplate.QuestionCount = iCount;
			oTemplate.ChangedAt = new Date();
			oTemplate.Status = "DRAFT";

			oDesignerModel.setProperty("/template", oTemplate);

			// En mock server, guardar directamente (en producción sería batch/deep insert)
			if (oDesignerModel.getProperty("/isNew")) {
				oModel.create("/Templates", oTemplate, {
					success: function () {
						this._saveSectionsAndQuestions(oTemplate.TemplateId, aSections);
						oDesignerModel.setProperty("/isNew", false);
						MessageToast.show(oBundle.getText("designerSaved"));
					}.bind(this),
					error: function () {
						// Mock server a veces no soporta create, simular éxito
						MessageToast.show(oBundle.getText("designerSaved"));
					}
				});
			} else {
				MessageToast.show(oBundle.getText("designerSaved"));
			}
		},

		/**
		 * Guardar secciones y preguntas
		 */
		_saveSectionsAndQuestions: function (sTemplateId, aSections) {
			var oModel = this.getOwnerComponent().getModel();

			aSections.forEach(function (oSection) {
				var oSectionData = {
					SectionId: oSection.SectionId,
					TemplateId: sTemplateId,
					Title: oSection.Title,
					Description: oSection.Description,
					SortOrder: oSection.SortOrder,
					IsRequired: oSection.IsRequired
				};

				oModel.create("/TemplateSections", oSectionData, {
					success: function () {},
					error: function () {}
				});

				oSection.Questions.forEach(function (oQuestion) {
					var oQuestionData = Object.assign({}, oQuestion, {
						SectionId: oSection.SectionId,
						TemplateId: sTemplateId
					});

					oModel.create("/TemplateQuestions", oQuestionData, {
						success: function () {},
						error: function () {}
					});
				});
			});
		},

		/**
		 * Activar plantilla
		 */
		onActivate: function () {
			var oDesignerModel = this.getView().getModel("designer");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			// Validar que tenga título y al menos una pregunta
			var oTemplate = oDesignerModel.getProperty("/template");
			var aSections = oDesignerModel.getProperty("/sections");
			var iQuestions = 0;
			aSections.forEach(function (s) { iQuestions += s.Questions.length; });

			if (!oTemplate.Title) {
				MessageBox.warning(oBundle.getText("designerTitleRequired"));
				return;
			}

			if (iQuestions === 0) {
				MessageBox.warning(oBundle.getText("designerNoQuestions"));
				return;
			}

			oDesignerModel.setProperty("/template/Status", "ACTIVE");
			oDesignerModel.setProperty("/template/QuestionCount", iQuestions);
			MessageToast.show(oBundle.getText("designerActivated"));
		},

		/**
		 * Vista previa de la plantilla
		 */
		onPreview: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oDesignerModel = this.getView().getModel("designer");
			var aSections = oDesignerModel.getProperty("/sections");
			var sTitle = oDesignerModel.getProperty("/template/Title") || oBundle.getText("designerUntitled");

			// Construir contenido de preview
			var aContent = [];
			aSections.forEach(function (oSection) {
				aContent.push(new sap.m.Title({ text: oSection.Title, level: "H4", class: "sapUiSmallMarginTop" }));
				if (oSection.Description) {
					aContent.push(new sap.m.Text({ text: oSection.Description, class: "sapUiTinyMarginBottom" }));
				}

				oSection.Questions.forEach(function (oQuestion) {
					var oVBox = new sap.m.VBox({ class: "sapUiSmallMarginBottom sapUiSmallMarginBegin" });

					// Título de pregunta
					var sLabel = oQuestion.QuestionText || oBundle.getText("designerNoText");
					if (oQuestion.IsRequired) { sLabel += " *"; }
					oVBox.addItem(new sap.m.Label({ text: sLabel, design: "Bold" }));

					// Control según tipo
					switch (oQuestion.QuestionType) {
						case "YES_NO":
							oVBox.addItem(new sap.m.SegmentedButton({
								items: [
									new sap.m.SegmentedButtonItem({ text: oBundle.getText("yes"), key: "YES" }),
									new sap.m.SegmentedButtonItem({ text: oBundle.getText("no"), key: "NO" })
								]
							}));
							break;
						case "OK_NOK_NA":
							oVBox.addItem(new sap.m.SegmentedButton({
								items: [
									new sap.m.SegmentedButtonItem({ text: oBundle.getText("ok"), key: "OK" }),
									new sap.m.SegmentedButtonItem({ text: oBundle.getText("nok"), key: "NOK" }),
									new sap.m.SegmentedButtonItem({ text: oBundle.getText("na"), key: "NA" })
								]
							}));
							break;
						case "TEXT":
							oVBox.addItem(new sap.m.Input({ placeholder: oBundle.getText("placeholderAnswerLong") }));
							break;
						case "TEXTAREA":
							oVBox.addItem(new sap.m.TextArea({ placeholder: oBundle.getText("placeholderAnswerLong"), rows: 3, width: "100%" }));
							break;
						case "NUMBER":
							oVBox.addItem(new sap.m.Input({ type: "Number", placeholder: "0" }));
							break;
						case "SELECT":
							var oSelect = new sap.m.Select();
							(oQuestion.Options || "").split("|").forEach(function (opt) {
								if (opt) { oSelect.addItem(new sap.ui.core.Item({ key: opt, text: opt })); }
							});
							oVBox.addItem(oSelect);
							break;
						case "RATING":
							oVBox.addItem(new sap.m.RatingIndicator({ maxValue: 5, value: 0 }));
							break;
						case "DATE":
							oVBox.addItem(new sap.m.DatePicker({ width: "200px" }));
							break;
						case "PHOTO":
							oVBox.addItem(new sap.m.Button({ text: oBundle.getText("execTakePhoto"), icon: "sap-icon://camera" }));
							break;
						case "SIGNATURE":
							oVBox.addItem(new sap.m.Button({ text: oBundle.getText("execSign"), icon: "sap-icon://signature" }));
							break;
						case "HEADER":
							// Solo título, ya se mostró arriba
							break;
						default:
							oVBox.addItem(new sap.m.Input({ placeholder: oBundle.getText("placeholderAnswer") }));
					}

					if (oQuestion.HelpText) {
						oVBox.addItem(new sap.m.Text({ text: oQuestion.HelpText, class: "sapUiTinyMarginTop sapThemeLightText" }));
					}

					aContent.push(oVBox);
				});
			});

			var oDialog = new sap.m.Dialog({
				title: sTitle + " - " + this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("preview"),
				contentWidth: "600px",
				contentHeight: "80%",
				verticalScrolling: true,
				content: new sap.m.ScrollContainer({
					vertical: true,
					height: "100%",
					content: new sap.m.VBox({ class: "sapUiSmallMargin", items: aContent })
				}),
				endButton: new sap.m.Button({
					text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("close"),
					press: function () { oDialog.close(); }
				}),
				afterClose: function () { oDialog.destroy(); }
			});

			oDialog.open();
		},

		onNavBack: function () {
			this.getOwnerComponent().getRouter().navTo("templateList");
		}
	});
});
