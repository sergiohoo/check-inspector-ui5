sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, Filter, MessageBox, MessageToast, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.ChecklistReview", {
		formatter: formatter,

		onInit: function () {
			var oReviewModel = new JSONModel({
				busy: false,
				checklist: {},
				groupedResponses: [],
				showApproval: false,
				approvalMessage: "",
				approvalMessageType: "Information"
			});
			oReviewModel.setSizeLimit(500);
			this.getView().setModel(oReviewModel, "review");

			this.getOwnerComponent().getRouter()
				.getRoute("checklistReview")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function (oEvent) {
			var sChecklistId = oEvent.getParameter("arguments").checklistId;
			this._loadChecklist(sChecklistId);
		},

		/**
		 * Carga los datos del checklist y sus respuestas
		 */
		_loadChecklist: function (sChecklistId) {
			var oModel = this.getOwnerComponent().getModel();
			var oReviewModel = this.getView().getModel("review");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			oReviewModel.setProperty("/busy", true);

			oModel.read("/Checklists('" + sChecklistId + "')", {
				success: function (oChecklist) {
					// Enriquecer datos
					oChecklist.statusText = formatter.checklistStatusText.call(this, oChecklist.Status);
					oChecklist.statusState = formatter.checklistStatusState(oChecklist.Status);
					oChecklist.statusIcon = formatter.checklistStatusIcon(oChecklist.Status);
					oChecklist.resultText = formatter.resultText.call(this, oChecklist.Result);
					oChecklist.resultState = formatter.resultState(oChecklist.Result);
					oChecklist.resultIcon = formatter.resultIcon(oChecklist.Result);
					oChecklist.dateText = oChecklist.StartedAt ? formatter.dateTime(oChecklist.StartedAt) : "";

					oReviewModel.setProperty("/checklist", oChecklist);

					// Determinar si mostrar aprobación
					var bShowApproval = oChecklist.Status === "COMPLETED" ||
						oChecklist.Status === "APPROVED" ||
						oChecklist.Status === "REJECTED";
					oReviewModel.setProperty("/showApproval", bShowApproval);

					if (oChecklist.Status === "APPROVED") {
						oReviewModel.setProperty("/approvalMessage",
							oBundle.getText("reviewApprovedBy") + ": " + (oChecklist.ApprovedBy || "Supervisor"));
						oReviewModel.setProperty("/approvalMessageType", "Success");
					} else if (oChecklist.Status === "REJECTED") {
						oReviewModel.setProperty("/approvalMessage", oBundle.getText("reviewRejected"));
						oReviewModel.setProperty("/approvalMessageType", "Error");
					}

					// Cargar respuestas
					this._loadResponses(sChecklistId);
				}.bind(this),
				error: function () {
					oReviewModel.setProperty("/busy", false);
					MessageBox.error(oBundle.getText("msgReviewLoadError"));
				}
			});
		},

		/**
		 * Carga respuestas y las agrupa por sección
		 */
		_loadResponses: function (sChecklistId) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oReviewModel = this.getView().getModel("review");
			var oChecklist = oReviewModel.getProperty("/checklist");

			oModel.read("/ChecklistResponses", {
				filters: [new Filter("ChecklistId", "EQ", sChecklistId)],
				success: function (oData) {
					var aResponses = oData.results;

					// Agrupar por sección
					var mBySectionId = {};
					aResponses.forEach(function (r) {
						var sSectionId = r.SectionId || "unknown";
						if (!mBySectionId[sSectionId]) {
							mBySectionId[sSectionId] = [];
						}

						// Enriquecer respuesta
						r.displayValue = this._formatResponseValue(r);
						r.valueState = this._getValueState(r);
						r.numericVal = r.NumericValue ? parseFloat(r.NumericValue) : 0;
						r.isCompliant = r.IsCompliant;

						mBySectionId[sSectionId].push(r);
					}.bind(this));

					// Si tenemos secciones de la plantilla, usarlas para títulos
					oModel.read("/TemplateSections", {
						filters: [new Filter("TemplateId", "EQ", oChecklist.TemplateId)],
						success: function (oSections) {
							var aGrouped = [];
							var aSections = oSections.results.sort(function (a, b) {
								return a.SortOrder - b.SortOrder;
							});

							aSections.forEach(function (sec) {
								if (mBySectionId[sec.SectionId]) {
									aGrouped.push({
										sectionTitle: sec.Title,
										responses: mBySectionId[sec.SectionId]
									});
								}
							});

							// Agregar respuestas sin sección conocida
							if (mBySectionId["unknown"]) {
								aGrouped.push({
									sectionTitle: oBundle.getText("reviewOtherResponses"),
									responses: mBySectionId["unknown"]
								});
							}

							// Si no hay secciones, crear una genérica
							if (aGrouped.length === 0 && aResponses.length > 0) {
								aGrouped.push({
									sectionTitle: oBundle.getText("reviewResponses"),
									responses: aResponses
								});
							}

							oReviewModel.setProperty("/groupedResponses", aGrouped);
							oReviewModel.setProperty("/busy", false);
						},
						error: function () {
							// Fallback: una sola sección
							oReviewModel.setProperty("/groupedResponses", [{
								sectionTitle: oBundle.getText("reviewResponses"),
								responses: aResponses
							}]);
							oReviewModel.setProperty("/busy", false);
						}
					});
				}.bind(this),
				error: function () {
					oReviewModel.setProperty("/busy", false);
				}
			});
		},

		/**
		 * Formatea el valor de respuesta para display
		 */
		_formatResponseValue: function (oResponse) {
			switch (oResponse.QuestionType) {
				case "OK_NOK_NA":
				case "YES_NO":
					return oResponse.Value;
				case "RATING":
					return oResponse.Value + " / 5";
				case "NUMBER":
					return oResponse.NumericValue ? String(oResponse.NumericValue) : oResponse.Value;
				default:
					return oResponse.Value || "-";
			}
		},

		/**
		 * Determina estado visual del valor
		 */
		_getValueState: function (oResponse) {
			if (oResponse.QuestionType === "OK_NOK_NA") {
				switch (oResponse.Value) {
					case "OK": return "Success";
					case "NOK": return "Error";
					case "N/A": return "None";
					default: return "None";
				}
			}
			if (oResponse.QuestionType === "YES_NO") {
				if (oResponse.IsCompliant === true) { return "Success"; }
				if (oResponse.IsCompliant === false) { return "Error"; }
			}
			return "None";
		},

		/**
		 * Aprobar inspección
		 */
		onApprove: function () {
			var oReviewModel = this.getView().getModel("review");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			MessageBox.confirm(oBundle.getText("msgConfirmApprove"), {
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						oReviewModel.setProperty("/checklist/Status", "APPROVED");
						oReviewModel.setProperty("/checklist/ApprovedBy", "SUP01");
						oReviewModel.setProperty("/checklist/statusText", oBundle.getText("statusApproved"));
						oReviewModel.setProperty("/checklist/statusState", "Success");
						oReviewModel.setProperty("/approvalMessage", oBundle.getText("reviewApprovedBy") + ": Riley Carter");
						oReviewModel.setProperty("/approvalMessageType", "Success");
						MessageToast.show(oBundle.getText("reviewApproved"));
					}
				}
			});
		},

		/**
		 * Rechazar inspección
		 */
		onReject: function () {
			var oReviewModel = this.getView().getModel("review");
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			// Dialog con motivo de rechazo
			var oTextArea = new sap.m.TextArea({
				width: "100%",
				rows: 3,
				placeholder: oBundle.getText("reviewRejectReasonPlaceholder")
			});

			var oDialog = new sap.m.Dialog({
				title: oBundle.getText("reviewReject"),
				content: [
					new sap.m.VBox({
						class: "sapUiSmallMargin",
						items: [
							new sap.m.Label({ text: oBundle.getText("reviewRejectReason"), required: true }),
							oTextArea
						]
					})
				],
				beginButton: new sap.m.Button({
					text: oBundle.getText("reviewReject"),
					type: "Reject",
					press: function () {
						var sReason = oTextArea.getValue();
						if (!sReason) {
							MessageBox.warning(oBundle.getText("msgRejectReasonRequired"));
							return;
						}
						oReviewModel.setProperty("/checklist/Status", "REJECTED");
						oReviewModel.setProperty("/checklist/statusText", oBundle.getText("statusRejected"));
						oReviewModel.setProperty("/checklist/statusState", "Error");
						oReviewModel.setProperty("/approvalMessage", oBundle.getText("reviewRejected") + ": " + sReason);
						oReviewModel.setProperty("/approvalMessageType", "Error");
						MessageToast.show(oBundle.getText("reviewRejected"));
						oDialog.close();
					}
				}),
				endButton: new sap.m.Button({
					text: oBundle.getText("cancel"),
					press: function () { oDialog.close(); }
				}),
				afterClose: function () { oDialog.destroy(); }
			});

			oDialog.open();
		},

		/**
		 * Abre imagen en lightbox al hacer click
		 */
		onImagePress: function (oEvent) {
			var sSrc = oEvent.getSource().getSrc();
			var sAlt = oEvent.getSource().getAlt();

			var oImage = new sap.m.Image({
				src: sSrc,
				width: "100%",
				densityAware: false
			});

			var oDialog = new sap.m.Dialog({
				title: sAlt,
				contentWidth: "90%",
				contentHeight: "80%",
				verticalScrolling: true,
				horizontalScrolling: true,
				content: oImage,
				endButton: new sap.m.Button({
					text: this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("close"),
					press: function () { oDialog.close(); }
				}),
				afterClose: function () { oDialog.destroy(); }
			});

			oDialog.open();
		},

		onNavBack: function () {
			this.getOwnerComponent().getRouter().navTo("checklistHistory");
		}
	});
});
