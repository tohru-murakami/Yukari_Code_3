// [Yukari] Input and scoring. Student IDs connect files; integer indices connect the matrix to the solver.
type Matrix = number[][];
type Dataset = {ids: string[]; values: Matrix; assignmentId?: string};
type Questionnaire = {ids: string[]; ratings: Map<string, number[]>; columns: Map<string, number>; assignmentId?: string};
type Settings = {preference: Matrix; adjustment: Matrix; grade_points: number; suppression_points: number; promotion_points: number};
type Adjustment = {ids: Set<string>; points: number};
type Plan = {counts: [number, number][]; sizes: number[]; teams: number; issues: string[][]; above: boolean};

function fail(key: string, ...args: (number | string)[]): never {
  throw new Error(JSON.stringify([key, ...args]));
}

/** [Yukari] Parse quoted fields before interpreting IDs, missing responses or numeric values. */
function parseCSV(source: string, delimiter = ","): string[][] {
  const text = source.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [], cell = "", state = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (state === 1) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') state = 2;
      else cell += char;
      continue;
    }
    if (char === delimiter || char === "\r" || char === "\n") {
      row.push(cell.trim());
      cell = ""; state = 0;
      if (char !== delimiter) {
        rows.push(row); row = [];
        if (char === "\r" && text[i + 1] === "\n") i++;
      }
    } else if (state === 2) fail("badCSV");
    else if (char === '"' && !cell) state = 1;
    else cell += char;
  }
  if (state === 1) fail("badCSV");
  if (cell || row.length || state === 2) rows.push([...row, cell.trim()]);
  return rows;
}

function csvText(rows: (number | string)[][], newline = "\r\n"): string {
  return "\ufeff" + rows.map(row => row.map(value => {
    const cell = String(value);
    return /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  }).join(",")).join(newline) + newline;
}

