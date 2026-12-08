// Captures README screenshots with headless Edge/Chrome (no dependencies).
// Usage: node scripts/capture-screenshots.mjs [baseUrl] [outDir]
// Default base URL is the live demo; pass http://localhost:8081/index.html to use `npm start`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const base = (process.argv[2] || "https://sergiohoo.github.io/check-inspector-ui5/").replace(/#.*$/, "");
const outDir = process.argv[3] || "docs/images";
const browser = [
	process.env.BROWSER_PATH,
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Google/Chrome/Application/chrome.exe"
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No Edge/Chrome found; set BROWSER_PATH.");

const shots = {
	"home.png": "#/",
	"template-designer.png": "#/templates/TPL003/edit",
	"checklist-execution.png": "#/checklists/CHK-2026-000005/execute",
	"checklist-review.png": "#/checklists/CHK-2026-000001",
	"dashboard.png": "#/dashboard"
};

mkdirSync(outDir, { recursive: true });
for (const [file, hash] of Object.entries(shots)) {
	const out = resolve(join(outDir, file));
	execFileSync(browser, [
		"--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1440,900",
		"--virtual-time-budget=20000", `--screenshot=${out}`, `${base}?sap-ui-language=en${hash}`
	], { stdio: "ignore" });
	console.log(`${file} ${Math.round(statSync(out).size / 1024)} KB`);
}
