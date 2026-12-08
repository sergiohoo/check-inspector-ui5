import js from "@eslint/js";
import globals from "globals";

export default [
	{ ignores: ["node_modules/", "dist/", ".ui5/"] },
	js.configs.recommended,
	{
		files: ["webapp/**/*.js"],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: "script",
			globals: { ...globals.browser, sap: "readonly", jQuery: "readonly", $: "readonly" }
		}
	}
];
