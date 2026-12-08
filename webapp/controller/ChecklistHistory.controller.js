sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, Filter, FilterOperator, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.ChecklistHistory", {
		formatter: formatter,

		onInit: function () {
			var oHistoryModel = new JSONModel({
				totalCount: 0,
				inProgressCount: 0,
				completedCount: 0,
				approvedCount: 0,
				rejectedCount: 0,
				selectedTab: "ALL"
			});
			this.getView().setModel(oHistoryModel, "history");

			this.getOwnerComponent().getRouter()
				.getRoute("checklistHistory")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function () {
			this._updateCounts();
		},

		/**
		 * Actualiza contadores
		 */
		_updateCounts: function () {
			var oModel = this.getOwnerComponent().getModel();
			var oHistoryModel = this.getView().getModel("history");

			oModel.read("/Checklists", {
				success: function (oData) {
					var a = oData.results;
					oHistoryModel.setProperty("/totalCount", a.length);
					oHistoryModel.setProperty("/inProgressCount", a.filter(function (c) { return c.Status === "IN_PROGRESS" || c.Status === "DRAFT"; }).length);
					oHistoryModel.setProperty("/completedCount", a.filter(function (c) { return c.Status === "COMPLETED"; }).length);
					oHistoryModel.setProperty("/approvedCount", a.filter(function (c) { return c.Status === "APPROVED"; }).length);
					oHistoryModel.setProperty("/rejectedCount", a.filter(function (c) { return c.Status === "REJECTED"; }).length);
				}
			});
		},

		/**
		 * Formatea estado del score
		 */
		formatScoreState: function (fScore) {
			if (!fScore || fScore === 0) { return "None"; }
			if (fScore >= 80) { return "Success"; }
			if (fScore >= 50) { return "Warning"; }
			return "Error";
		},

		/**
		 * Búsqueda
		 */
		onSearch: function (oEvent) {
			var sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
			this._applyFilters(sQuery);
		},

		/**
		 * Cambio de tab
		 */
		onTabSelect: function (oEvent) {
			var sKey = oEvent.getParameter("key");
			this.getView().getModel("history").setProperty("/selectedTab", sKey);
			this._applyFilters("");
		},

		/**
		 * Aplica filtros combinados
		 */
		_applyFilters: function (sQuery) {
			var oList = this.byId("historyList");
			var oBinding = oList.getBinding("items");
			var aFilters = [];
			var sTab = this.getView().getModel("history").getProperty("/selectedTab");

			// Filtro por texto
			if (sQuery) {
				aFilters.push(new Filter({
					filters: [
						new Filter("TemplateTitle", FilterOperator.Contains, sQuery),
						new Filter("InspectorName", FilterOperator.Contains, sQuery),
						new Filter("LocationName", FilterOperator.Contains, sQuery),
						new Filter("ChecklistId", FilterOperator.Contains, sQuery),
						new Filter("ReferenceObject", FilterOperator.Contains, sQuery)
					],
					and: false
				}));
			}

			// Filtro por tab
			if (sTab !== "ALL") {
				if (sTab === "IN_PROGRESS") {
					aFilters.push(new Filter({
						filters: [
							new Filter("Status", FilterOperator.EQ, "IN_PROGRESS"),
							new Filter("Status", FilterOperator.EQ, "DRAFT")
						],
						and: false
					}));
				} else {
					aFilters.push(new Filter("Status", FilterOperator.EQ, sTab));
				}
			}

			oBinding.filter(aFilters.length > 0 ? new Filter({ filters: aFilters, and: true }) : []);
		},

		/**
		 * Press en checklist
		 */
		onChecklistPress: function (oEvent) {
			var oItem = oEvent.getParameter("listItem") || oEvent.getSource();
			var sPath = oItem.getBindingContext().getPath();
			var oChecklist = this.getOwnerComponent().getModel().getProperty(sPath);

			if (oChecklist.Status === "DRAFT" || oChecklist.Status === "IN_PROGRESS") {
				this.getOwnerComponent().getRouter().navTo("checklistExecution", {
					checklistId: oChecklist.ChecklistId
				});
			} else {
				this.getOwnerComponent().getRouter().navTo("checklistReview", {
					checklistId: oChecklist.ChecklistId
				});
			}
		},

		onRefresh: function () {
			this.getOwnerComponent().getModel().refresh();
			this._updateCounts();
		},

		onNavBack: function () {
			this.getOwnerComponent().getRouter().navTo("home");
		}
	});
});
