// [Yukari] Team assignment for fixed sizes. See ALGORITHMS.md for notation, guarantees and validation.
type Mode = "MAXIMIN" | "THRESHOLD" | "SUM" | "RELAX";
type Groups = number[][];
type Score = {minimum: number; total: number; pairs: number};
type Search = {values: Matrix; sizes: number[]; mode: Mode; threshold: number; seconds: number; limit: number; exactThrough?: number; seed?: number};

const DEFAULT_EXACT_THROUGH = 20;
const MAX_EXACT_STUDENTS = 25;
const MAX_EXACT_CANDIDATES = 10;

function validExactThrough(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= MAX_EXACT_STUDENTS;
}

function usesHeuristic(search: Search): boolean {
  return search.mode === "RELAX" || search.values.length > (search.exactThrough ?? DEFAULT_EXACT_THROUGH);
}

function eachPair(group: number[], visit: (a: number, b: number) => void) {
  for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) visit(group[i], group[j]);
}

/** [Yukari] Count each unordered within-team pair once. The denominator is fixed for a given size plan. */
function scoreGroups(values: Matrix, groups: Groups): Score {
  const score = {minimum: 11, total: 0, pairs: 0};
  for (const team of groups) eachPair(team, (a, b) => {
    score.minimum = Math.min(score.minimum, values[a][b]);
    score.total += values[a][b];
    score.pairs++;
  });
  return score;
}

function minimumAllowedScore({mode, threshold}: Search): number {
  return mode === "THRESHOLD" ? threshold : 1;
}

function checkSearch(search: Search) {
  const {values, sizes, mode, threshold, limit, seconds} = search;
  const n = values.length;
  if (n < 2 || !sizes.length || sizes.reduce((sum, size) => sum + size, 0) !== n ||
      sizes.some(size => !Number.isInteger(size) || size < 2 || size > 15) ||
      Math.max(...sizes) - Math.min(...sizes) > 1) fail("invalidPlan");
  if (!["MAXIMIN", "THRESHOLD", "SUM", "RELAX"].includes(mode)) fail("invalidSearch");
  if ((mode === "THRESHOLD" || mode === "RELAX") && (!Number.isInteger(threshold) || threshold < 1 || threshold > 10)) fail("invalidSearch");
  if (!validExactThrough(search.exactThrough ?? DEFAULT_EXACT_THROUGH)) fail("invalidSearch");
  if (usesHeuristic(search) && (!Number.isFinite(seconds) || seconds <= 0 ||
      !Number.isInteger(limit) || limit < 1 || limit > 100)) fail("invalidSearch");
}

/** [Yukari] Verify roster coverage, team sizes and any required floor independently of search ranking. */
function checkAssignment(search: Search, groups: Groups) {
  const {values, sizes} = search;
  const used = groups.flat().sort((a, b) => a - b);
  const actual = groups.map(group => group.length).sort((a, b) => a - b);
  const expected = [...sizes].sort((a, b) => a - b);
  if (used.length !== values.length || used.some((student, i) => student !== i) ||
      actual.length !== expected.length || actual.some((size, i) => size !== expected[i])) fail("invalidResult");
  if ((search.mode === "THRESHOLD" || search.mode === "RELAX") && scoreGroups(values, groups).minimum < search.threshold) fail("invalidResult");
}

