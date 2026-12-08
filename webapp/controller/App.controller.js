sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/Device"
], function (Controller, Device) {
	"use strict";

	return Controller.extend("checkinspector.controller.App", {
		onInit: function () {
			var oAppModel = this.getOwnerComponent().getModel("app");

			// En móvil, colapsar menú lateral por defecto
			oAppModel.setProperty("/sideExpanded", !Device.system.phone);
			oAppModel.setProperty("/selectedNavKey", "home");

			// Escuchar cambios de ruta para actualizar la selección del menú
			this.getOwnerComponent().getRouter().attachRouteMatched(this._onRouteMatched, this);
		},

		/**
		 * Sincroniza la selección del menú lateral con la ruta actual
		 */
		_onRouteMatched: function (oEvent) {
			var sRouteName = oEvent.getParameter("name");
			var oAppModel = this.getOwnerComponent().getModel("app");

			// Mapear ruta a key del menú
			var mRouteToNav = {
				"home": "home",
				"templateList": "templateList",
				"templateDesigner": "templateList",
				"templateCreate": "templateList",
				"checklistExecution": "newInspection",
				"checklistReview": "checklistHistory",
				"checklistHistory": "checklistHistory",
				"dashboard": "dashboard"
			};

			var sNavKey = mRouteToNav[sRouteName] || "home";
			oAppModel.setProperty("/selectedNavKey", sNavKey);

			// En móvil, colapsar menú al navegar
			if (Device.system.phone) {
				oAppModel.setProperty("/sideExpanded", false);
			}
		},

		/**
		 * Toggle del menú lateral
		 */
		onToggleSideNav: function () {
			var oAppModel = this.getOwnerComponent().getModel("app");
			var bExpanded = oAppModel.getProperty("/sideExpanded");
			oAppModel.setProperty("/sideExpanded", !bExpanded);
		},

		/**
		 * Navegación al seleccionar item del menú
		 */
		onNavSelect: function (oEvent) {
			var sKey = oEvent.getParameter("item").getKey();
			var oRouter = this.getOwnerComponent().getRouter();

			if (sKey === "newInspection") {
				// Crear nuevo checklist y navegar a ejecución
				oRouter.navTo("checklistExecution", { checklistId: "new" });
			} else {
				oRouter.navTo(sKey);
			}
		},

		/**
		 * Press en avatar de usuario
		 */
		onUserPress: function () {
			// Futuro: menú de usuario con cambio de rol, logout, etc.
		}
	});
});
