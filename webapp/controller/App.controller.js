sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/Device"
], function (Controller, Device) {
	"use strict";

	var LANGUAGE_KEY = "checkinspector.language";

	return Controller.extend("checkinspector.controller.App", {
		onInit: function () {
			// Apply the language saved by the user, unless the URL already forces one
			var sSaved = window.localStorage.getItem(LANGUAGE_KEY);
			var oParams = new URLSearchParams(window.location.search);
			if (sSaved && !oParams.get("sap-ui-language") && sSaved !== "en") {
				this._reloadWithLanguage(sSaved);
				return;
			}

			var oAppModel = this.getOwnerComponent().getModel("app");

			// On phones, collapse the side menu by default
			oAppModel.setProperty("/sideExpanded", !Device.system.phone);
			oAppModel.setProperty("/selectedNavKey", "home");

			// Listen to route changes to update the menu selection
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
		onUserPress: function (oEvent) {
			this.byId("userMenu").openBy(oEvent.getSource());
		},

		/**
		 * Language selection from the user menu: remember it and reload with the URL parameter
		 */
		onLanguageSelect: function (oEvent) {
			var sLanguage = oEvent.getSource().getKey();
			window.localStorage.setItem(LANGUAGE_KEY, sLanguage);
			this._reloadWithLanguage(sLanguage);
		},

		_reloadWithLanguage: function (sLanguage) {
			var oUrl = new URL(window.location.href);
			oUrl.searchParams.set("sap-ui-language", sLanguage);
			window.location.href = oUrl.toString();
		}
	});
});
