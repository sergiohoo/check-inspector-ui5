sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"checkinspector/model/models"
], function (UIComponent, Device, models) {
	"use strict";

	return UIComponent.extend("checkinspector.Component", {
		metadata: {
			manifest: "json"
		},

		init: function () {
			// Llamar al init del padre
			UIComponent.prototype.init.apply(this, arguments);

			// Establecer modelo de dispositivo
			this.setModel(models.createDeviceModel(), "device");

			// Crear modelo local para datos de la app
			this.setModel(models.createAppModel(), "app");

			// Inicializar el router
			this.getRouter().initialize();
		},

		getContentDensityClass: function () {
			if (!this._sContentDensityClass) {
				if (!Device.support.touch) {
					this._sContentDensityClass = "sapUiSizeCompact";
				} else {
					this._sContentDensityClass = "sapUiSizeCozy";
				}
			}
			return this._sContentDensityClass;
		}
	});
});
