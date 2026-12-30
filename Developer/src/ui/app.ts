// [Yukari] Browser controller. Keep data preparation, solver requests and presentation separate from scoring rules.
declare const RESOURCES: {defaults: Settings; demoQuestionnaire: string; demoGrades: string};
declare const WORKER_SOURCE: string;

let locale: Locale = "en";
const storageKey = "yukari-3-settings-v1";
const languageKey = "yukari-3-language";
const exactThroughKey = "yukari-3-exact-through";
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => byId<HTMLInputElement>(id);
const select = (id: string) => byId<HTMLSelectElement>(id);
const visible = (id: string, show: boolean) => { byId(id).hidden = !show; };
const tr = (key: string, ...args: (string | number)[]) => translate(locale, key, ...args);
function item(tag: string, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
type Message = [string, ...(string | number)[]];
function errorMessage(error: unknown, fallback: string): Message {
  if (error instanceof Error) {
    try {
      const parsed = JSON.parse(error.message);
      if (Array.isArray(parsed) && typeof parsed[0] === "string" && Object.hasOwn(messages, parsed[0])) return parsed as Message;
    } catch { /* Non-Yukari exceptions use the caller's message. */ }
  }
  return [fallback];
}
function renderMessage(id: string, message: Message | null, tone = "") {
  const element = byId(id);
  element.hidden = !message;
  element.className = "message " + tone;
  element.textContent = message ? tr(...message) : "";
}
function smallMessage(message: Message, tone = "") {
  return item("p", tr(...message), "message " + tone);
}
function download(name: string, value: string, type: string) {
  const url = URL.createObjectURL(new Blob([value], {type}));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type FileState = {text: string; name: string} | {error: Message; name: string} | null;
/** [Yukari] Handle user-selected files and demo inputs through the same control lifecycle. */
function fileControl(id: string, labelKey: string, accept: string,
                     update: (state: FileState) => void, primaryAction?: HTMLButtonElement) {
  const outer = byId(id);
  const drop = document.createElement("label");
  drop.className = "drop";
  const caption = item("span");
  caption.dataset.t = primaryAction ? "questionnaireDrop" : accept === ".json" ? "dropJson" : "drop";
  const chooser = document.createElement("input");
  chooser.type = "file"; chooser.accept = accept === ".json" ? ".json,application/json" : ".csv,text/csv,text/plain";
  chooser.className = "visually-hidden";
  const name = item("small");
  const action = primaryAction ?? document.createElement("button");
  drop.append(caption, chooser, name);
  if (primaryAction) {
    outer.append(drop);
  } else {
    const title = item("strong");
    title.dataset.t = labelKey;
    const actions = item("div", "", "file-row");
    action.type = "button";
    action.dataset.t = "remove";
    actions.append(action);
    outer.append(title, drop, actions);
  }
  let revision = 0, hasSelection = false;
  function showSelection(filename: string, sample = false) {
    hasSelection = sample || Boolean(filename);
    if (sample) name.dataset.t = "demoSource";
    else delete name.dataset.t;
    name.textContent = sample ? tr("demoSource") : filename;
    if (primaryAction) {
      const key = hasSelection ? "clearData" : "chooseFile";
      action.dataset.t = key;
      action.textContent = tr(key);
    } else action.hidden = !hasSelection;
  }
  function clear() {
    revision++;
    chooser.value = "";
    showSelection("");
  }
  function selectSample() {
    clear();
    showSelection("", true);
  }
  async function load(file: File) {
    const request = ++revision;
    showSelection(file.name);
    try {
      const text = new TextDecoder("utf-8", {fatal: true}).decode(await file.arrayBuffer());
      if (request === revision) update({text, name: file.name});
    } catch {
      if (request === revision) update({error: ["utf8"], name: file.name});
    }
  }
  chooser.addEventListener("change", () => {
    const file = chooser.files?.[0];
    if (!file) return;
    if (primaryAction) chooser.value = "";
    void load(file);
  });
  drop.addEventListener("dragover", event => { event.preventDefault(); drop.classList.add("drag"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("drag"));
  drop.addEventListener("drop", event => {
    event.preventDefault(); drop.classList.remove("drag");
    const file = event.dataTransfer?.files[0]; if (file) void load(file);
  });
  action.addEventListener("click", () => {
    if (primaryAction && !hasSelection) chooser.click();
    else { clear(); update(null); }
  });
  showSelection("");
  return {clear, selectSample};
}

function table(headers: string[], rows: (string | number)[][], rowHeading = false) {
  const result = document.createElement("table");
  const head = result.createTHead().insertRow();
  for (const label of headers) {
    const cell = item("th", label); cell.setAttribute("scope", "col"); head.append(cell);
  }
  const body = result.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    values.forEach((value, index) => {
      const cell = item(rowHeading && index === 0 ? "th" : "td", String(value));
      if (rowHeading && index === 0) cell.setAttribute("scope", "row");
      row.append(cell);
    });
  }
  return result;
}
function matrixPreview(id: string, data: () => Dataset | null) {
  const container = byId(id), details = container.closest("details")!;
  function refresh() {
    container.replaceChildren();
    const values = data();
    if (details.open && values) {
      container.append(table(["ID", ...values.ids], values.values.map((row, i) => [values.ids[i], ...row]), true));
    }
  }
  details.addEventListener("toggle", refresh);
  return refresh;
}

let settings = structuredClone(RESOURCES.defaults);
let settingsMessage: Message | null = null;
let settingsError = false;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) settings = validateSettings(JSON.parse(saved));
} catch (error) {
  settingsMessage = errorMessage(error, error instanceof SyntaxError ? "settingsFormat" : "storageUnavailable");
  settingsError = true;
}
/** [Yukari] Persist configuration independently of the current roster and search results. */
function storeSettings(note?: Message) {
  settingsError = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings));
    settingsMessage = note ?? ["saved"];
  } catch {
    settingsMessage = ["storageUnavailable"];
  }
}
const referenceInputs: {key: "preference" | "adjustment"; i: number; j: number; field: HTMLInputElement}[] = [];
const pointKeys = ["grade_points", "suppression_points", "promotion_points"] as const;
const pointInputs = new Map<typeof pointKeys[number], HTMLInputElement>();
function syncSettingsInputs() {
  for (const {key, i, j, field} of referenceInputs) field.value = String(settings[key][i][j]);
  for (const [key, field] of pointInputs) field.value = String(settings[key]);
  referenceInputs.forEach(({field}) => field.removeAttribute("aria-invalid"));
  pointInputs.forEach(field => field.removeAttribute("aria-invalid"));
}
function editSettings(field: HTMLInputElement, apply: (next: Settings, value: number) => void) {
  const next = structuredClone(settings);
  try {
    apply(next, field.valueAsNumber);
    settings = validateSettings(next);
    syncSettingsInputs();
    storeSettings();
    refresh();
  } catch (error) {
    field.setAttribute("aria-invalid", "true");
    settingsMessage = errorMessage(error, "settingsFormat");
    settingsError = true;
    renderMessage("settings-note", settingsMessage, "error");
  }
}
for (const key of ["preference", "adjustment"] as const) {
  const title = item("h3"); title.dataset.t = key;
  const matrix = table(["", "1", "2", "3", "4", "5"], Array.from({length: 5}, (_, i) => [i + 1, "", "", "", "", ""]), true);
  matrix.className = "ref-table";
  matrix.tBodies[0].querySelectorAll("tr").forEach((row, i) => {
    for (let j = 0; j < 5; j++) {
      const field = document.createElement("input"); field.type = "number"; field.step = "1";
      field.setAttribute("aria-label", (i + 1) + " × " + (j + 1));
      if (key === "preference") { field.min = "1"; field.max = "10"; }
      field.addEventListener("change", () => editSettings(field, (next, value) => { next[key][i][j] = next[key][j][i] = value; }));
      field.addEventListener("blur", () => { if (field.hasAttribute("aria-invalid")) syncSettingsInputs(); });
      row.children[j + 1].append(field);
      referenceInputs.push({key, i, j, field});
    }
  });
  byId("reference-inputs").append(title, matrix);
}
for (const key of pointKeys) {
  const label = item("label"), text = item("span"), field = document.createElement("input");
  text.dataset.t = key; field.type = "number"; field.step = "1";
  if (key === "promotion_points") field.min = "0"; else field.max = "0";
  field.addEventListener("change", () => editSettings(field, (next, value) => { next[key] = value; }));
  field.addEventListener("blur", () => { if (field.hasAttribute("aria-invalid")) syncSettingsInputs(); });
  label.append(text, field); byId("points-inputs").append(label); pointInputs.set(key, field);
}
syncSettingsInputs();

