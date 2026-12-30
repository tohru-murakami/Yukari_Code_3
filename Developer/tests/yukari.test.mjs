// Exercise the same TypeScript sources used by the browser, with synthetic inputs and no student records.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";
import { runInNewContext } from "node:vm";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const source = ["data.ts", "solver.ts", "relax.ts"].map(path => stripTypeScriptTypes(read("../src/core/" + path))).join("\n");
const core = runInNewContext(source + "\n({" +
  "readQuestionnaire, readMatrix, rankGrades, validateSettings, buildMatrix, matrixCSV, " +
  "teamPlan, usesHeuristic, exactSearch, scoreGroups, checkAssignment, rankCandidates, heuristicSearch, resultCSV, parseCSV, relaxedSearch, compatibilityUpperBound" +
  "})", {performance, setTimeout});
const sample = path => read("../../Sample Data/" + path);
const defaults = core.validateSettings(JSON.parse(read("../src/core/default_settings.json")));
const counts = [10, 11, 15, 20, 21, 25, 26, 30, 120];

test("development and public samples match their questionnaires", () => {
  for (const n of counts) {
    const example = path => {
      const text = read("../Sample Data/" + path);
      if ([10, 15, 30, 120].includes(n)) assert.equal(text, sample(path));
      return text;
    };
    const questionnaire = core.readQuestionnaire(example("Questionnaire and Grades/questionnaire_" + n + ".csv"));
    const matrix = core.readMatrix(example("Compatibility Matrices/compatibility_" + n + ".csv"));
    assert.equal(questionnaire.ids.length, n);
    assert.equal(matrix.ids.length, n);
    assert.deepEqual(matrix, core.buildMatrix(questionnaire, defaults, []));
    assert.equal(core.compatibilityUpperBound(matrix.values, core.teamPlan(n, n < 16 ? 3 : 4, null).sizes), 6);
    const plan = core.teamPlan(n, n < 16 ? 3 : 4, null);
    assert.equal(plan.issues.length, 0);
    const grades = core.rankGrades(example("Questionnaire and Grades/grades_" + n + ".csv"), questionnaire.ids, 2, plan.teams);
    assert.equal(grades.ranked.length, 2);
  }
});

test("synthetic response styles and adjacent friendships survive CSV import", () => {
  for (const n of counts) {
    const raw = read("../Sample Data/Questionnaire and Grades/questionnaire_" + n + ".csv");
    const rows = core.parseCSV(raw).slice(2).filter(row => row.length > 1);
    assert.equal(rows.filter(r => Number(r[1]) >= 4).length, n - Math.round(.15*n));
    assert.equal(rows.filter(r => ["3","4"].includes(r[2])).length, Math.round(.92*n) - Math.round(.12*n));
    const parsed = core.readQuestionnaire(raw);
    let omitted = 0, adjacent = 0;
    for (const [i, row] of rows.entries()) {
      const ratings = row.slice(3);
      const blank = ratings.filter((v,j) => i !== j && !v).length;
      if (blank) {
        omitted++;
        assert.ok(blank >= 4 * ratings.filter(v => v === "3").length);
        ratings.forEach((v,j) => {
          if (!v && i !== j) assert.equal(parsed.ratings.get(row[0])[j+2], 3);
        });
      }
      if (i+1 < n && +ratings[i+1] >= 4 && +rows[i+1][i+3] >= 4) adjacent++;
    }
    assert.equal(omitted, Math.round(n/5));
    assert.ok(adjacent >= 2);
  }
});

test("synthetic grades have a weak positive correlation with time", () => {
  const rank = xs => xs.map(x => xs.filter(y => y < x).length + xs.filter(y => y === x).length / 2);
  const center = xs => {
    const mean = xs.reduce((a,b) => a+b, 0) / xs.length;
    return xs.map(x => x-mean);
  };
  for (const n of counts) {
    const readRows = key => core.parseCSV(read("../Sample Data/Questionnaire and Grades/" + key + "_" + n + ".csv"));
    const scores = new Map(readRows("grades").slice(1).map(([id,v]) => [id, Number(v)]));
    const rows = readRows("questionnaire").slice(2).filter(row => row.length > 1);
    const time = rows.map(row => Number(row[2])), grades = rows.map(row => scores.get(row[0]));
    for (const [a,b] of [[time,grades],[rank(time),rank(grades)]]) {
      const x = center(a), y = center(b);
      const r = x.reduce((s,v,i) => s+v*y[i],0)/(Math.hypot(...x)*Math.hypot(...y));
      assert.ok(r >= .20 && r <= .30, n+" students: "+r);
    }
  }
});

