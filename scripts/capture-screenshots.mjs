// Captures the README screenshots (1440x900) with headless Edge/Chrome driven over the DevTools protocol.
// No dependencies (Node 22 ships a global WebSocket). Waits until the UI5 app is idle and every image has loaded.
// Usage: node scripts/capture-screenshots.mjs [baseUrl] [outDir]
// Default base URL is the live demo; pass http://localhost:8081/index.html to use `npm start`.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const base = (process.argv[2] || "https://sergiohoo.github.io/check-inspector-ui5/").replace(/#.*$/, "");
const outDir = process.argv[3] || "docs/images";
const PORT = 9333;
const browser = [
	process.env.BROWSER_PATH,
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Google/Chrome/Application/chrome.exe"
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No Edge/Chrome found; set BROWSER_PATH.");

// Each shot: route, optional UI5/DOM steps run before capturing.
const shots = [
	{ file: "01-home.png", hash: "#/" },
	{ file: "02-template-designer.png", hash: "#/templates/TPL001/edit" },
	{
		file: "03-execution.png",
		hash: "#/checklists/CHK-2026-000001/execute",
		// Start the inspection, go to the "Exterior Condition" section and tap "Take Photo".
		steps: [
			{ click: "Start Inspection" },
			{ click: "Next" },
			{ click: "Take Photo" }
		]
	},
	{ file: "04-review.png", hash: "#/checklists/CHK-2026-000001", scrollToImage: "vehicle-" },
	{ file: "05-dashboard.png", hash: "#/dashboard" }
];

const helpers = `
	window.buttonRect = function (sText) {
		var b = Array.from(document.querySelectorAll(".sapMBtn")).find(function (e) { return e.textContent.indexOf(sText) >= 0 && e.offsetParent !== null; });
		if (!b) { return null; }
		b.scrollIntoView({ block: "center" });
		var r = b.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	};
	window.isIdle = function () {
		var imgs = Array.from(document.images).every(function (i) { return i.complete && i.naturalWidth > 0; });
		var busy = document.querySelector(".sapUiLocalBusy, .sapMBusyIndicator, .sapUiBlockLayer:not(.sapUiBlockLayerHidden)");
		return !!(window.sap && sap.ui && sap.ui.getCore && document.querySelector(".sapMShellContent, .sapMPage, .sapTntToolHeader")) && imgs && !busy;
	};
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "ci-shots-"));
const proc = spawn(browser, [
	"--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${PORT}`,
	`--user-data-dir=${profile}`, "--window-size=1440,900", "about:blank"
], { stdio: "ignore" });

async function connect() {
	for (let i = 0; i < 50; i++) {
		try {
			const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
			const page = list.find((t) => t.type === "page");
			if (page) return page.webSocketDebuggerUrl;
		} catch { /* browser not ready yet */ }
		await sleep(200);
	}
	throw new Error("Could not connect to the browser.");
}

try {
	const ws = new WebSocket(await connect());
	await new Promise((r) => (ws.onopen = r));
	let id = 0;
	const pending = new Map();
	ws.onmessage = (m) => {
		const msg = JSON.parse(m.data);
		if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
	};
	const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
	const evaluate = async (expression) => {
		const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
		if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || "evaluate failed");
		return r.result?.result?.value;
	};
	const waitIdle = async (label) => {
		let stable = 0;
		for (let i = 0; i < 120 && stable < 4; i++) {
			await sleep(250);
			stable = (await evaluate("!!window.isIdle && window.isIdle()")) ? stable + 1 : 0;
		}
		if (stable < 4) throw new Error(`Page never became idle: ${label}`);
	};

	await send("Page.enable");
	await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
	mkdirSync(outDir, { recursive: true });

	for (const shot of shots) {
		await send("Page.navigate", { url: "about:blank" });
		await send("Page.navigate", { url: `${base}?sap-ui-language=en${shot.hash}` });
		await sleep(1500);
		await evaluate(helpers);
		await waitIdle(shot.file);
		for (const step of shot.steps || []) {
			// Real mouse events: UI5 buttons react to tap, not to a synthetic DOM click().
			let pos = null;
			for (let i = 0; i < 40 && !pos; i++) {
				pos = await evaluate(`window.buttonRect(${JSON.stringify(step.click)})`);
				if (!pos) await sleep(250);
			}
			if (!pos) throw new Error(`Button not found: ${step.click}`);
			await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos.x, y: pos.y });
			await send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos.x, y: pos.y, button: "left", clickCount: 1 });
			await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos.x, y: pos.y, button: "left", clickCount: 1 });
			await sleep(700);
			await waitIdle(`${shot.file} after ${step.click}`);
		}
		if (shot.scrollToImage) {
			// Bring the first matching mock image into view (images load lazily inside the review list).
			await evaluate(`(function(){ var i = document.querySelector('img[src*="${shot.scrollToImage}"]'); if (!i) { throw new Error("Image not found"); } i.scrollIntoView({ block: "start" }); for (var e = i.parentElement; e; e = e.parentElement) { if (e.scrollTop > 0) { e.scrollTop -= 190; break; } } })()`);
			await sleep(800);
			await waitIdle(`${shot.file} after scroll`);
		}
		const { result } = await send("Page.captureScreenshot", { format: "png" });
		const out = resolve(join(outDir, shot.file));
		writeFileSync(out, Buffer.from(result.data, "base64"));
		console.log(`${shot.file} ${Math.round(statSync(out).size / 1024)} KB`);
	}
	ws.close();
} finally {
	proc.kill();
	await sleep(500);
	try { rmSync(profile, { recursive: true, force: true }); } catch { /* ignore locked profile */ }
}