function makePlan(id: string) {
  const wrapper = byId(id);
  const controls = item("div", "", "plan-controls");
  const label = (key: string, field: HTMLElement) => {
    const label = item("label"), span = item("span");
    span.dataset.t = key; label.append(span, field); return label;
  };
  const m = document.createElement("input"); m.type = "number"; m.min = "2"; m.max = "15"; m.step = "1";
  const mode = document.createElement("select");
  for (const key of ["automatic", "manual"]) {
    const option = document.createElement("option"); option.value = key; option.dataset.t = key; mode.append(option);
  }
  const t = document.createElement("input"); t.type = "number"; t.min = "2"; t.step = "1"; t.value = "2";
  const tLabel = label("teamCount", t); tLabel.hidden = true;
  const preview = item("div", "", "plan-preview");
  preview.setAttribute("aria-live", "polite");
  controls.append(label("baseline", m), label("countMode", mode), tLabel); wrapper.append(controls, preview);
  let students = -1;
  for (const field of [m, t, mode]) field.addEventListener("input", () => {
    tLabel.hidden = mode.value !== "manual";
    if (!t.value && field === mode) t.value = "2";
    refresh();
  });
  return {
    compute(n: number) {
      if (students !== n) { students = n; m.value = n < 16 ? "3" : "4"; }
      const plan = teamPlan(n, m.valueAsNumber, mode.value === "manual" ? t.valueAsNumber : null);
      renderPlan(preview, plan, n);
      return plan;
    }
  };
}
function renderPlan(host: HTMLElement, plan: Plan, n: number) {
  host.replaceChildren();
  if (plan.counts.length) host.append(
    item("strong", plan.counts.map(([size, count]) => tr("breakdown", count, size)).join(" · ")),
    item("div", tr("planTotal", plan.teams, n))
  );
  if (plan.above) host.append(smallMessage(["autoAbove"]));
  for (const [key, ...args] of plan.issues) host.append(smallMessage([key, ...args], "warning"));
  if (plan.issues.length) host.append(item("p", tr("adjustPlan")));
}
const prepareControls = makePlan("prepare-plan");
const optimizeControls = makePlan("optimizer-plan");

