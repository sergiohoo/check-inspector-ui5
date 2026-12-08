sap.ui.define([
	"sap/ui/core/format/DateFormat"
], function (DateFormat) {
	"use strict";

	return {
		/**
		 * Retorna el estado semántico para el resultado de una inspección
		 */
		resultState: function (sResult) {
			switch (sResult) {
				case "PASS": return "Success";
				case "FAIL": return "Error";
				case "PENDING": return "Warning";
				default: return "None";
			}
		},

		/**
		 * Retorna el ícono para el resultado
		 */
		resultIcon: function (sResult) {
			switch (sResult) {
				case "PASS": return "sap-icon://accept";
				case "FAIL": return "sap-icon://decline";
				case "PENDING": return "sap-icon://pending";
				default: return "sap-icon://question-mark";
			}
		},

		/**
		 * Retorna texto legible para el resultado
		 */
		resultText: function (sResult) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			switch (sResult) {
				case "PASS": return oBundle.getText("resultPass");
				case "FAIL": return oBundle.getText("resultFail");
				case "PENDING": return oBundle.getText("resultPending");
				default: return sResult;
			}
		},

		/**
		 * Retorna el estado semántico del status del checklist
		 */
		checklistStatusState: function (sStatus) {
			switch (sStatus) {
				case "COMPLETED": return "Success";
				case "APPROVED": return "Success";
				case "IN_PROGRESS": return "Warning";
				case "DRAFT": return "Information";
				case "REJECTED": return "Error";
				default: return "None";
			}
		},

		/**
		 * Retorna ícono del status del checklist
		 */
		checklistStatusIcon: function (sStatus) {
			switch (sStatus) {
				case "COMPLETED": return "sap-icon://complete";
				case "APPROVED": return "sap-icon://accept";
				case "IN_PROGRESS": return "sap-icon://activity-2";
				case "DRAFT": return "sap-icon://edit";
				case "REJECTED": return "sap-icon://decline";
				default: return "sap-icon://question-mark";
			}
		},

		/**
		 * Retorna texto legible para el status del checklist
		 */
		checklistStatusText: function (sStatus) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			switch (sStatus) {
				case "COMPLETED": return oBundle.getText("statusCompleted");
				case "APPROVED": return oBundle.getText("statusApproved");
				case "IN_PROGRESS": return oBundle.getText("statusInProgress");
				case "DRAFT": return oBundle.getText("statusDraft");
				case "REJECTED": return oBundle.getText("statusRejected");
				default: return sStatus;
			}
		},

		/**
		 * Retorna el estado semántico del status de template
		 */
		templateStatusState: function (sStatus) {
			switch (sStatus) {
				case "ACTIVE": return "Success";
				case "DRAFT": return "Warning";
				case "ARCHIVED": return "None";
				default: return "None";
			}
		},

		/**
		 * Retorna texto del status de template
		 */
		templateStatusText: function (sStatus) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			switch (sStatus) {
				case "ACTIVE": return oBundle.getText("statusActive");
				case "DRAFT": return oBundle.getText("statusDraft");
				case "ARCHIVED": return oBundle.getText("statusArchived");
				default: return sStatus;
			}
		},

		/**
		 * Retorna texto legible para la categoría
		 */
		categoryText: function (sCategory) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			switch (sCategory) {
				case "SAFETY": return oBundle.getText("categorySafety");
				case "QUALITY": return oBundle.getText("categoryQuality");
				case "VEHICLE": return oBundle.getText("categoryVehicle");
				case "RECEPTION": return oBundle.getText("categoryReception");
				case "AUDIT": return oBundle.getText("categoryAudit");
				case "OTHER": return oBundle.getText("categoryOther");
				default: return sCategory;
			}
		},

		/**
		 * Retorna ícono para la categoría
		 */
		categoryIcon: function (sCategory) {
			switch (sCategory) {
				case "SAFETY": return "sap-icon://shield";
				case "QUALITY": return "sap-icon://quality-issue";
				case "VEHICLE": return "sap-icon://shipping-status";
				case "RECEPTION": return "sap-icon://inbox";
				case "AUDIT": return "sap-icon://inspection";
				case "OTHER": return "sap-icon://checklist-item";
				default: return "sap-icon://checklist-item";
			}
		},

		/**
		 * Formatea un porcentaje con color semántico
		 */
		scoreState: function (fScore, fThreshold) {
			if (fScore === null || fScore === undefined) {
				return "None";
			}
			if (fScore >= (fThreshold || 80)) {
				return "Success";
			} else if (fScore >= 50) {
				return "Warning";
			}
			return "Error";
		},

		/**
		 * Formatea el score como porcentaje
		 */
		scoreText: function (fScore) {
			if (fScore === null || fScore === undefined || fScore === 0) {
				return "-";
			}
			return fScore.toFixed(1) + "%";
		},

		/**
		 * Formatea fecha relativa
		 */
		dateFromNow: function (oDate) {
			if (!oDate) {
				return "";
			}
			var oDateFormat = DateFormat.getDateTimeInstance({
				relative: true,
				relativeScale: "auto"
			});
			return oDateFormat.format(oDate);
		},

		/**
		 * Formatea fecha y hora
		 */
		dateTime: function (oDate) {
			if (!oDate) {
				return "";
			}
			var oDateFormat = DateFormat.getDateTimeInstance({
				style: "medium"
			});
			return oDateFormat.format(oDate);
		},

		/**
		 * Formatea solo fecha
		 */
		dateOnly: function (oDate) {
			if (!oDate) {
				return "";
			}
			var oDateFormat = DateFormat.getDateInstance({
				style: "medium"
			});
			return oDateFormat.format(oDate);
		},

		/**
		 * Retorna texto del tipo de pregunta
		 */
		questionTypeText: function (sType) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var mTypes = {
				"YES_NO": oBundle.getText("qtYesNo"),
				"OK_NOK_NA": oBundle.getText("qtOkNokNa"),
				"TEXT": oBundle.getText("qtText"),
				"TEXTAREA": oBundle.getText("qtTextArea"),
				"NUMBER": oBundle.getText("qtNumber"),
				"SELECT": oBundle.getText("qtSelect"),
				"MULTI_SELECT": oBundle.getText("qtMultiSelect"),
				"RADIO": oBundle.getText("qtRadio"),
				"DATE": oBundle.getText("qtDate"),
				"DATETIME": oBundle.getText("qtDateTime"),
				"RATING": oBundle.getText("qtRating"),
				"PHOTO": oBundle.getText("qtPhoto"),
				"SIGNATURE": oBundle.getText("qtSignature"),
				"GPS": oBundle.getText("qtGps"),
				"BARCODE": oBundle.getText("qtBarcode"),
				"HEADER": oBundle.getText("qtHeader")
			};
			return mTypes[sType] || sType;
		},

		/**
		 * Retorna ícono del tipo de pregunta
		 */
		questionTypeIcon: function (sType) {
			var mIcons = {
				"YES_NO": "sap-icon://complete",
				"OK_NOK_NA": "sap-icon://accept",
				"TEXT": "sap-icon://text",
				"TEXTAREA": "sap-icon://text-formatting",
				"NUMBER": "sap-icon://number-sign",
				"SELECT": "sap-icon://drop-down-list",
				"MULTI_SELECT": "sap-icon://multi-select",
				"RADIO": "sap-icon://radiobutton",
				"DATE": "sap-icon://calendar",
				"DATETIME": "sap-icon://date-time",
				"RATING": "sap-icon://favorite",
				"PHOTO": "sap-icon://camera",
				"SIGNATURE": "sap-icon://signature",
				"GPS": "sap-icon://map",
				"BARCODE": "sap-icon://bar-code",
				"HEADER": "sap-icon://header"
			};
			return mIcons[sType] || "sap-icon://question-mark";
		},

		/**
		 * Retorna color de respuesta OK/NOK/NA
		 */
		okNokNaState: function (sValue) {
			switch (sValue) {
				case "OK": return "Success";
				case "NOK": return "Error";
				case "N/A": return "None";
				default: return "None";
			}
		}
	};
});