/** [Yukari] Map directional responses by ID. A blank cell contributes 3, but a missing student row is invalid. */
// Metadata is a single-cell preamble, never a student or a score column.
function assignmentMetadata(value: string): string {
  const match = /^(?:Questionnaire Data \| )?AssignmentID=([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.exec(value);
  if (!match) fail("assignmentIdInvalid");
  return match[1].toLowerCase();
}

function readQuestionnaire(text: string): Questionnaire {
  const rows = parseCSV(text).filter(row => row.some(Boolean));
  let assignmentId: string | undefined;
  if (rows[0]?.[0] && /assignmentid/i.test(rows[0][0])) {
    if (rows[0].length !== 1) fail("assignmentIdInvalid");
    assignmentId = assignmentMetadata(rows.shift()![0]);
  } else if (rows[0]?.length === 1) rows.shift();
  const header = rows.shift();
  if (!header || header.length < 4 || header[1].toLowerCase() !== "motivation" ||
      header[2].toLowerCase() !== "time") fail("questionnaireHeader");
  const peers = header.slice(3);
  if (peers.includes("") || new Set(peers).size !== peers.length) fail("ids");
  const ratings = new Map<string, number[]>();
  rows.forEach(([id, ...cells], index) => {
    if (cells.length !== header.length - 1) fail("rowSize", index + 2);
    if (!id || ratings.has(id)) fail("rowId", index + 2);
    if (cells.some(cell => cell && !/^[1-5]$/.test(cell))) fail("ratings", index + 2);
    ratings.set(id, cells.map(cell => cell ? Number(cell) : 3));
  });
  if (ratings.size !== peers.length || peers.some(id => !ratings.has(id))) fail("questionnaireIds");
  return {ids: [...ratings.keys()], ratings, columns: new Map(peers.map((id, i) => [id, i + 2])), ...(assignmentId ? {assignmentId} : {})};
}

/** [Yukari] Accept a precomputed symmetric matrix as final scores. No questionnaire adjustments are reapplied. */
function readMatrix(text: string): Dataset {
  const rows = parseCSV(text);
  let assignmentId: string | undefined;
  if (rows[0]?.[0] && /assignmentid/i.test(rows[0][0])) {
    if (rows[0].length !== 1) fail("assignmentIdInvalid");
    assignmentId = assignmentMetadata(rows.shift()![0]);
  }
  const header = rows.shift();
  if (header?.[0]?.toUpperCase() !== "ID") fail("matrixHeader");
  const ids = header.slice(1);
  if (ids.length < 2 || ids.includes("") || new Set(ids).size !== ids.length) fail("matrixIds");
  if (rows.length !== ids.length) fail("matrixSquare");
  const values = rows.map(([id, ...cells], i) => {
    if (cells.length !== ids.length) fail("rowSize", i + 2);
    if (id !== ids[i]) fail("matrixOrder");
    return cells.map((value, j) => {
      if (!/^[+-]?\d+$/.test(value)) fail("matrixInteger", i + 2, j + 2);
      const score = Number(value);
      if (i === j && score !== 0) fail("matrixDiagonal", id);
      if (i !== j && (score < 1 || score > 10)) fail("matrixRange", id, ids[j]);
      return score;
    });
  });
  values.forEach((row, i) => row.forEach((value, j) => {
    if (value !== values[j][i]) fail("matrixSymmetry", ids[i], ids[j]);
  }));
  return {ids, values, ...(assignmentId ? {assignmentId} : {})};
}

/** [Yukari] Fix team sizes before scoring. A null team count requests automatic sizing. */
function teamPlan(n: number, m: number, requested: number | null): Plan {
  const invalid = (key: string): Plan => ({counts: [], sizes: [], teams: 0, issues: [[key]], above: false});
  if (n < 2) return invalid("studentsMin");
  if (!Number.isInteger(m) || m < 2 || m > 15) return invalid("baselineRange");
  const low = Math.max(2, m - 1), high = Math.min(15, m + 1);
  let teams = requested;
  let above = false;
  if (teams === null) {
    // [Yukari] Prefer enough teams to stay at or below m. If that makes teams too small, try the largest feasible count.
    const preferred = Math.ceil(n / Math.min(m, high)), most = Math.floor(n / low);
    if (preferred <= most) teams = preferred;
    else if (Math.ceil(n / high) <= most) { teams = most; above = true; }
    else return invalid("autoInvalid");
  } else if (!Number.isSafeInteger(teams) || teams < 2) return invalid("teamCountRange");
  // [Yukari] The remainder gives exactly the number of teams that need one additional student.
  const q = Math.floor(n / teams), r = n % teams;
  const counts: [number, number][] = [[q, teams - r]];
  if (r) counts.push([q + 1, r]);
  const biggest = counts[counts.length - 1][0];
  const issues: string[][] = [];
  if (q === 0) issues.push(["emptyTeam"]);
  if (counts.some(([size]) => size === 1)) issues.push(["singleTeam"]);
  if (q < low || biggest > m + 1) issues.push(["sizeRange", String(low), String(m + 1)]);
  if (biggest > high) issues.push(["capacity", String(teams), String(high), String(teams * high), String(n), String(Math.ceil(n / high))]);
  const sizes = issues.length ? [] : counts.flatMap(([size, count]) => Array<number>(count).fill(size));
  return {counts, sizes, teams, issues, above};
}

// Compare decimal CSV scores without rounding distinct grades to the same binary float.
type Decimal = {sign: number; digits: string; scale: bigint};
function decimal(value: string): Decimal | null {
  const match = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(value);
  if (!match) return null;
  const fractional = match[3] ?? match[4] ?? "";
  const digits = ((match[2] ?? "") + fractional).replace(/^0+/, "");
  if (!digits) return {sign: 0, digits: "", scale: 0n};
  return {sign: match[1] === "-" ? -1 : 1, digits: digits.replace(/0+$/, ""),
    scale: BigInt(digits.length - fractional.length) + BigInt(match[5] ?? "0")};
}

function compareDecimal(a: Decimal, b: Decimal): number {
  if (a.sign !== b.sign) return a.sign - b.sign;
  if (!a.sign) return 0;
  if (a.scale !== b.scale) return a.sign * (a.scale > b.scale ? 1 : -1);
  const length = Math.max(a.digits.length, b.digits.length);
  const left = a.digits.padEnd(length, "0"), right = b.digits.padEnd(length, "0");
  return a.sign * (left === right ? 0 : left > right ? 1 : -1);
}

/** [Yukari] Select exactly k eligible IDs when k >= 2. Flag ties spanning the cutoff without expanding the set. */
function rankGrades(text: string, ids: string[], k: number, teams: number) {
  if (!Number.isInteger(k) || k < 0 || k > teams) fail("gradeCount");
  if (k <= 1) return {ranked: [] as [string, string][], tie: false};
  const first = text.split(/\r\n|\r|\n/).find(line => line.trim()) ?? "";
  const rows = parseCSV(text, first.includes("\t") ? "\t" : ",").filter(row => row.some(Boolean));
  const grades = new Map<string, {value: string; score: Decimal}>();
  rows.forEach((row, index) => {
    const [id, value] = row;
    if (row.length !== 2) fail("gradeRow", index + 1);
    if (index === 0 && /^(id|studentid|学生id|学籍番号|学生番号)$/.test(id.toLowerCase().replace(/[ _-]/g, ""))) return;
    if (!id || grades.has(id)) fail("rowId", index + 1);
    const score = decimal(value);
    if (!score) fail("gradeScore", index + 1);
    grades.set(id, {value, score});
  });
  const missing = ids.filter(id => !grades.has(id));
  if (missing.length) fail("missingGrades", missing.join(", "));
  const known = new Set(ids);
  const ordered = [...grades].filter(([id]) => known.has(id)).sort((a,b) => compareDecimal(b[1].score, a[1].score));
  return {ranked: ordered.slice(0, k).map(([id, entry]): [string, string] => [id, entry.value]),
    tie: ordered.length > k && compareDecimal(ordered[k - 1][1].score, ordered[k][1].score) === 0};
}

function matchingIds(ids: string[], pattern: string): string[] {
  if (!pattern.trim()) fail("regexMissing");
  try {
    const re = new RegExp("^(?:" + pattern + ")(?![\\s\\S])", "u");
    return ids.filter(id => re.test(id));
  } catch { return fail("regexInvalid"); }
}

/** [Yukari] Check the scoring tables before using their entries as pairwise contributions. */
function validateSettings(input: unknown): Settings {
  const keys = ["preference", "adjustment", "grade_points", "suppression_points", "promotion_points"];
  if (typeof input !== "object" || !input || Object.keys(input).length !== keys.length ||
      keys.some(key => !Object.hasOwn(input, key))) fail("settingsFormat");
  const settings = input as Settings;
  for (const [key, matrix] of [["preference", settings.preference], ["adjustment", settings.adjustment]] as const) {
    if (!Array.isArray(matrix) || matrix.length !== 5 ||
        matrix.some(row => !Array.isArray(row) || row.length !== 5 ||
          row.some(value => !Number.isSafeInteger(value) || (key === "preference" && (value < 1 || value > 10))))) fail("settingsMatrix");
    if (matrix.some((row, i) => row.some((value, j) => matrix[j][i] !== value))) fail("settingsSymmetry");
  }
  if (!Number.isSafeInteger(settings.grade_points) || settings.grade_points > 0 ||
      !Number.isSafeInteger(settings.suppression_points) || settings.suppression_points > 0 ||
      !Number.isSafeInteger(settings.promotion_points) || settings.promotion_points < 0) fail("settingsPoints");
  return settings;
}

const clip = (value: number) => Math.min(10, Math.max(1, value));
/** [Yukari] Combine reciprocal ratings and shared adjustments into one symmetric matrix with a zero diagonal. */
function buildMatrix(questionnaire: Questionnaire, settings: Settings, adjustments: Adjustment[]): Dataset {
  const {ids, ratings, columns} = questionnaire;
  const values = ids.map(() => Array<number>(ids.length).fill(0));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j], left = ratings.get(a)!, right = ratings.get(b)!;
    // [Yukari] Look up A’s response about B and B’s about A. The two column positions follow IDs, not row order.
    const base = settings.preference[left[columns.get(b)!] - 1][right[columns.get(a)!] - 1];
    const motivation = settings.adjustment[left[0] - 1][right[0] - 1];
    const time = settings.adjustment[left[1] - 1][right[1] - 1];
    // [Yukari] Each optional rule contributes once if both IDs belong to its set. Overlapping rules accumulate.
    const adjusted = adjustments.reduce((sum, item) => item.ids.has(a) && item.ids.has(b) ? sum + BigInt(item.points) : sum, 0n);
    // [Yukari] Use only the smaller motivation/time adjustment. Clip before adding optional points and again afterwards.
    // [Yukari] Combining the two clipping steps would change results near 1 and 10.
    values[i][j] = values[j][i] = clip(Number(BigInt(clip(base + Math.min(motivation, time))) + adjusted));
  }
  return {ids, values, ...(questionnaire.assignmentId ? {assignmentId: questionnaire.assignmentId} : {})};
}

function matrixCSV({ids, values, assignmentId}: Dataset): string {
  return csvText([...(assignmentId ? [["AssignmentID=" + assignmentId]] : []), ["ID", ...ids], ...values.map((row, i) => [ids[i], ...row])]);
}