let questionnaire: Questionnaire | null = null;
let questionnaireError: Message | null = null, fileGrades: FileState = null;
let uploadedMatrix: Dataset | null = null, uploadedMatrixError: Message | null = null;
let prepared: Dataset | null = null, planPrepared: Plan | null = null, activeData: Dataset | null = null;
let activeSearch: Search | null = null;
let runKey = "";
let topCountEdited = false;
type SearchOutput = {data: Dataset; candidates: Groups[]; mode: Mode; seconds: number; interrupted: boolean; relaxation?: Relaxation};
type Job = {worker: Worker; url: string; data: Dataset; search: Search; latest: Groups[]; relaxation?: Relaxation; started: number; stopping: boolean; clock: number; timer?: number};
let job: Job | null = null, output: SearchOutput | null = null;
let searchMessage: Message | null = null, searchTone = "";
let offerRelaxRetry = false;

const prepareTable = matrixPreview("prepared-table", () => prepared);
const optimizeTable = matrixPreview("optimizer-table", () => activeData);

function setQuestionnaire(state: FileState, demo = false) {
  methodContext = "";
  questionnaire = null; questionnaireError = null; fileGrades = null; topCountEdited = false;
  gradePicker.clear();
  byId<HTMLTextAreaElement>("grades-paste").value = demo ? RESOURCES.demoGrades : "";
  if (state && "error" in state) questionnaireError = state.error;
  else if (state) {
    try { questionnaire = readQuestionnaire(state.text); }
    catch (error) { questionnaireError = errorMessage(error, "badCSV"); }
  }
  refresh();
}
const questionnairePicker = fileControl("questionnaire-file", "questionnaire", ".csv", setQuestionnaire,
  byId<HTMLButtonElement>("questionnaire-action"));
