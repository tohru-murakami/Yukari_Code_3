// Standalone timing prototype. Consult src/core for the production solver and its current search policies.
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Matrix = number[][];
type Groups = number[][];
type Score = { minimum: number; total: number };
type Verdict = Score & { groups: Groups };
type Mode = "SUM" | "MAXIMIN";

function loadMatrix(repo: string, students: number): Matrix {
  const data = readFileSync(join(repo, "Developer", "benchmarks", "fixtures",
    `compatibility_${students}.csv`), "utf8").trim().split(/\r?\n/);
  return data.slice(1).map((line) => line.split(",").slice(1).map(Number));
}

function groupScore(matrix: Matrix, group: number[]): Score {
  let minimum = 11;
  let total = 0;
  for (let i = 0; i < group.length; i++) {
    const a = group[i];
    for (let j = i + 1; j < group.length; j++) {
      const b = group[j];
      const score = matrix[a][b];
      if (score < minimum) minimum = score;
      total += score;
    }
  }
  return {minimum, total};
}

function check(matrix: Matrix, groups: Groups, sizes: number[]): Score {
  const used = groups.flat().sort((a, b) => a - b);
  const found = groups.map((g) => g.length).sort((a, b) => a - b);
  if (used.length !== matrix.length || used.some((student, index) => student !== index) ||
      found.length !== sizes.length || found.some((size, index) => size !== sizes[index])) {
    throw new Error("Invalid student coverage or team sizes");
  }
  let minimum = 11;
  let total = 0;
  for (const group of groups) {
    const score = groupScore(matrix, group);
    minimum = Math.min(minimum, score.minimum);
    total += score.total;
  }
  return {minimum, total};
}

// The 14-student fixture has one pair and four triples.
function exact(matrix: Matrix, mode: Mode): Verdict {
  const n = matrix.length;
  const maskCount = 1 << n;
  const minimums = new Int8Array(maskCount);
  const totals = new Int16Array(maskCount);
  function addTeam(group: number[], mask: number) {
    const score = groupScore(matrix, group);
    minimums[mask] = score.minimum;
    totals[mask] = score.total;
  }
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const pair = (1 << a) | (1 << b);
    addTeam([a, b], pair);
    for (let c = b + 1; c < n; c++) addTeam([a, b, c], pair | (1 << c));
  }
  function search(floor: number, bottleneck: boolean) {
    // Once mask and remaining pairs are known, remaining triples are determined.
    const memo = new Int16Array(maskCount * 2).fill(-2);
    const choices = new Int16Array(maskCount * 2);
    function solve(mask: number, pairs: number, triples: number): number {
      if (!mask) return bottleneck ? 11 : 0;
      const index = mask + pairs * maskCount;
      if (memo[index] !== -2) return memo[index];
      const first = mask & -mask;
      let best = -1;
      for (let pass = 0; pass < 2; pass++) {
        if (pass === 0 ? !pairs : !triples) continue;
        for (let tail = mask ^ first; tail; tail &= tail - 1) {
          const second = tail & -tail;
          let last = pass === 0 ? second : (tail ^ second);
          for (; last; last &= last - 1) {
            const team = first | second | (last & -last);
            const low = minimums[team];
            if (low < floor) continue;
            const child = solve(mask ^ team, pairs - (pass === 0 ? 1 : 0),
              triples - (pass === 1 ? 1 : 0));
            if (child < 0) continue;
            const value = bottleneck ? Math.min(low, child) : totals[team] + child;
            if (value > best) {
              best = value;
              choices[index] = team;
            }
          }
        }
      }
      memo[index] = best;
      return best;
    }
    const score = solve(maskCount - 1, 1, 4);
    return {score, choices};
  }
  const floor = mode === "MAXIMIN" ? search(1, true).score : 1;
  if (floor < 1) throw new Error("No solution");
  const {choices} = search(floor, false);
  const groups: Groups = [];
  let pairs = 1;
  let mask = maskCount - 1;
  while (mask) {
    const team = choices[mask + pairs * maskCount];
    if (!team) throw new Error("No solution");
    const members = Array.from({length: n}, (_, i) => i).filter((i) => team & (1 << i));
    if (members.length === 2) pairs--;
    groups.push(members);
    mask ^= team;
  }
  return {...check(matrix, groups, [2, 3, 3, 3, 3]), groups};
}

