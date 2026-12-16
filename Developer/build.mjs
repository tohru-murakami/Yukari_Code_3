import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");
// Reserve standalone [Yukari] note lines for source readers. Remove their line endings too,
// before stripping types, so the embedded scripts and CSP hashes remain byte-for-byte stable.
// The marker is reserved in these sources. Do not put a marked line inside a template literal.
const sourceNotes = /^[ \t]*(?:\/\/ \[Yukari\] [^\r\n]*|\/\*\* \[Yukari\] [^*\r\n]* \*\/)\r?\n/gm;
const js = name => stripTypeScriptTypes(read(name).replace(sourceNotes, ""), {mode: "strip"});
const json = value => JSON.stringify(value).replaceAll("<", "\\u003c");
const hash = value => "sha256-" + createHash("sha256").update(value).digest("base64");

const data = js("src/core/data.ts");
const solver = js("src/core/solver.ts");
const worker = [data, solver, js("src/core/relax.ts"), js("src/core/worker.ts")].join("\n");
const resources = {
  defaults: JSON.parse(read("src/core/default_settings.json")),
  demoQuestionnaire: read("../Sample Data/Questionnaire and Grades/questionnaire_10.csv"),
  demoGrades: read("../Sample Data/Questionnaire and Grades/grades_10.csv"),
};
const script = "const RESOURCES = " + json(resources) + ";\nconst WORKER_SOURCE = " + json(worker) + ";\n" +
  [data, solver, js("src/ui/i18n.ts"), js("src/ui/app.ts")].join("\n");
const style = read("src/ui/style.css");
if (/<\/script/i.test(script) || /<\/style/i.test(style)) throw new Error("Inline HTML separator in bundle");
const parts = {"SCRIPT_HASH": hash(script), "STYLE_HASH": hash(style), "STYLE": style, "SCRIPT": script};
const page = read("src/ui/index.html").replace(/@(SCRIPT_HASH|STYLE_HASH|STYLE|SCRIPT)@/g, (_, key) => parts[key]);
writeFileSync(new URL("../Yukari.html", import.meta.url), page);