const gradePicker = fileControl("grade-file", "gradesCSV", ".csv", state => { fileGrades = state; refresh(); });
fileControl("matrix-file", "matrixCSV", ".csv", state => {
  methodContext = "";
  uploadedMatrix = null; uploadedMatrixError = null;
  if (state && "error" in state) uploadedMatrixError = state.error;
  else if (state) {
    try { uploadedMatrix = readMatrix(state.text); }
    catch (error) { uploadedMatrixError = errorMessage(error, "badCSV"); }
  }
  refresh();
});
const settingsPicker = fileControl("settings-file", "importSettings", ".json", state => {
  if (!state) return;
  try {
    if ("error" in state) { settingsMessage = state.error; settingsError = true; }
    else {
      settings = validateSettings(JSON.parse(state.text)); syncSettingsInputs();
      storeSettings(["settingsLoaded"]); settingsPicker.clear();
    }
  } catch (error) {
    settingsMessage = errorMessage(error, "settingsFormat"); settingsError = true;
  }
  refresh();
});

/** [Yukari] Translate questionnaire data and optional rules into the matrix previewed before optimization. */
function renderPrepare() {
  renderMessage("questionnaire-note", questionnaireError ?? (questionnaire ? ["planTotalStudents", questionnaire.ids.length] : null),
    questionnaireError ? "error" : "");
  visible("prepare-plan-card", Boolean(questionnaire));
  visible("prepare-data-card", Boolean(questionnaire));
  renderMessage("settings-note", settingsMessage, settingsError ? "error" : "");
  prepared = null; planPrepared = null;
  if (questionnaire) {
    planPrepared = prepareControls.compute(questionnaire.ids.length);
    const gradeOn = input("grade-enabled").checked;
    visible("grade-fields", gradeOn);
    const count = input("top-count");
    count.max = String(planPrepared.teams);
    if (!topCountEdited && planPrepared.sizes.length) count.value = String(Math.min(2, planPrepared.teams));
    const k = count.valueAsNumber;
    visible("grade-inputs", k > 1);
    byId<HTMLTextAreaElement>("grades-paste").disabled = fileGrades !== null;
    const gradeDetails = byId("grade-details"); gradeDetails.replaceChildren();
    const adjustments: Adjustment[] = [];
    let valid = true;
    if (gradeOn) {
      if (k > 1 && k * 5 > questionnaire.ids.length) gradeDetails.append(smallMessage(["gradeWarn"], "warning"));
      try {
        if (k > 1 && planPrepared.issues.length) fail("adjustPlan");
        const pasted = byId<HTMLTextAreaElement>("grades-paste").value;
        if (k > 1 && fileGrades && "error" in fileGrades) throw new Error(JSON.stringify(fileGrades.error));
        const text = fileGrades && "text" in fileGrades ? fileGrades.text : pasted;
        const {ranked, tie} = rankGrades(text, questionnaire.ids, k, planPrepared.teams);
        if (tie) gradeDetails.append(smallMessage(["rankTie"], "warning"));
        if (ranked.length) {
          gradeDetails.append(table([tr("id"), tr("gradeScoreLabel")], ranked, true));
          adjustments.push({ids: new Set(ranked.map(([id]) => id)), points: settings.grade_points});
        }
      } catch (error) { valid = false; gradeDetails.append(smallMessage(errorMessage(error, "badCSV"), "error")); }
    }
    for (const [kind, points] of [["suppress", settings.suppression_points], ["promote", settings.promotion_points]] as const) {
      const on = input(kind + "-enabled").checked, details = byId(kind + "-details");
      visible(kind + "-fields", on); details.replaceChildren();
      if (!on) continue;
      try {
        const matching = matchingIds(questionnaire.ids, input(kind + "-pattern").value);
        const summary = item("p", tr("matches", matching.length));
        if (matching.length) {
          summary.append(item("small", " · " + matching.slice(0, 10).join(", ") + (matching.length > 10 ? " …" : "")));
        }
        details.append(summary);
        adjustments.push({ids: new Set(matching), points});
      } catch (error) { valid = false; details.append(smallMessage(errorMessage(error, "regexInvalid"), "error")); }
    }
    if (valid) prepared = buildMatrix(questionnaire, settings, adjustments);
  }
  visible("prepared-output", Boolean(prepared));
  byId<HTMLButtonElement>("continue").disabled = !prepared || !planPrepared?.sizes.length;
  if (!byId("prepare").hidden) prepareTable();
}

let methodContext = "";
const selectedMethod = () => document.querySelector<HTMLInputElement>('input[name="method"]:checked')!.value;
/** [Yukari] Encode an explicit method choice. EXACT uses MAXIMIN with the exact solver enabled through its hard cap. */
function readSearch(data: Dataset, plan: Plan | null): Search | null {
  if (!plan?.sizes.length) return null;
  const method = selectedMethod();
  const mode = (method === "EXACT" ? "MAXIMIN" : method) as Mode;
  const search: Search = {values: data.values, sizes: plan.sizes, mode,
    threshold: input("threshold").valueAsNumber, exactThrough: method === "EXACT" ? MAX_EXACT_STUDENTS : 0,
    seconds: input("seconds").valueAsNumber,
    limit: input("limit").valueAsNumber};
  try { checkSearch(search); return search; } catch { return null; }
}