/** [Yukari] Optimize over unordered partitions by subset dynamic programming, then recover tied solutions. */
function exactSearch(search: Search): {candidates: Groups[]; hasMore: boolean} {
  checkSearch(search);
  const {values, sizes, mode} = search, n = values.length;
  if (mode === "RELAX" || n > MAX_EXACT_STUDENTS) fail("invalidSearch");
  // [Yukari] One bit per student. Every extra student doubles the number of subsets, even before memoization.
  const states = 1 << n, requestedFloor = minimumAllowedScore(search);
  const counts = new Map<number, number>();
  for (const size of [...sizes].sort((a, b) => a - b)) counts.set(size, (counts.get(size) ?? 0) + 1);
  const kinds = [...counts.keys()], remaining = [...counts.values()];
  const smallCount = kinds.length === 2 ? remaining[0] : 0;
  // [Yukari] For scores in 1..10, 11 is the identity for a minimum over an empty set of pairs.
  const scores = new Int16Array(states), lows = new Int8Array(states), members = new Uint8Array(states);
  lows[0] = 11;
  const bitIndex = (bit: number) => 31 - Math.clz32(bit);
  // Build scores incrementally by adding the lowest-index student to each mask.
  for (let mask = 1; mask < states; mask++) {
    const first = mask & -mask, rest = mask ^ first, a = bitIndex(first);
    members[mask] = members[rest] + 1;
    let minimum = lows[rest], total = scores[rest];
    // [Yukari] Once a subset violates the fixed floor, its partial total will never be used in a feasible solution.
    for (let tail = rest; tail && minimum >= requestedFloor; tail &= tail - 1) {
      const b = bitIndex(tail & -tail);
      minimum = Math.min(minimum, values[a][b]);
      total += values[a][b];
    }
    lows[mask] = minimum; scores[mask] = total;
  }

  function visitTeams(mask: number, smallLeft: number, floor: number,
                      visit: (team: number, nextSmall: number) => boolean): boolean {
    // Anchor the next team on the first unassigned student so that each
    // partition is visited once, regardless of the order of its teams.
    const first = mask & -mask, rest = mask ^ first;
    function combinations(available: number, team: number, left: number, nextSmall: number): boolean {
      if (members[available] < left || lows[team] < floor) return false;
      if (left === 0) return visit(team, nextSmall);
      for (let tail = available; members[tail] >= left; tail &= tail - 1) {
        const bit = tail & -tail;
        if (combinations(tail ^ bit, team | bit, left - 1, nextSmall)) return true;
      }
      return false;
    }
    if (kinds.length === 1) return combinations(rest, first, kinds[0] - 1, 0);
    if (smallLeft && combinations(rest, first, kinds[0] - 1, smallLeft - 1)) return true;
    return members[mask] > kinds[0] * smallLeft && combinations(rest, first, kinds[1] - 1, smallLeft);
  }

  // [Yukari] Compute either the best attainable minimum or the largest total at a fixed floor.
  function pass(floor: number, bottleneck: boolean) {
    const memo = new Int16Array(states * (smallCount + 1)).fill(-2);
    function solve(mask: number, smallLeft: number): number {
      if (!mask) return bottleneck ? 11 : 0;
      // [Yukari] With two consecutive sizes, the mask and remaining small-team count determine the large-team count.
      // [Yukari] Memo entries use -2 for unseen, -1 for infeasible and nonnegative values for attainable objectives.
      const key = mask + smallLeft * states;
      if (memo[key] !== -2) return memo[key];
      let best = -1;
      visitTeams(mask, smallLeft, floor, (team, nextSmall) => {
        const child = solve(mask ^ team, nextSmall);
        if (child >= 0) {
          const value = bottleneck ? Math.min(lows[team], child) : scores[team] + child;
          if (value > best) best = value;
        }
        return false;
      });
      memo[key] = best;
      return best;
    }
    return {value: solve(states - 1, smallCount), solve};
  }

  // [Yukari] First establish the best minimum. Once fixed, any gain in the total is a valid tie-break.
  // [Yukari] A locally superior minimum in a child can be irrelevant when the parent already fixes the bottleneck.
  const floor = mode === "MAXIMIN" ? pass(requestedFloor, true).value : requestedFloor;
  if (floor < 1) fail("noExact");
  const result = pass(floor, false);
  if (result.value < 0) fail("noExact");

  const candidates: Groups[] = [], groups: Groups = [];
  // [Yukari] Follow only transitions matching the optimal total. One extra solution proves the output cap was exceeded.
  function collect(mask: number, smallLeft: number, total: number): boolean {
    if (!mask) {
      if (candidates.length === MAX_EXACT_CANDIDATES) return true;
      candidates.push([...groups]);
      return false;
    }
    return visitTeams(mask, smallLeft, floor, (team, nextSmall) => {
      const rest = mask ^ team, remainingScore = result.solve(rest, nextSmall);
      if (remainingScore < 0 || scores[team] + remainingScore !== total) return false;
      const group: number[] = [];
      for (let bits = team; bits; bits &= bits - 1) group.push(bitIndex(bits & -bits));
      groups.push(group);
      const hasMore = collect(rest, nextSmall, remainingScore);
      groups.pop();
      return hasMore;
    });
  }

  const hasMore = collect(states - 1, smallCount, result.value);
  if (!candidates.length) fail("invalidResult");
  for (const groups of candidates) checkAssignment(search, groups);
  return {candidates, hasMore};
}

