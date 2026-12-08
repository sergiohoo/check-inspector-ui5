// Fails if a mock-data image reference points to a missing file, or if images/ holds unreferenced files.
// No dependencies. Usage: node scripts/check-mock-images.mjs
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const mock = "webapp/localService/mockdata";
const dir = join(mock, "images");
const readJson = (f) => JSON.parse(readFileSync(join(mock, f), "utf8"));

const refs = new Map(); // file name -> where it is referenced
const add = (name, where) => { if (name) { refs.set(name, [...(refs.get(name) || []), where]); } };

for (const r of readJson("ChecklistResponses.json")) {
	if (r.QuestionType === "PHOTO" || r.QuestionType === "SIGNATURE") add(r.Value, `ChecklistResponses ${r.ResponseId}`);
}
for (const a of readJson("Attachments.json")) {
	if (String(a.MimeType).startsWith("image/")) {
		add(a.FileName, `Attachments ${a.AttachmentId}`);
		const f = join(dir, a.FileName);
		if (existsSync(f) && statSync(f).size !== a.FileSize) {
			console.error(`FileSize mismatch: ${a.AttachmentId} ${a.FileName} says ${a.FileSize}, real ${statSync(f).size}`);
			process.exitCode = 1;
		}
	}
}

const onDisk = new Set(readdirSync(dir).filter((f) => f !== ".gitkeep"));
for (const [name, where] of refs) {
	if (!onDisk.has(name)) { console.error(`MISSING: ${name} (${where.length} refs, e.g. ${where[0]})`); process.exitCode = 1; }
}
for (const f of onDisk) {
	if (!refs.has(f)) { console.error(`UNREFERENCED: ${f}`); process.exitCode = 1; }
}
if (!process.exitCode) console.log(`OK: ${refs.size} referenced images, all present; ${onDisk.size} files on disk, none unreferenced.`);