/** [Yukari] Resolve the active data source and reflect the available search methods in the controls. */
function renderOptimize() {
  byId("exact-through-help").textContent = tr("exactThroughHelp", DEFAULT_EXACT_THROUGH, MAX_EXACT_STUDENTS);
  renderMessage("cutoff-error", validCutoff(exactThroughField.valueAsNumber) ? null : ["exactThroughInvalid", MAX_EXACT_STUDENTS], "error");
  const usingPrepared = select("source").value === "prepared";
  activeData = usingPrepared ? prepared : uploadedMatrix;
  activeSearch = null;
  visible("matrix-upload", !usingPrepared);
  const noPrepared = usingPrepared && (!prepared || !planPrepared?.sizes.length);
  const displayData = Boolean(activeData) && !noPrepared;
  renderMessage("matrix-note", noPrepared ? ["noPrepared"] : usingPrepared ? null : uploadedMatrixError,
    !usingPrepared && uploadedMatrixError ? "error" : "");
  visible("optimizer-plan-card", displayData);
  visible("search-card", displayData);
  visible("optimizer-plan", !usingPrepared);
  visible("prepared-plan-summary", usingPrepared);
  let calculationKey = "";
  let invalidOptions: Message | null = null;
  if (activeData && displayData) {
    const plan = usingPrepared ? planPrepared : optimizeControls.compute(activeData.ids.length);
    if (usingPrepared && plan) renderPlan(byId("prepared-plan-summary"), plan, activeData.ids.length);
    const n = activeData.ids.length;
    const context = [usingPrepared, n, cutoff].join("/");
    input("method-EXACT").disabled = n > MAX_EXACT_STUDENTS;
    for (const name of ["MAXIMIN", "RELAX", "SUM"]) input("method-" + name).disabled = n <= 10;
    visible("heuristic-disabled", n <= 10);
    visible("exact-disabled", n > MAX_EXACT_STUDENTS);
    if (methodContext !== context) {
      methodContext = context;
      input(n <= cutoff ? "method-EXACT" : "method-MAXIMIN").checked = true;
    }
    const relaxed = selectedMethod() === "RELAX";
    const heuristic = selectedMethod() !== "EXACT";
    visible("method-divider", heuristic);
    visible("heuristic-fields", heuristic);
    visible("candidate-limit-help", heuristic);
    visible("threshold-field", relaxed);
    activeSearch = readSearch(activeData, plan);
    if (plan?.sizes.length && !activeSearch) invalidOptions = ["invalidSearch"];
    if (activeSearch) calculationKey = JSON.stringify([activeData.ids, activeData.assignmentId, activeSearch]);
  }
  if (runKey !== calculationKey && (runKey || job || output)) {
    const wasRunning = Boolean(job);
    if (job) dispose(job);
    if (wasRunning || output || searchMessage) { searchMessage = ["updated"]; searchTone = ""; }
    output = null;
    offerRelaxRetry = false;
  }
  runKey = calculationKey;
  const action = byId<HTMLButtonElement>("run");
  action.textContent = tr(job ? "stop" : "run");
  action.disabled = job ? job.stopping : !activeSearch;
  renderSearchClock();
  if (!byId("optimize").hidden) optimizeTable();
  renderMessage("search-note", invalidOptions ?? searchMessage, invalidOptions ? "warning" : searchTone);
  visible("relax-retry", offerRelaxRetry && !job && !invalidOptions && activeSearch?.mode === "RELAX");
}

