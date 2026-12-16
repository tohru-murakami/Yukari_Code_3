// Drive the distribution file directly so tests cover the embedded worker, local file handling and controls.
import {test, expect} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";

const artifact = new URL("../../../Yukari.html", import.meta.url).href;
const sample = new URL("../../../Sample Data/Compatibility Matrices/compatibility_120.csv", import.meta.url);
const fixture = (name, text) => ({name,mimeType:"text/csv",buffer:Buffer.from(text,"utf8")});
// Identical off-diagonal scores make every valid assignment tie, exercising the candidate cap.
function uniform(n){
  const ids=Array.from({length:n},(_,i)=>"QA"+i);
  return fixture("synthetic.csv",[["ID",...ids],...ids.map((id,i)=>[id,...ids.map((_,j)=>i===j?0:5)])].map(row=>row.join(",")).join("\n"));
}
async function matrix(page, file) {
  await page.locator("#tab-optimize").click();
  await page.locator("#source").selectOption("upload");
  await page.locator("#matrix-file input").setInputFiles(file);
}
async function download(page, click) {
  const [file]=await Promise.all([page.waitForEvent("download"),click()]);
  return readFile(await file.path(),"utf8");
}

let observations;
test.beforeEach(async ({page, context}, info) => {
  observations={network:[], errors:[]};
  context.on("request", req=>{if (/^https?:/i.test(req.url())) observations.network.push(req.url());});
  page.on("pageerror", error=>observations.errors.push(error.message));
  await page.goto(artifact);
  await expect(page.locator("#tab-prepare")).toHaveText("Prepare Data");
  info.annotations.push({type:"artifact",description:"Built Yukari.html opened via file:// with networking disabled"});
});
test.afterEach(async () => {
  if (!observations) return;
  expect(observations.network).toEqual([]);
  expect(observations.errors).toEqual([]);
});

test("local HTML opens and its demo completes exact optimization @smoke", async ({page}) => {
  await page.locator("#demo").click();
  const csv=await download(page,()=>page.locator("#download-matrix").click());
  expect(csv).toMatch(/ID,S01,S02/);
  await page.locator("#continue").click();
  await page.locator("#run").click();
  await expect(page.locator("#results")).toBeVisible();
  await expect(page.locator("#results-table tbody tr")).toHaveCount(4);
  expect(await download(page,()=>page.locator("#export-result").click())).toContain("MAXIMIN");
});

test("CSV validates unicode identifiers and translations", async ({page})=>{
  const ids=["架空Ａ","架空Ｂ","Murid-É","Murid-Å"];
  const rows=[["ID",...ids],...ids.map((id,i)=>[id,...ids.map((_,j)=>i===j?0:5)])];
  await matrix(page,fixture("unicode.csv",rows.map(r=>r.join(",")).join("\n")));
  await page.locator("#language").selectOption("ja");
  await expect(page.locator("#tab-optimize")).toHaveText("班分け");
  await page.locator("#language").selectOption("id");
  await expect(page.locator("#tab-optimize")).toHaveText("Pembagian Tim");
  await page.locator("#run").click();
  await expect(page.locator("#results-table")).toContainText("Murid-É");
  const csv=await download(page,()=>page.locator("#export-result").click());
  for(const id of ids) expect(csv).toContain(id);
});

test("exact ties, result selection and separate CSV exports @smoke", async ({page})=>{
  await matrix(page,uniform(4));
  await page.locator("#run").click();
  await expect(page.locator("#candidate option")).toHaveCount(3);
  await page.locator("#candidate").selectOption("2");
  await expect(page.locator("#results-table")).toContainText("QA0; QA3");
  await expect(page.locator("#export-all")).toHaveText("Export all results (CSV)");
  const csv=await download(page,()=>page.locator("#export-all").click());
  await expect(page.locator("#export-result")).toHaveText("Export results (CSV)");
  expect(csv.split(/\r?\n/).filter(line=>/^[123],1,/.test(line))).toHaveLength(3);
  await page.locator("#matrix-file input").setInputFiles(uniform(6));
  const baseline=page.locator("#optimizer-plan input[type=number]").first();
  await expect(page.locator("#optimizer-plan")).toContainText("6 students");
  await baseline.fill("2");
  await expect(page.locator("#optimizer-plan")).toContainText("3 teams");
  await page.locator("#run").click();
  await expect(page.locator("#candidate option")).toHaveCount(10);
  await expect(page.locator("#search-note")).toContainText("More optimal assignments exist");
});

