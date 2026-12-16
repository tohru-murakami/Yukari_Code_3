// Embed the benchmark kernel and fixtures in a separate offline probe. This is not the distribution build.
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const [repo = fileURLToPath(new URL("../../", import.meta.url)),
  output = fileURLToPath(new URL("yukari-offline-check.html", import.meta.url))] = process.argv.slice(2);
const source = readFileSync(new URL("bench.ts", import.meta.url), "utf8");
const core = stripTypeScriptTypes(source.slice(source.indexOf("type Matrix"), source.indexOf("const [repo, run, input]")));
const examples = [14, 120].map(n =>
  readFileSync(join(repo, "Developer", "benchmarks", "fixtures", `compatibility_${n}.csv`), "utf8"));

// This probe uses a Blob URL so it has no network destination even if CSP fails.
const probe = `
async function blockedFetch() {
  const probe = URL.createObjectURL(new Blob(["local probe"]));
  try {
    await fetch(probe);
    return false;
  } catch {
    return true;
  } finally {
    URL.revokeObjectURL(probe);
  }
}`;

const worker = core + probe + `
self.onmessage = async ({data}) => {
  try {
    const {small, large} = data;
    const smallResult = exact(small, "MAXIMIN");
    const largeResult = heuristic(large, 2, 5, Infinity);
    const blocked = await blockedFetch();
    self.postMessage({small: smallResult, large: largeResult, blocked});
  } catch (error) {
    self.postMessage({error: String(error)});
  }
};`;

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; worker-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Yukari Offline RUNNING</title>
<style>
body{font:17px/1.65 system-ui,sans-serif;color:#202630;background:#f5f6f8;max-width:42rem;margin:4rem auto;padding:0 1.5rem}h1{font-size:1.7rem}p{max-width:38rem}a{color:#184a8a}
</style>
</head>
<body>
<h1>Yukari オフライン起動テスト</h1>
<p id="status" role="status">14人と120人の模擬データを検証しています。約5秒かかります。</p>
<ul id="result"></ul>
<script>
${probe}
const examples = ${JSON.stringify(examples)};
const source = ${JSON.stringify(worker)};
const status = document.getElementById("status");
const list = document.getElementById("result");
async function readExample(text, count) {
  const file = new File([text], "compatibility_" + count + ".csv", {type:"text/csv"});
  const lines = (await file.text()).trim().split(/\\r?\\n/);
  const ids = lines.shift().split(",").slice(1);
  const values = lines.map(line => line.split(",").slice(1).map(Number));
  if (ids.length !== count || values.length !== count || values.some(row => row.length !== count)) {
    throw Error("CSVの人数が一致しません");
  }
  return {ids, values};
}
function runWorker(data) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([source], {type: "text/javascript"}));
    const worker = new Worker(url);
    function close() { worker.terminate(); URL.revokeObjectURL(url); clearTimeout(timer); }
    const timer = setTimeout(() => { close(); reject(Error("計算の応答がありません")); }, 15000);
    worker.onmessage = event => {
      close();
      if (event.data.error) reject(Error(event.data.error));
      else resolve(event.data);
    };
    worker.onerror = event => { close(); reject(Error(event.message)); };
    worker.postMessage(data);
  });
}
async function makeDownload(ids, groups, size, stats) {
  const rows = ["Team,Team Size,Members"];
  for (const [i, group] of groups.entries()) {
    rows.push((i+1)+","+group.length+',"' + group.map(student => ids[student]).join(";") + '"');
  }
  const text = rows.join("\\r\\n");
  const blob = new Blob([text], {type:"text/csv; charset=utf-8"});
  if ((await blob.text()) !== text) throw Error("結果CSVを再読込できません");
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "yukari-offline-sample-" + size + ".csv";
  a.textContent = size + "人の結果CSVを保存";
  li.append(a, "（" + groups.length + "班、最低相性 " + stats.minimum + "、総和 " + stats.total + "）");
  list.append(li);
}
(async () => {
  if (location.protocol !== "file:") throw Error("配布HTMLを直接開いてください");
  const [small, large, pageBlocked] = await Promise.all([
    readExample(examples[0], 14), readExample(examples[1], 120), blockedFetch(),
  ]);
  const r = await runWorker({small: small.values, large: large.values});
  if (!pageBlocked || !r.blocked) throw Error("通信制限の確認に失敗しました");
  if (r.small.minimum !== 8 || r.small.total !== 120 || r.small.groups.length !== 5
      || r.large.groups.length !== 30 || r.large.candidates !== 10) throw Error("班分け結果が期待値と異なります");
  await makeDownload(small.ids, r.small.groups, 14, r.small);
  await makeDownload(large.ids, r.large.groups, 120, r.large);
  const httpAssets = performance.getEntriesByType("resource").filter(e => /^https?:/i.test(e.name)).length;
  if (httpAssets) throw Error("HTTPで読み込まれた資材があります");
  status.textContent = "検証に成功しました。HTML直接起動、CSV読み込み、班分け、CSV生成を完了しました。";
  document.title = "Yukari Offline PASS | file | CSVs 5+30 | network blocked | min/total "
    + r.small.minimum + "/" + r.small.total + "; " + r.large.minimum + "/" + r.large.total;
})().catch(error => {
  status.textContent = error.message;
  document.title = "Yukari Offline FAIL | " + error.message;
});
</script>
</body>
</html>`;
writeFileSync(output, html);