/** [Yukari] Normalize all pairs and within-team pairs separately so their histograms are comparable. */
function histogram(data: Dataset, groups: Groups) {
  const labels = [tr("allPairs"), tr("teamPairs")];
  const all = Array<number>(11).fill(0), assigned = Array<number>(11).fill(0);
  for (let i = 0; i < data.values.length; i++) for (let j = i + 1; j < data.values.length; j++) all[data.values[i][j]]++;
  for (const group of groups) eachPair(group, (a, b) => assigned[data.values[a][b]]++);
  const totalAll = all.reduce((a, b) => a + b, 0), totalAssigned = assigned.reduce((a, b) => a + b, 0);
  const max = Math.max(...all.map(value => value / totalAll), ...assigned.map(value => value / totalAssigned));
  const host = byId("histogram");
  const legend = item("div", "", "chart-legend"), plot = item("div", "", "chart");
  labels.forEach((label, i) => legend.append(item("span", label, "legend-key" + (i ? " within" : ""))));
  for (let score = 1; score <= 10; score++) {
    const bin = item("div", "", "chart-bin"), bars = item("div", "", "chart-bars");
    [all[score] / totalAll, assigned[score] / totalAssigned].forEach((fraction, i) => {
      const bar = document.createElement("progress");
      bar.max = max; bar.value = fraction; bar.className = i ? "within" : "";
      const label = labels[i] + " · " + score + " · " + (fraction * 100).toFixed(1) + "%";
      bar.setAttribute("aria-label", label); bar.title = label; bars.append(bar);
    });
    bin.append(bars, item("span", String(score))); plot.append(bin);
  }
  const details = item("details");
  details.append(item("summary", tr("score") + " · " + labels.join(" / ")),
    table([tr("score"), ...labels], Array.from({length: 10}, (_, i) => [i + 1,
      all[i + 1] + " (" + (100 * all[i + 1] / totalAll).toFixed(1) + "%)",
      assigned[i + 1] + " (" + (100 * assigned[i + 1] / totalAssigned).toFixed(1) + "%)"]), true));
  host.replaceChildren(item("h3", tr("histogram")), legend, plot, details);
}

function renderResults() {
  visible("results", Boolean(output));
  byId<HTMLButtonElement>("export-all").disabled = (output?.candidates.length ?? 0) < 2;
  if (!output) return;
  const selector = select("candidate"), selected = Math.min(Number(selector.value), output.candidates.length - 1) || 0;
  selector.replaceChildren();
  output.candidates.forEach((groups, i) => {
    const score = scoreGroups(output!.data.values, groups);
    const option = item("option", String(i + 1) + " · " + tr("scoreMin") + " " + score.minimum + " · " + tr("scoreTotal") + " " + score.total) as HTMLOptionElement;
    option.value = String(i); selector.append(option);
  });
  selector.value = String(selected);
  visible("candidate-field", output.candidates.length > 1);
  visible("candidate-order", output.candidates.length > 1);
  byId("candidate-order").textContent = tr("rankTotal");
  const groups = output.candidates[selected], score = scoreGroups(output.data.values, groups);
  const metrics: [string, string | number][] = [["scoreMin", score.minimum], ["scoreTotal", score.total], ["scoreMean", formattedMean(score)]];
  const relaxation = output.relaxation;
  if (relaxation?.adopted !== undefined) metrics.unshift(["adoptedFloor", relaxation.adopted]);
  renderMessage("relax-note", relaxation?.adopted !== undefined && relaxation.adopted < relaxation.upper
    ? ["relaxLowered", relaxation.upper] : null);
  byId("scores").replaceChildren(...metrics.map(([key, value]) => {
    const element = item("span", tr(String(key))); element.append(item("strong", String(value))); return element;
  }));
  byId("results-table").replaceChildren(table([tr("team"), tr("size"), tr("members"), tr("scoreMin"), tr("scoreTotal")],
    groups.map((group, i) => {
      const score = scoreGroups(output!.data.values, [group]);
      return [i + 1, group.length, group.map(id => output!.data.ids[id]).join("; "), score.minimum, score.total];
    }), true));
  histogram(output.data, groups);
}
function renderSearchClock() {
  const clock = byId("search-clock");
  clock.hidden = !job;
  if (job) {
    const elapsed = Math.floor((performance.now() - job.started) / 100) / 10;
    const label = tr("searchClock", elapsed.toFixed(1));
    if (clock.textContent !== label) clock.textContent = label;
  }
}

