sap.ui.define([
	"sap/ui/core/util/MockServer"
], function (MockServer) {
	"use strict";

	return {
		init: function () {
			// Crear instancia del mock server
			var oMockServer = new MockServer({
				rootUri: "/sap/opu/odata/sap/ZCHECK_INSPECTOR_SRV/"
			});

			// Configurar delays para simular latencia real
			MockServer.config({
				autoRespond: true,
				autoRespondAfter: 300
			});

			// Ruta a los mock data
			var sPath = sap.ui.require.toUrl("checkinspector/localService");

			// Iniciar mock server con los datos
			oMockServer.simulate(sPath + "/metadata.xml", {
				sMockdataBaseUrl: sPath + "/mockdata",
				bGenerateMissingMockData: false
			});

			oMockServer.start();

			jQuery.sap.log.info("MockServer: Running");
		}
	};
});