test("the bundled demo can export a valid compatibility matrix", () => {
  const questionnaire = core.readQuestionnaire(sample("Questionnaire and Grades/questionnaire_10.csv"));
  assert.equal(questionnaire.ids.length, 10);
  const grades = core.rankGrades(sample("Questionnaire and Grades/grades_10.csv"), questionnaire.ids, 2, 4);
  const result = core.buildMatrix(questionnaire, defaults, [{
    ids: new Set(grades.ranked.map(([id]) => id)),
    points: defaults.grade_points,
  }]);
  assert.deepEqual(core.readMatrix(core.matrixCSV(result)), result);
});

test("exact cutoffs and masks above 16 bits preserve the optimal score", () => {
  assert.equal(core.usesHeuristic({values: Array(20)}), false);
  assert.equal(core.usesHeuristic({values: Array(21)}), true);
  assert.equal(core.usesHeuristic({values: Array(21), exactThrough: 21}), false);
  const data = core.readMatrix(read("../benchmarks/fixtures/compatibility_120.csv"));
  const values = data.values.slice(0, 17).map(row => row.slice(0, 17));
  const search = {values, sizes: core.teamPlan(17, 4, null).sizes,
    mode: "MAXIMIN", threshold: 5, seconds: 5, limit: 10};
  const [groups] = core.exactSearch(search).candidates;
  core.checkAssignment(search, groups);
  const score = core.scoreGroups(values, groups);
  assert.equal(score.minimum, 2);
  assert.equal(score.total, 144);
});

// The display order can differ from the optimization objective even when both rankings are correct.
test("results rank by total, then minimum, even for a MAXIMIN export", () => {
  const values = [[0, 3, 6, 4], [3, 0, 6, 6], [6, 6, 0, 9], [4, 6, 9, 0]];
  const candidates = [[[0, 3], [1, 2]], [[0, 1], [2, 3]], [[0, 2], [1, 3]]];
  const ranked = core.rankCandidates(values, candidates);
  assert.deepEqual(Array.from(ranked), [candidates[2], candidates[1], candidates[0]]);
  const rows = core.parseCSV(core.resultCSV({ids: ["A", "B", "C", "D"], values}, ranked, "MAXIMIN", true));
  const firstTeams = Array.from(rows.slice(1).filter(row => row[1] === "1"), row => [row[0], row[8], row[10], row[11]]);
  assert.deepEqual(firstTeams, [["1", "12", "6", "MAXIMIN"], ["2", "12", "3", "MAXIMIN"], ["3", "10", "4", "MAXIMIN"]]);
});

test("the 120-student example yields ranked teams", async () => {
  const matrix = core.readMatrix(sample("Compatibility Matrices/compatibility_120.csv"));
  const search = {values: matrix.values, sizes: core.teamPlan(120, 4, null).sizes,
    mode: "MAXIMIN", threshold: 5, seconds: 0.5, limit: 10};
  const candidates = await core.heuristicSearch(search, () => false, () => {});
  assert.ok(candidates.length);
  assert.ok(candidates.length <= search.limit);
  for (const groups of candidates) core.checkAssignment(search, groups);
  const scores = core.rankCandidates(search.values, candidates).map(groups => core.scoreGroups(search.values, groups));
  assert.ok(scores.every((score, i) => i === 0 || scores[i - 1].total > score.total ||
    (scores[i - 1].total === score.total && scores[i - 1].minimum >= score.minimum)));
});


