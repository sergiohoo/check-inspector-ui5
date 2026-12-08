sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"checkinspector/model/formatter"
], function (Controller, JSONModel, Filter, FilterOperator, formatter) {
	"use strict";

	return Controller.extend("checkinspector.controller.TemplateList", {
		formatter: formatter,

		onInit: function () {
			var oListModel = new JSONModel({
				totalCount: 0,
				activeCount: 0,
				draftCount: 0,
				archivedCount: 0,
				selectedTab: "ALL"
			});
			this.getView().setModel(oListModel, "templateList");

			this.getOwnerComponent().getRouter()
				.getRoute("templateList")
				.attachPatternMatched(this._onRouteMatched, this);
		},

		_onRouteMatched: function () {
			this._updateCounts();
		},

		/**
		 * Actualiza contadores de los tabs
		 */
		_updateCounts: function () {
			var oModel = this.getOwnerComponent().getModel();
			var oListModel = this.getView().getModel("templateList");

			oModel.read("/Templates", {
				success: function (oData) {
					var a = oData.results;
					oListModel.setProperty("/totalCount", a.length);
					oListModel.setProperty("/activeCount", a.filter(function (t) { return t.Status === "ACTIVE"; }).length);
					oListModel.setProperty("/draftCount", a.filter(function (t) { return t.Status === "DRAFT"; }).length);
					oListModel.setProperty("/archivedCount", a.filter(function (t) { return t.Status === "ARCHIVED"; }).length);
				}
			});
		},

		/**
		 * Formatea el conteo de preguntas
		 */
		formatQuestionCount: function (iCount) {
			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			return oBundle.getText("templateListQuestions", [iCount || 0]);
		},

		/**
		 * Búsqueda de plantillas
		 */
		onSearch: function (oEvent) {
			var sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
			var oList = this.byId("templateList");
			var oBinding = oList.getBinding("items");
			var aFilters = [];

			// Filtro de búsqueda
			if (sQuery) {
				aFilters.push(new Filter({
					filters: [
						new Filter("Title", FilterOperator.Contains, sQuery),
						new Filter("Description", FilterOperator.Contains, sQuery)
					],
					and: false
				}));
			}

			// Filtro de tab
			var sTab = this.getView().getModel("templateList").getProperty("/selectedTab");
			if (sTab !== "ALL") {
				aFilters.push(new Filter("Status", FilterOperator.EQ, sTab));
			}

			oBinding.filter(aFilters.length > 0 ? new Filter({ filters: aFilters, and: true }) : []);
		},

		/**
		 * Cambio de tab de filtro
		 */
		onTabSelect: function (oEvent) {
			var sKey = oEvent.getParameter("key");
			this.getView().getModel("templateList").setProperty("/selectedTab", sKey);

			var oList = this.byId("templateList");
			var oBinding = oList.getBinding("items");

			if (sKey === "ALL") {
				oBinding.filter([]);
			} else {
				oBinding.filter(new Filter("Status", FilterOperator.EQ, sKey));
			}
		},

		/**
		 * Navegar al designer de la plantilla
		 */
		onTemplatePress: function (oEvent) {
			var oItem = oEvent.getParameter("listItem") || oEvent.getSource();
			var sPath = oItem.getBindingContext().getPath();
			var sTemplateId = this.getOwnerComponent().getModel().getProperty(sPath + "/TemplateId");

			this.getOwnerComponent().getRouter().navTo("templateDesigner", {
				templateId: sTemplateId
			});
		},

		/**
		 * Crear nueva plantilla
		 */
		onCreateTemplate: function () {
			this.getOwnerComponent().getRouter().navTo("templateCreate");
		},

		onNavBack: function () {
			this.getOwnerComponent().getRouter().navTo("home");
		}
	});
});