/** [Yukari] Generate a repeatable sequence. Wall-clock limits can still change how much of it is used. */
function seededRandom(seed: number) {
  let x = (seed >>> 0) || 0x9e3779b9;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

/** [Yukari] Preserve both team sizes. Periodically enumerate small two-team splits, otherwise propose one swap. */
function visitExchanges(a: number[], b: number[], step: number, integer: (max: number) => number,
                        consider: (a: number[], b: number[]) => void, preferred?: number) {
  if (a.length + b.length <= 7 && step % 4 === 0) {
    const both = [...a, ...b];
    for (let mask = 1; mask < (1 << both.length) - 1; mask++) {
      let size = 0;
      for (let bits = mask; bits; bits &= bits - 1) size++;
      if (size === a.length) consider(both.filter((_, i) => mask & (1 << i)), both.filter((_, i) => !(mask & (1 << i))));
    }
  } else {
    const nextA = [...a], nextB = [...b];
    const i = preferred === undefined ? integer(a.length) : a.indexOf(preferred), j = integer(b.length);
    [nextA[i], nextB[j]] = [nextB[j], nextA[i]];
    consider(nextA, nextB);
  }
}

/** [Yukari] Search from randomized starts, optionally continuing from a feasible assignment under the original deadline. */
async function heuristicSearch(search: Search, stoppedByUser: () => boolean,
                               progress: (candidates: Groups[]) => void,
                               warm?: {groups: Groups; deadline: number}): Promise<Groups[]> {
  checkSearch(search);
  const {values, sizes, mode, seconds, limit} = search;
  const rng = seededRandom(search.seed ?? 0), integer = (max: number) => Math.floor(rng() * max);
  const deadline = warm?.deadline ?? performance.now() + seconds * 1000;
  const stopped = () => stoppedByUser() || performance.now() >= deadline;
  const floor = minimumAllowedScore(search);
  if (sizes.length === 1) {
    const groups = [Array.from({length: values.length}, (_, i) => i)];
    return scoreGroups(values, groups).minimum >= floor ? [groups] : [];
  }
  const degrees = values.map((row, i) => row.reduce((sum, score, j) => sum + Number(i !== j && score < floor), 0));
  const maxTotal = 10 * sizes.reduce((sum, size) => sum + size * (size - 1) / 2, 0);
  // [Yukari] One unit of minimum compatibility outweighs every possible change in total compatibility.
  const objective = (low: number, total: number) => mode === "MAXIMIN" ? low * (maxTotal + 1) + total : total;
  const pool = new Map<string, {groups: Groups; key: number}>();
  const ranked = () => [...pool.values()].sort((a, b) => b.key - a.key).map(item => item.groups);
  let cutoff = -1, lastPublish = performance.now(), nextYield = lastPublish + 24, changed = false;
  const pause = () => new Promise<void>(resolve => setTimeout(resolve, 0));

  function teamScore(group: number[]): Score | null {
    let minimum = 11, total = 0, pairs = 0;
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const a = group[i], b = group[j];
      const value = values[a][b];
      if (value < floor) return null;
      minimum = Math.min(minimum, value); total += value; pairs++;
    }
    return {minimum, total, pairs};
  }

  // [Yukari] Canonicalize member and team order so equivalent assignments occupy one slot in the candidate pool.
  function remember(groups: Groups, key: number) {
    if (pool.size === limit && key <= cutoff) return;
    const ordered = groups.map(group => [...group].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    const signature = JSON.stringify(ordered);
    if (pool.has(signature)) return;
    if (pool.size === limit) {
      const weakest = [...pool.entries()].find(([, value]) => value.key === cutoff);
      if (weakest) pool.delete(weakest[0]);
    }
    pool.set(signature, {groups: ordered, key});
    if (pool.size === limit) cutoff = Math.min(...[...pool.values()].map(value => value.key));
    changed = true;
  }

  // [Yukari] Prioritize students with more forbidden partners, adding noise to vary successive starts.
  function initial(attempt: number): Groups | null {
    const order = degrees.map((degree, i) => ({i, rank: degree + rng() * (1 + attempt % 5)}))
      .sort((a, b) => b.rank - a.rank);
    const groups: Groups = sizes.map(() => []);
    for (const {i} of order) {
      if (stopped()) return null;
      let best = -Infinity, pick = -1;
      groups.forEach((group, team) => {
        const free = sizes[team] - group.length;
        if (!free || group.some(peer => values[i][peer] < floor)) return;
        const attraction = group.length ? group.reduce((sum, peer) => sum + values[i][peer], 0) / group.length : 5.5;
        const priority = attraction + 2 * rng() + (attempt % 3 === 1 ? 0.45 * free : 0);
        if (priority >= best) { best = priority; pick = team; }
      });
      if (pick < 0) return null;
      groups[pick].push(i);
    }
    return groups;
  }

  async function yieldControl() {
    const now = performance.now();
    if (changed && (now - lastPublish >= 200 || lastPublish === started)) {
      progress(ranked()); lastPublish = now; changed = false;
    }
    await pause();
    nextYield = performance.now() + 24;
  }
  const started = lastPublish;
  if (warm) {
    const score = scoreGroups(values, warm.groups);
    remember(warm.groups, objective(score.minimum, score.total));
  }
  for (let attempt = 0; !stopped(); attempt++) {
    if (performance.now() >= nextYield) await yieldControl();
    const groups = attempt === 0 && warm ? warm.groups.map(group => [...group]) : initial(attempt);
    if (!groups) continue;
    const scores = groups.map(group => teamScore(group)!);
    let minimum = Math.min(...scores.map(score => score.minimum));
    let total = scores.reduce((sum, score) => sum + score.total, 0);
    let key = objective(minimum, total), stagnation = 0;
    remember(groups, key);
    if (attempt === 0) await yieldControl();
    for (let step = 0; step < 3000 && stagnation < 600 && !stopped(); step++) {
      if (performance.now() >= nextYield) await yieldControl();
      if (stopped()) break;
      let left = integer(groups.length), right = integer(groups.length - 1);
      if (right >= left) right++;
      if (mode === "MAXIMIN" && step % 2 === 0) {
        const worst = scores.flatMap((score, i) => score.minimum === minimum ? [i] : []);
        left = worst[integer(worst.length)];
        if (right === left) right = (left + 1) % groups.length;
      }
      const a = groups[left], b = groups[right];
      let outside = 11;
      scores.forEach((score, i) => { if (i !== left && i !== right) outside = Math.min(outside, score.minimum); });
      const outsideTotal = total - scores[left].total - scores[right].total;
      let move: {a: number[]; b: number[]; first: Score; second: Score; low: number; total: number} | undefined;
      // [Yukari] Only the two selected teams change. Reuse the outside minimum and total, accepting strict improvements.
      function consider(nextA: number[], nextB: number[]) {
        const first = teamScore(nextA), second = teamScore(nextB);
        if (!first || !second) return;
        const low = Math.min(outside, first.minimum, second.minimum);
        const nextTotal = outsideTotal + first.total + second.total;
        const nextKey = objective(low, nextTotal);
        if (nextKey > key) {
          key = nextKey; move = {a: nextA, b: nextB, first, second, low, total: nextTotal};
        }
      }
      visitExchanges(a, b, step, integer, consider);
      if (!move) { stagnation++; continue; }
      groups[left] = move.a; groups[right] = move.b;
      scores[left] = move.first; scores[right] = move.second;
      minimum = move.low; total = move.total; stagnation = 0;
      remember(groups, key);
    }
  }
  const candidates = ranked();
  for (const groups of candidates) checkAssignment(search, groups);
  return candidates;
}

/** [Yukari] Display by descending total, then minimum. This can differ from the MAXIMIN search order. */
function rankCandidates(values: Matrix, candidates: Groups[]): Groups[] {
  return candidates.map(groups => ({groups, score: scoreGroups(values, groups)}))
    .sort((a, b) => b.score.total - a.score.total || b.score.minimum - a.score.minimum)
    .map(candidate => candidate.groups);
}

function formattedMean({total, pairs}: Score): string {
  const cents = Math.floor(total * 100 / pairs);
  // Python rounds exactly representable half cents to the even cent.
  if ((total * 100 % pairs) * 2 === pairs && (2 * cents + 1) % 25 === 0) {
    return ((cents + cents % 2) / 100).toFixed(2);
  }
  return (total / pairs).toFixed(2);
}

/** [Yukari] Serialize retained solutions using the same within-team scores used for comparison. */
function resultCSV(data: Dataset, candidates: Groups[], mode: Mode, all: boolean): string {
  const rows: (string | number)[][] = [[...(all ? ["Candidate"] : []),
    "Team", "Team Size", "Members", "Pair Scores", "Team Total", "Team Mean", "Team Minimum",
    "Overall Total", "Overall Mean", "Overall Minimum", "Mode", ...(data.assignmentId ? ["AssignmentID"] : [])]];
  candidates.forEach((groups, rank) => {
    const overall = scoreGroups(data.values, groups);
    groups.forEach((group, index) => {
      const score = scoreGroups(data.values, [group]), labels: string[] = [];
      eachPair(group, (a, b) => labels.push(data.ids[a] + "-" + data.ids[b] + "=" + data.values[a][b]));
      rows.push([...(all ? [rank + 1] : []), index + 1, group.length,
        group.map(i => data.ids[i]).join("; "), labels.join("; "), score.total,
        formattedMean(score), score.minimum, overall.total,
        formattedMean(overall), overall.minimum, mode, ...(data.assignmentId ? [data.assignmentId] : [])]);
    });
  });
  return csvText(rows, "\n");
}


type Relaxation = {
  upper: number;
  attempted: number[];
  adopted?: number;
  firstTotal?: number;
  status: "impossible" | "timeout" | "cancelled" | "success" | "searching";
};