function seededRandom(seed: number) {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

// Port of the MAXIMIN four-person-team path: greedy starts, single swaps,
// stagnation/restart limits, and up to 10 ranked distinct candidates.
function heuristic(matrix: Matrix, seed: number, seconds: number, maxMoves: number) {
  const started = performance.now();
  const deadline = seconds ? started + seconds * 1000 : Infinity;
  const n = matrix.length;
  const sizes = Array(n / 4).fill(4);
  const rng = seededRandom(seed);
  const integer = (max: number) => Math.floor(rng() * max);
  let moves = 0;
  let starts = 0;
  let initialMs = -1;
  const stopped = () => moves >= maxMoves || performance.now() >= deadline;
  const candidates = new Map<string, {groups: Groups; key: number}>();
  let cutoff = 0;
  const objective = (minimum: number, total: number) => minimum * 100000 + total;

  function remember(groups: Groups, key: number) {
    if (candidates.size === 10 && key <= cutoff) return;
    const ordered = groups.map(g => g.slice().sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    const signature = JSON.stringify(ordered);
    if (candidates.has(signature)) return;
    if (candidates.size === 10) {
      for (const [k, v] of candidates) {
        if (v.key === cutoff) {
          candidates.delete(k);
          break;
        }
      }
    }
    candidates.set(signature, {groups: ordered, key});
    if (candidates.size === 10) cutoff = Math.min(...Array.from(candidates.values(), v => v.key));
  }

  function initialize(attempt: number): Groups | null {
    const spread = Math.min(6, attempt % 5);
    const order = matrix.map((_, index) => ({index, rank: rng() * (1 + spread)}))
      .sort((a, b) => b.rank - a.rank);
    const groups: Groups = sizes.map(() => []);
    for (const {index: student} of order) {
      if (stopped()) return null;
      let picked = -1;
      let best = -Infinity;
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        const free = sizes[i] - group.length;
        if (!free) continue;
        const total = group.reduce((sum, peer) => sum + matrix[student][peer], 0);
        const attraction = group.length ? total / group.length : 5.5;
        let priority = attraction + rng() * 2;
        if (attempt % 3 === 1) priority += 0.45 * free;
        if (priority >= best) { best = priority; picked = i; }
      }
      if (picked < 0) return null;
      groups[picked].push(student);
    }
    return groups;
  }

  while (!stopped()) {
    const groups = initialize(starts++);
    if (!groups) continue;
    if (initialMs === -1) initialMs = performance.now() - started;
    const values = groups.map(team => groupScore(matrix, team));
    let minimum = Math.min(...values.map(score => score.minimum));
    let total = values.reduce((sum, score) => sum + score.total, 0);
    let key = objective(minimum, total);
    remember(groups, key);
    let stagnation = 0;
    for (let step = 0; step < 3000 && stagnation < 600 && !stopped(); step++) {
      moves++;
      let left = integer(groups.length);
      let right = integer(groups.length - 1);
      if (right === left) right = groups.length - 1;
      if (step % 2 === 0) {
        const worst = values.flatMap((v, i) => v.minimum === minimum ? [i] : []);
        left = worst[integer(worst.length)];
        if (right === left) right = (left + 1) % groups.length;
      }
      let outsideMin = 11;
      for (let i = 0; i < values.length; i++) {
        if (i !== left && i !== right && values[i].minimum < outsideMin) outsideMin = values[i].minimum;
      }
      const outsideTotal = total - values[left].total - values[right].total;
      const a = groups[left].slice();
      const b = groups[right].slice();
      const i = integer(a.length);
      const j = integer(b.length);
      [a[i], b[j]] = [b[j], a[i]];
      const aScore = groupScore(matrix, a);
      const bScore = groupScore(matrix, b);
      const newMin = Math.min(outsideMin, aScore.minimum, bScore.minimum);
      const newTotal = outsideTotal + aScore.total + bScore.total;
      const newKey = objective(newMin, newTotal);
      if (newKey > key) {
        key = newKey;
        minimum = newMin;
        total = newTotal;
        values[left] = aScore;
        values[right] = bScore;
        groups[left] = a;
        groups[right] = b;
        stagnation = 0;
        remember(groups, key);
        continue;
      }
      stagnation++;
    }
  }
  const ranked = Array.from(candidates.values()).sort((a,b) => b.key-a.key);
  const scored = ranked.map(({groups}) => ({...check(matrix, groups, sizes), groups}));
  return {elapsedMs: performance.now() - started, initialMs, moves, starts, candidates: ranked.length,
    minimum: scored[0].minimum, total: scored[0].total, groups: scored[0].groups};
}

const [repo, run, input] = process.argv.slice(2);
if (run === "exact") {
  const matrix = loadMatrix(repo, 14);
  for (const mode of ["SUM", "MAXIMIN"] as Mode[]) {
    for (let i = 0; i < 10; i++) exact(matrix, mode);
    const times = [];
    let result: Verdict | undefined;
    for (let i = 0; i < 30; i++) {
      const start = performance.now();
      result = exact(matrix, mode);
      times.push(performance.now() - start);
    }
    times.sort((a,b) => a-b);
    console.log(JSON.stringify({runtime: "TypeScript/Node", mode, ...result,
      medianMs: (times[14] + times[15]) / 2, p90Ms: times[26]}));
  }
} else {
  const matrix = loadMatrix(repo, 120);
  for (const seed of (input ?? "1,2,3").split(",").map(Number)) {
    const probe = run === "fixed";
    const result = heuristic(matrix, seed, probe ? 0 : 5, probe ? 60000 : Infinity);
    console.log(JSON.stringify({runtime: "TypeScript/Node", seed, probe, ...result}));
  }
}