function dispose(current: Job) {
  current.worker.terminate(); URL.revokeObjectURL(current.url);
  clearInterval(current.clock);
  if (current.timer !== undefined) clearTimeout(current.timer);
  if (job === current) job = null;
}
/** [Yukari] Finalize a search and prepare the retained candidates for display. */
function finish(current: Job, candidates: Groups[], interrupted: boolean, seconds: number, hasMore = false,
                relaxation?: Relaxation) {
  if (job !== current) return;
  dispose(current);
  offerRelaxRetry = !interrupted && !candidates.length &&
    (relaxation?.status === "impossible" || relaxation?.status === "timeout");
  if (!candidates.length) {
    searchTone = "warning";
    searchMessage = [interrupted ? "noStopped" : relaxation?.status === "impossible" ? "relaxImpossible" : "noFound"];
  } else {
    const ordered = rankCandidates(current.data.values, candidates);
    output = {data: current.data, candidates: ordered, mode: current.search.mode, seconds, interrupted, relaxation};
    select("candidate").value = "";
    searchTone = "";
    searchMessage = interrupted ? ["interrupted"] :
      [hasMore ? "exactMore" : usesHeuristic(current.search) ? "elapsed" : "exactElapsed", seconds.toFixed(2), candidates.length];
  }
  renderOptimize(); renderResults();
}

/** [Yukari] Start the worker for the current search and handle progress, completion and error messages. */
function begin() {
  if (!activeSearch || !activeData || job) return;
  const data = activeData, search = activeSearch;
  output = null;
  offerRelaxRetry = false;
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], {type: "application/javascript"}));
  try {
    const worker = new Worker(url);
    const current: Job = {worker, url, data, search, started: performance.now(), latest: [], stopping: false,
      clock: window.setInterval(renderSearchClock, 100)};
    job = current;
    searchMessage = ["searching"]; searchTone = "";
    worker.onmessage = event => {
      if (job !== current) return;
      const message = event.data;
      if (message.type === "progress") {
        current.latest = message.candidates;
        current.relaxation = message.relaxation;
        if (!current.stopping) {
          const targets = current.relaxation?.attempted;
          searchMessage = targets?.length && !current.latest.length
            ? ["relaxTrying", targets[targets.length - 1]] : ["searchingFound", current.latest.length];
        }
        renderMessage("search-note", searchMessage);
      } else if (message.type === "result") finish(current, message.candidates, message.interrupted, message.seconds, message.hasMore, message.relaxation);
      else {
        dispose(current); searchMessage = errorMessage(new Error(message.error), "workerError");
        searchTone = "error"; renderOptimize();
      }
    };
    worker.onerror = event => {
      event.preventDefault();
      if (job !== current) return;
      dispose(current); searchMessage = ["workerError"]; searchTone = "error"; renderOptimize();
    };
    worker.postMessage({type: "search", search});
  } catch {
    if (job?.url === url) dispose(job); else URL.revokeObjectURL(url);
    searchMessage = ["workerError"]; searchTone = "error";
  }
  renderOptimize(); renderResults();
}

/** [Yukari] End exact search immediately. Give a heuristic worker time to return its latest feasible candidates. */
function stop() {
  const current = job;
  if (!current || current.stopping) return;
  if (!usesHeuristic(current.search)) {
    finish(current, [], true, (performance.now() - current.started) / 1000);
    return;
  }
  current.stopping = true;
  searchMessage = ["stopping"]; searchTone = "";
  current.worker.postMessage({type: "stop"});
  current.timer = window.setTimeout(() => finish(current, current.latest, true, (performance.now() - current.started) / 1000, false, current.relaxation), 300);
  renderOptimize();
}

function refresh() { renderPrepare(); renderOptimize(); renderResults(); }
const tabs = ["prepare", "optimize", "defaults"] as const;
function changeTab(destination: typeof tabs[number], focus = false) {
  for (const key of tabs) {
    const active = key === destination, tab = byId("tab-" + key);
    visible(key, active); tab.setAttribute("aria-selected", String(active)); tab.tabIndex = active ? 0 : -1;
    if (active && focus) tab.focus();
  }
  if (destination === "prepare") prepareTable(); else if (destination === "optimize") optimizeTable();
}

function applyLocale(next: Locale) {
  locale = next; document.documentElement.lang = next; select("language").value = next;
  document.querySelectorAll<HTMLElement>("[data-t]").forEach(element => { element.textContent = tr(element.dataset.t!); });
  refresh();
}
function browserLocale(): Locale {
  for (const value of navigator.languages ?? [navigator.language]) {
    const lang = value.toLowerCase().split("-")[0];
    if (lang === "ja" || lang === "id" || lang === "en") return lang;
    if (lang === "in") return "id";
  }
  return "en";
}

