sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/Device"
], function (JSONModel, Device) {
	"use strict";

	return {
		createDeviceModel: function () {
			var oModel = new JSONModel(Device);
			oModel.setDefaultBindingMode("OneWay");
			return oModel;
		},

		createAppModel: function () {
			return new JSONModel({
				currentUser: {
					userId: "CMUNOZ",
					fullName: "Alex Morgan",
					role: "INSPECTOR",
					plant: "1000"
				},
				busy: false,
				delay: 0
			});
		}
	};
});
