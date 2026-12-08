sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.Home", {
		formatter: formatter,

		onInit: function () {
			var oHomeModel = new JSONModel({
				pendingCount: 0,
				pendingColor: "Neutral",
				pendingSubheader: "",
				approvalCount: 0,
				approvalSubheader: "",
				completedTodayCount: 0,
				averageScore: 0,
				avgScoreColor: "Neutral",
				recentChecklists: []
			});
			this.getView().setModel(oHomeModel, "home");

			this.getOwnerComponent().getRouter()
				.getRoute("home")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function () {
			this._loadDashboardData();
		},

		/**
		 * Carga datos resumidos para el home
		 */
		_loadDashboardData: function () {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oModel = this.getOwnerComponent().getModel();
			var oHomeModel = this.getView().getModel("home");

			// Leer checklists
			oModel.read("/Checklists", {
				success: function (oData) {
					var aChecklists = oData.results;

					// Contar pendientes del usuario actual
					var sCurrentUser = this.getOwnerComponent().getModel("app").getProperty("/currentUser/userId");
					var iPending = aChecklists.filter(function (c) {
						return (c.Status === "DRAFT" || c.Status === "IN_PROGRESS") && c.Inspector === sCurrentUser;
					}).length;

					// Contar pendientes de aprobación
					var iApprovals = aChecklists.filter(function (c) {
						return c.Status === "COMPLETED" && !c.ApprovedBy;
					}).length;

					// Completed today: finished checklists whose completion date is today (browser time zone)
					var oStartOfToday = new Date();
					oStartOfToday.setHours(0, 0, 0, 0);
					var iToday = aChecklists.filter(function (c) {
						return (c.Status === "COMPLETED" || c.Status === "APPROVED") && c.CompletedAt && c.CompletedAt >= oStartOfToday;
					}).length;

					// Score promedio
					var aWithScore = aChecklists.filter(function (c) {
						return c.Score > 0;
					});
					var fAvg = 0;
					if (aWithScore.length > 0) {
						var fSum = aWithScore.reduce(function (acc, c) { return acc + parseFloat(c.Score); }, 0);
						fAvg = Math.round(fSum / aWithScore.length * 10) / 10;
					}


					// Últimas inspecciones (max 5)
					var aRecent = aChecklists
						.sort(function (a, b) {
							return (b.StartedAt ? b.StartedAt.getTime() : 0) - (a.StartedAt ? a.StartedAt.getTime() : 0);
						})
						.slice(0, 5)
						.map(function (c) {
							return {
								ChecklistId: c.ChecklistId,
								TemplateTitle: c.TemplateTitle,
								LocationName: c.LocationName,
								InspectorName: c.InspectorName,
								Score: c.Score,
								Result: c.Result,
								Status: c.Status,
								StartedAt: c.StartedAt,
								scoreText: c.Score > 0 ? c.Score.toFixed(1) + "%" : "-",
								scoreState: c.Score >= 80 ? "Success" : c.Score >= 50 ? "Warning" : c.Score > 0 ? "Error" : "None",
								resultIcon: formatter.resultIcon(c.Result),
								statusText: formatter.checklistStatusText.call(this, c.Status),
								statusState: formatter.checklistStatusState(c.Status),
								dateText: c.StartedAt ? formatter.dateFromNow(c.StartedAt) : ""
							};
						}.bind(this));

					oHomeModel.setProperty("/pendingCount", iPending);
					oHomeModel.setProperty("/pendingColor", iPending > 0 ? "Critical" : "Good");
					oHomeModel.setProperty("/pendingSubheader", iPending > 0 ? oBundle.getText("homeNeedsAttention") : oBundle.getText("homeUpToDate"));
					oHomeModel.setProperty("/approvalCount", iApprovals);
					oHomeModel.setProperty("/approvalSubheader", iApprovals > 0 ? oBundle.getText("homeToReview") : oBundle.getText("homeNothingPending"));
					oHomeModel.setProperty("/completedTodayCount", iToday);
					oHomeModel.setProperty("/averageScore", fAvg);
					oHomeModel.setProperty("/avgScoreColor", fAvg >= 80 ? "Good" : fAvg >= 50 ? "Critical" : "Error");
					oHomeModel.setProperty("/recentChecklists", aRecent);
				}.bind(this),
				error: function () {
					// Los datos del mock server siempre deberían cargar
				}
			});
		},

		onRefresh: function () {
			this._loadDashboardData();
		},

		onNewInspection: function () {
			this.getOwnerComponent().getRouter().navTo("checklistExecution", { checklistId: "new" });
		},

		onPendingPress: function () {
			this.getOwnerComponent().getRouter().navTo("checklistHistory");
		},

		onApprovalsPress: function () {
			this.getOwnerComponent().getRouter().navTo("checklistHistory");
		},

		onChecklistPress: function (oEvent) {
			var oItem = oEvent.getParameter("listItem") || oEvent.getSource();
			var oContext = oItem.getBindingContext("home");
			var sChecklistId = oContext.getProperty("ChecklistId");
			var sStatus = oContext.getProperty("Status");

			if (sStatus === "DRAFT" || sStatus === "IN_PROGRESS") {
				this.getOwnerComponent().getRouter().navTo("checklistExecution", { checklistId: sChecklistId });
			} else {
				this.getOwnerComponent().getRouter().navTo("checklistReview", { checklistId: sChecklistId });
			}
		}
	});
});