test("exact search returns distinct optimal partitions and caps output at ten", () => {
  const search = (n, sizes = Array(n / 2).fill(2)) => ({values: Array.from({length: n}, (_, i) =>
    Array.from({length: n}, (_, j) => i === j ? 0 : 5)),
    sizes, mode: "MAXIMIN", threshold: 5, seconds: 5, limit: 10});

  const small = core.exactSearch(search(4));
  assert.equal(JSON.stringify(small.candidates), JSON.stringify([
    [[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]],
  ]));
  assert.equal(small.hasMore, false);

  const atLimit = search(5, [2, 3]);
  const ten = core.exactSearch(atLimit);
  assert.equal(ten.candidates.length, 10);
  assert.equal(ten.hasMore, false);
  for (const groups of ten.candidates) core.checkAssignment(atLimit, groups);

  const large = search(6);
  const capped = core.exactSearch(large);
  assert.equal(capped.candidates.length, 10);
  assert.equal(capped.hasMore, true);
  assert.equal(new Set(capped.candidates.map(groups => JSON.stringify(groups))).size, 10);
  for (const groups of capped.candidates) core.checkAssignment(large, groups);
});

test("exact ties follow the selected objective", () => {
  const values = [[0, 3, 6, 4], [3, 0, 6, 6], [6, 6, 0, 9], [4, 6, 9, 0]];
  const search = {values, sizes: [2, 2], threshold: 4, seconds: 5, limit: 10};
  const maximin = core.exactSearch({...search, mode: "MAXIMIN"});
  const sum = core.exactSearch({...search, mode: "SUM"});
  const threshold = core.exactSearch({...search, mode: "THRESHOLD"});
  assert.equal(maximin.candidates.length, 1);
  assert.equal(core.scoreGroups(values, maximin.candidates[0]).minimum, 6);
  assert.equal(sum.candidates.length, 2);
  assert.ok(sum.candidates.every(groups => core.scoreGroups(values, groups).total === 12));
  assert.equal(threshold.candidates.length, 1);
  assert.equal(core.scoreGroups(values, threshold.candidates[0]).minimum, 6);
});



test("the minimum score threshold is applied to every pair in a team", async () => {
  const values = [[0, 3, 6, 4], [3, 0, 6, 6], [6, 6, 0, 9], [4, 6, 9, 0]];
  const search = {values, sizes: [2, 2], mode: "THRESHOLD", threshold: 6,
    seconds: 0.1, limit: 10, exactThrough: 0};
  assert.equal(core.exactSearch(search).candidates.length, 1);
  const candidates = await core.heuristicSearch(search, () => false, () => {});
  assert.ok(candidates.length);
  assert.ok(candidates.every(groups => core.scoreGroups(values, groups).minimum >= search.threshold));
  assert.throws(() => core.exactSearch({...search, threshold: 7}), /noExact/);
});

const relaxedRequest = (values, sizes, options = {}) => ({
  values, sizes, mode: "RELAX", threshold: 4, seconds: 0.16, limit: 10, ...options,
});
const star = Array.from({length: 4}, (_, i) => Array.from({length: 4}, (_, j) =>
  i === j ? 0 : i * j === 0 ? 8 : 6));

// Mixed team sizes need distinct degree requirements for different seats.
test("compatibility upper bound uses peer counts for uniform and mixed sizes", () => {
  const uniform = Array.from({length: 8}, (_, i) => Array.from({length: 8}, (_, j) =>
    i === j ? 0 : i * j === 0 ? (Math.max(i, j) <= 2 ? 9 : 6) : 9));
  const mixed = Array.from({length: 7}, (_, i) => Array.from({length: 7}, (_, j) =>
    i === j ? 0 : (i < 3) === (j < 3) ? 8 : 2));
  assert.equal(core.compatibilityUpperBound(uniform, [4, 4]), 6);
  assert.equal(core.compatibilityUpperBound(mixed, [3, 4]), 8);
});

