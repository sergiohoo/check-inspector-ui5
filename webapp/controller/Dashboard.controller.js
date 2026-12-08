sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.Dashboard", {
		formatter: formatter,

		onInit: function () {
			var oDashModel = new JSONModel({
				totalInspections: 0,
				avgScore: 0,
				avgScoreState: "None",
				passRate: 0,
				passRateState: "None",
				pendingCount: 0,
				passCount: 0,
				failCount: 0,
				pendingResultCount: 0,
				scoreByTemplate: [],
				byLocation: [],
				topNok: []
			});
			this.getView().setModel(oDashModel, "dash");

			this.getOwnerComponent().getRouter()
				.getRoute("dashboard")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function () {
			this._loadData();
		},

		/**
		 * Carga y calcula todos los datos del dashboard
		 */
		_loadData: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oDashModel = this.getView().getModel("dash");

			oModel.read("/Checklists", {
				success: function (oData) {
					var aChecklists = oData.results;

					// KPIs básicos
					oDashModel.setProperty("/totalInspections", aChecklists.length);

					var aWithScore = aChecklists.filter(function (c) { return c.Score > 0; });
					var fAvg = 0;
					if (aWithScore.length > 0) {
						fAvg = Math.round(aWithScore.reduce(function (sum, c) { return sum + parseFloat(c.Score); }, 0) / aWithScore.length * 10) / 10;
					}
					oDashModel.setProperty("/avgScore", fAvg);
					oDashModel.setProperty("/avgScoreColor", fAvg >= 80 ? "Good" : fAvg >= 50 ? "Critical" : "Error");

					var iPass = aChecklists.filter(function (c) { return c.Result === "PASS"; }).length;
					var iFail = aChecklists.filter(function (c) { return c.Result === "FAIL"; }).length;
					var iPendingResult = aChecklists.filter(function (c) { return c.Result === "PENDING"; }).length;
					var iPending = aChecklists.filter(function (c) { return c.Status === "IN_PROGRESS" || c.Status === "DRAFT"; }).length;

					var fPassRate = (iPass + iFail) > 0 ? Math.round(iPass / (iPass + iFail) * 100) : 0;
					oDashModel.setProperty("/passRate", fPassRate);
					oDashModel.setProperty("/passRateColor", fPassRate >= 80 ? "Good" : fPassRate >= 50 ? "Critical" : "Error");
					oDashModel.setProperty("/pendingCount", iPending);
					oDashModel.setProperty("/passCount", iPass);
					oDashModel.setProperty("/failCount", iFail);
					oDashModel.setProperty("/pendingResultCount", iPendingResult);

					// Score por plantilla
					var mByTemplate = {};
					aWithScore.forEach(function (c) {
						if (!mByTemplate[c.TemplateTitle]) {
							mByTemplate[c.TemplateTitle] = { scores: [], count: 0 };
						}
						mByTemplate[c.TemplateTitle].scores.push(parseFloat(c.Score));
						mByTemplate[c.TemplateTitle].count++;
					});

					var aScoreByTemplate = Object.keys(mByTemplate).map(function (tpl) {
						var fAvgScore = Math.round(mByTemplate[tpl].scores.reduce(function (a, b) { return a + b; }, 0) / mByTemplate[tpl].scores.length * 10) / 10;
						return {
							template: tpl,
							score: fAvgScore,
							state: fAvgScore >= 80 ? "Success" : fAvgScore >= 50 ? "Warning" : "Error",
							piState: fAvgScore >= 80 ? "Success" : fAvgScore >= 50 ? "Warning" : "Error"
						};
					});
					oDashModel.setProperty("/scoreByTemplate", aScoreByTemplate);

					// Inspecciones por ubicación
					var mByLocation = {};
					aChecklists.forEach(function (c) {
						var sLoc = c.LocationName || oBundle.getText("dashNoLocation");
						mByLocation[sLoc] = (mByLocation[sLoc] || 0) + 1;
					});
					var aByLocation = Object.keys(mByLocation).map(function (loc) {
						return { location: loc, count: mByLocation[loc] };
					}).sort(function (a, b) { return b.count - a.count; });
					oDashModel.setProperty("/byLocation", aByLocation);

					// Top NOK - usar respuestas
					this._loadTopNok();
				}.bind(this)
			});
		},

		/**
		 * Carga top hallazgos no conformes
		 */
		_loadTopNok: function () {
			var oModel = this.getOwnerComponent().getModel();
			var oDashModel = this.getView().getModel("dash");

			oModel.read("/ChecklistResponses", {
				success: function (oData) {
					var mNokByQuestion = {};
					oData.results.forEach(function (r) {
						if (r.IsCompliant === false || r.Value === "NOK" || r.Value === "NO") {
							var sKey = r.QuestionText || r.QuestionId;
							if (!mNokByQuestion[sKey]) {
								mNokByQuestion[sKey] = { question: sKey, count: 0, template: "" };
							}
							mNokByQuestion[sKey].count++;
						}
					});

					var aTopNok = Object.values(mNokByQuestion)
						.sort(function (a, b) { return b.count - a.count; })
						.slice(0, 5);

					oDashModel.setProperty("/topNok", aTopNok);
				}
			});
		},

		onRefresh: function () {
			this._loadData();
		},

		onNavBack: function () {
			this.getOwnerComponent().getRouter().navTo("home");
		}
	});
});
