sap.ui.define([
	"sap/ui/core/util/MockServer"
], function (MockServer) {
	"use strict";

	var DAY = 24 * 60 * 60 * 1000;
	var ENTITY_SETS = ["Templates", "TemplateSections", "TemplateQuestions", "Checklists",
		"ChecklistResponses", "Attachments", "Locations", "Users"];
	// Anchor of the sample answers typed as DATE/DATETIME strings (they were written around this day).
	var ANSWER_ANCHOR = Date.UTC(2026, 3, 6);
	var ODATA_DATE = /^\/Date\((-?\d+)\)\/$/;

	/** Finds the latest /Date(ms)/ value of the Checklists entity set (the inspections themselves). */
	function findLatestTimestamp(aChecklists) {
		var iMax = 0;
		aChecklists.forEach(function (oRow) {
			Object.keys(oRow).forEach(function (sKey) {
				var aMatch = typeof oRow[sKey] === "string" && ODATA_DATE.exec(oRow[sKey]);
				if (aMatch) {
					iMax = Math.max(iMax, Number(aMatch[1]));
				}
			});
		});
		return iMax;
	}

	function pad(n) {
		return (n < 10 ? "0" : "") + n;
	}

	/** Shifts "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm:ss" by a whole number of days. */
	function shiftDateString(sValue, iDays) {
		var aMatch = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}:\d{2})?$/.exec(sValue);
		if (!aMatch) {
			return sValue;
		}
		var oDate = new Date(Date.UTC(Number(aMatch[1]), Number(aMatch[2]) - 1, Number(aMatch[3]) + iDays));
		return oDate.getUTCFullYear() + "-" + pad(oDate.getUTCMonth() + 1) + "-" + pad(oDate.getUTCDate()) + (aMatch[4] || "");
	}

	/**
	 * Moves the sample data so that the latest inspection finished 20 minutes ago.
	 * One common delta keeps the order and intervals between all /Date(ms)/ values;
	 * DATE/DATETIME answers (plain strings) move by the equivalent whole days.
	 */
	function shiftDatesToToday(oMockServer) {
		var mData = {};
		ENTITY_SETS.forEach(function (sSet) {
			mData[sSet] = oMockServer.getEntitySetData(sSet);
		});
		var iNow = Date.now();
		var iDelta = iNow - 20 * 60 * 1000 - findLatestTimestamp(mData.Checklists);
		var iAnswerDays = Math.round((iNow - ANSWER_ANCHOR) / DAY);

		ENTITY_SETS.forEach(function (sSet) {
			mData[sSet].forEach(function (oRow) {
				Object.keys(oRow).forEach(function (sKey) {
					var aMatch = typeof oRow[sKey] === "string" && ODATA_DATE.exec(oRow[sKey]);
					if (aMatch) {
						// Values that would land in the future (e.g. answers logged after the checklist) are capped at now.
						oRow[sKey] = "/Date(" + Math.min(Number(aMatch[1]) + iDelta, iNow) + ")/";
					}
				});
				if (sSet === "ChecklistResponses" && (oRow.QuestionType === "DATE" || oRow.QuestionType === "DATETIME")) {
					oRow.Value = shiftDateString(oRow.Value, iAnswerDays);
				}
			});
			oMockServer.setEntitySetData(sSet, mData[sSet]);
		});
	}

	return {
		init: function () {
			// Create the mock server instance
			var oMockServer = new MockServer({
				rootUri: "/sap/opu/odata/sap/ZCHECK_INSPECTOR_SRV/"
			});

			// Simulate real latency
			MockServer.config({
				autoRespond: true,
				autoRespondAfter: 300
			});

			// Path to the mock data
			var sPath = sap.ui.require.toUrl("checkinspector/localService");

			// Start the mock server with the data
			oMockServer.simulate(sPath + "/metadata.xml", {
				sMockdataBaseUrl: sPath + "/mockdata",
				bGenerateMissingMockData: false
			});

			shiftDatesToToday(oMockServer);

			oMockServer.start();

			jQuery.sap.log.info("MockServer: Running");
		}
	};
});