test("relaxation starts at the bound, steps down by one, and returns only compliant assignments", async () => {
  const observed = [];
  const request = relaxedRequest(star, [2, 2]);
  const result = await core.relaxedSearch(request, () => false, (candidates, detail) => {
    if (candidates.length) assert.ok(candidates.every(groups => core.scoreGroups(star, groups).minimum >= detail.adopted));
    observed.push(detail);
  });
  assert.deepEqual(Array.from(result.relaxation.attempted), [8, 7, 6]);
  assert.equal(result.relaxation.adopted, 6);
  assert.equal(result.relaxation.status, "success");
  assert.ok(result.candidates.length);
  assert.ok(result.candidates.every(groups => core.scoreGroups(star, groups).minimum >= 6));
  assert.equal(observed.at(-1).status, "success");
});

// A timeout leaves feasibility unknown. A failed upper-bound check rules out the requested floor.
test("bound-based infeasibility skips search; deadline and cancellation publish no infeasible candidates", async () => {
  const skip = await core.relaxedSearch(relaxedRequest(star, [2, 2], {threshold: 9}), () => false,
    () => assert.fail("must skip search"));
  assert.equal(skip.relaxation.status, "impossible");
  assert.equal(skip.relaxation.attempted.length, 0);
  assert.equal(skip.candidates.length, 0);

  const limit = await core.relaxedSearch(relaxedRequest(star, [2, 2], {threshold: 8, seconds: 0.06}),
    () => false, candidates => assert.equal(candidates.length, 0));
  assert.equal(limit.relaxation.status, "timeout");
  assert.deepEqual(Array.from(limit.relaxation.attempted), [8]);
  assert.equal(limit.candidates.length, 0);

  let stop = false;
  const cancelled = await core.relaxedSearch(relaxedRequest(star, [2, 2]), () => stop, candidates => {
    assert.equal(candidates.length, 0);
    stop = true;
  });
  assert.equal(cancelled.relaxation.status, "cancelled");
  assert.equal(cancelled.candidates.length, 0);
});

test("after finding the threshold, maximize total without dropping it", async () => {
  const values = Array.from({length: 8}, (_, i) => Array.from({length: 8}, (_, j) =>
    i === j ? 0 : i * j === 0 ? 5 : 5 + (3 * Math.min(i, j) + 7 * Math.max(i, j)) % 6));
  const result = await core.relaxedSearch(relaxedRequest(values, [2, 2, 2, 2], {seconds: 0.25}), () => false, () => {});
  assert.equal(result.relaxation.adopted, 5);
  assert.ok(result.candidates.every(groups => core.scoreGroups(values, groups).minimum >= 5));
  assert.ok(core.scoreGroups(values, result.candidates[0]).total > result.relaxation.firstTotal);
});


test("AssignmentID passes through questionnaire, matrix and both result exports; legacy stays unchanged", () => {
  const id = "b530c5b3-28c5-4158-91b2-9f8e1478ab67";
  const legacy = sample("Questionnaire and Grades/questionnaire_10.csv");
  const rows = core.parseCSV(legacy);
  assert.equal(rows[0].length, 1);
  const text = ["Questionnaire Data | AssignmentID=" + id, ...rows.slice(1).map(r => r.join(","))].join("\n");
  const questionnaire = core.readQuestionnaire(text);
  assert.equal(questionnaire.assignmentId, id);
  const matrix = core.buildMatrix(questionnaire, defaults, []);
  const restored = core.readMatrix(core.matrixCSV(matrix));
  assert.equal(restored.assignmentId, id);
  assert.deepEqual(restored, matrix);
  assert.throws(() => core.readQuestionnaire(text.replace(id, "")), /assignmentIdInvalid/);
  assert.throws(() => core.readMatrix(core.matrixCSV(matrix).replace(id, "")), /assignmentIdInvalid/);
  const groups = [[0,1,2],[3,4,5],[6,7,8,9]];
  for (const all of [false,true]) {
    const result = core.parseCSV(core.resultCSV(restored, [groups, groups], "MAXIMIN", all));
    assert.equal(result[0].at(-1), "AssignmentID");
    assert(result.slice(1).every(row => row.at(-1) === id));
  }
  assert.equal(core.readQuestionnaire(legacy).assignmentId, undefined);
  assert(!core.matrixCSV(core.buildMatrix(core.readQuestionnaire(legacy), defaults, [])).includes("AssignmentID"));
});