const validCutoff = (n: number) => validExactThrough(n) && n >= 10;
const exactThroughField = input("exact-through");
exactThroughField.max = String(MAX_EXACT_STUDENTS);
exactThroughField.value = String(DEFAULT_EXACT_THROUGH);
try {
  const saved = localStorage.getItem(exactThroughKey);
  if (saved !== null && /^\d+$/.test(saved) && validExactThrough(Number(saved))) exactThroughField.value = String(Math.max(10, Number(saved)));
} catch { /* The session can still use a custom limit. */ }
let cutoff = exactThroughField.valueAsNumber;
exactThroughField.addEventListener("input", () => {
  if (validCutoff(exactThroughField.valueAsNumber)) cutoff = exactThroughField.valueAsNumber;
  refresh();
});
exactThroughField.addEventListener("change", () => {
  const value = exactThroughField.valueAsNumber;
  if (!validCutoff(value)) {
    exactThroughField.value = String(cutoff);
    refresh();
    return;
  }
  cutoff = value;
  try { localStorage.setItem(exactThroughKey, String(value)); } catch { /* Session only. */ }
  refresh();
});

let initialLocale = browserLocale();
try {
  const saved = localStorage.getItem(languageKey);
  if (saved === "en" || saved === "ja" || saved === "id") initialLocale = saved;
} catch { /* The session can still switch languages. */ }
select("language").addEventListener("change", event => {
  const lang = (event.target as HTMLSelectElement).value as Locale;
  try { localStorage.setItem(languageKey, lang); } catch { /* Session only. */ }
  applyLocale(lang);
});
for (const key of tabs) byId("tab-" + key).addEventListener("click", () => changeTab(key));
document.querySelector(".tabs")!.addEventListener("keydown", event => {
  const key = (event as KeyboardEvent).key;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  event.preventDefault();
  const index = tabs.findIndex(name => !byId(name).hidden);
  const destination = key === "Home" ? tabs[0] : key === "End" ? tabs[tabs.length - 1]
    : tabs[(index + (key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length];
  changeTab(destination, true);
});
byId("continue").addEventListener("click", () => {
  select("source").value = "prepared"; refresh(); changeTab("optimize", true);
});
byId("demo").addEventListener("click", () => {
  questionnairePicker.selectSample();
  setQuestionnaire({text: RESOURCES.demoQuestionnaire, name: ""}, true);
});
byId("reset-settings").addEventListener("click", () => {
  exactThroughField.value = String(DEFAULT_EXACT_THROUGH);
  exactThroughField.dispatchEvent(new Event("change"));
  settings = structuredClone(RESOURCES.defaults); syncSettingsInputs(); storeSettings(); refresh();
});
byId("export-settings").addEventListener("click", () => {
  download("yukari_settings.json", JSON.stringify(settings, null, 2) + "\n", "application/json");
});
byId("download-matrix").addEventListener("click", () => {
  if (prepared) download("yukari_compatibility.csv", matrixCSV(prepared), "text/csv;charset=utf-8");
});
input("top-count").addEventListener("input", () => { topCountEdited = true; refresh(); });
for (const id of ["grade-enabled", "grades-paste", "suppress-enabled", "suppress-pattern",
  "promote-enabled", "promote-pattern", "source", "threshold", "seconds", "limit"]) {
  byId(id).addEventListener("input", refresh);
}
document.querySelectorAll('input[name="method"]').forEach(field => field.addEventListener("change", refresh));
byId("run").addEventListener("click", () => { if (job) stop(); else begin(); });
select("candidate").addEventListener("change", renderResults);
for (const [id, mode] of [["retry-maximin", "MAXIMIN"], ["retry-sum", "SUM"]]) {
  byId(id).addEventListener("click", () => {
    if (!offerRelaxRetry || job || activeSearch?.mode !== "RELAX") return;
    input("method-" + mode).checked = true;
    refresh();
    begin();
  });
}

/** [Yukari] Choose between the current assignment and the full retained list. */
function exportResults(all: boolean) {
  if (!output || (all && output.candidates.length < 2)) return;
  const candidates = all ? output.candidates : [output.candidates[Number(select("candidate").value)]];
  const name = all ? "yukari_team_candidates.csv" : "yukari_team_assignment.csv";
  download(name, resultCSV(output.data, candidates, output.mode, all), "text/csv;charset=utf-8");
}
byId("export-all").addEventListener("click", () => exportResults(true));
byId("export-result").addEventListener("click", () => exportResults(false));
changeTab("prepare");
applyLocale(initialLocale);