test("relaxation distinguishes impossibility from timeout and reruns by request", async ({page})=>{
  // Three hubs give every student three neighbors at 8, but four triples cannot all contain a hub.
  const ids=Array.from({length:12},(_,i)=>"S"+i);
  const rows=ids.map((id,i)=>[id,...ids.map((_,j)=>i===j?0:i<3||j<3?8:6)]);
  await matrix(page,fixture("star.csv",[["ID",...ids],...rows].map(row=>row.join(",")).join("\n")));
  await page.locator("#method-RELAX").check();
  await expect(page.locator("#threshold")).toHaveValue("4");
  await page.locator("#seconds").fill("1");
  await page.locator("#threshold").fill("9");
  await page.locator("#run").click();
  await expect(page.locator("#search-note")).toContainText("No assignment can meet");
  await expect(page.locator("#results")).toBeHidden();
  await expect(page.locator("#method-RELAX")).toBeChecked();
  await page.locator("#retry-maximin").click();
  await expect(page.locator("#results")).toBeVisible();
  await expect(page.locator("#method-MAXIMIN")).toBeChecked();
  await page.locator("#method-RELAX").check();
  await page.locator("#threshold").fill("8");
  await page.locator("#run").click();
  await expect(page.locator("#search-note")).toContainText("within the search time");
  await expect(page.locator("#results")).toBeHidden();
  await expect(page.locator("#method-RELAX")).toBeChecked();
  await page.locator("#retry-sum").click();
  await expect(page.locator("#results")).toBeVisible();
  await expect(page.locator("#method-SUM")).toBeChecked();
});

test("invalid input is reported and 120-student search can stop and restart", async ({page})=>{
  await matrix(page,fixture("invalid.csv","ID,A,B\nA,0,3\nB,4,0\n"));
  await expect(page.locator("#matrix-note")).toContainText("not symmetric");
  await page.locator("#matrix-file input").setInputFiles(fileURLToPath(sample));
  await expect(page.locator("#method-MAXIMIN")).toBeChecked();
  await page.locator("#seconds").fill("3");
  await page.locator("#run").click();
  await expect(page.locator("#search-clock")).toBeVisible();
  await expect(page.locator("#search-note")).toContainText("candidates so far");
  await page.locator("#run").click();
  await expect(page.locator("#run")).toHaveText("Run optimization");
  await expect(page.locator("#search-note")).toContainText("Search stopped");
  await page.locator("#seconds").fill("1");
  await page.locator("#run").click();
  await expect(page.locator("#results-table tbody tr")).toHaveCount(30);
});

test("tab-separated grades accept pasted text and settings persist after reload", async ({page})=>{
  await page.locator("#demo").click();
  await page.locator("#grade-enabled").check();
  await page.locator("#grades-paste").fill("");
  await page.locator("#grades-paste").focus();
  await page.keyboard.insertText(Array.from({length:10},(_,i)=>"S"+String(i+1).padStart(2,"0")+"\t"+(90-i)).join("\n"));
  await expect(page.locator("#grade-details tbody tr")).toHaveCount(2);
  await page.locator("#continue").click();
  await page.locator("#tab-defaults").click();
  await page.locator("#exact-through").fill("10");
  await page.locator("#tab-optimize").click();
  await page.reload();
  await expect(page.locator("#exact-through")).toHaveValue("10");
});

test("search defaults and manual selection limits", async ({page})=>{
  for (const n of [10,11,20,21,25,26]) {
    const file=uniform(n);
    await matrix(page,{...file,name:"matrix-"+n+".csv"});
    await expect(page.locator("#optimizer-plan")).toContainText(n+" students");
    await expect(page.locator("#search-card select")).toHaveCount(0);
    await expect(page.locator("#method-divider")).toBeVisible({visible:n>20});
    await expect(page.locator(n<=20?"#method-EXACT":"#method-MAXIMIN")).toBeChecked();
    await expect(page.locator("#method-EXACT")).toHaveJSProperty("disabled",n>25);
    for (const method of ["MAXIMIN","RELAX","SUM"])
      await expect(page.locator("#method-"+method)).toHaveJSProperty("disabled",n<=10);
  }
});
