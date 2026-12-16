// [Yukari] Automatic threshold relaxation separates finding a feasible assignment from improving its total.
/** [Yukari] Bound the best possible minimum by matching sorted eligible-peer counts to sorted seat requirements. */
function compatibilityUpperBound(values: Matrix, sizes: number[]): number {
  // [Yukari] Each seat in a team of size s needs s - 1 eligible peers. Passing this test does not imply that
  // [Yukari] the eligible edges form disjoint complete teams of the required sizes.
  const needs = sizes.flatMap(size => Array<number>(size).fill(size - 1)).sort((a, b) => a - b);
  const histograms = values.map((row, i) => {
    const counts = Array<number>(11).fill(0);
    row.forEach((score, j) => { if (i !== j) counts[score]++; });
    return counts;
  });
  const degrees = Array<number>(values.length).fill(0);
  for (let floor = 10; floor >= 1; floor--) {
    histograms.forEach((counts, i) => { degrees[i] += counts[floor]; });
    if ([...degrees].sort((a, b) => a - b).every((count, i) => count >= needs[i])) return floor;
  }
  return 0;
}

type Deficit = {count: number; shortfall: number; total: number};
function teamDeficit(values: Matrix, group: number[], threshold: number): Deficit {
  let count = 0, shortfall = 0, total = 0;
  for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
    const score = values[group[i]][group[j]];
    total += score;
    if (score < threshold) { count++; shortfall += threshold - score; }
  }
  return {count, shortfall, total};
}

// [Yukari] First reduce the number of violating pairs, then their summed shortfall, then favor a higher total.
const compareDeficit = (a: Deficit, b: Deficit) => a.count - b.count || a.shortfall - b.shortfall || b.total - a.total;
const addDeficit = (a: Deficit, b: Deficit): Deficit =>
  ({count: a.count + b.count, shortfall: a.shortfall + b.shortfall, total: a.total + b.total});
const subtractDeficit = (a: Deficit, b: Deficit): Deficit =>
  ({count: a.count - b.count, shortfall: a.shortfall - b.shortfall, total: a.total - b.total});

/** [Yukari] Try floors in descending order. Only a failed necessary condition establishes impossibility here. */
async function relaxedSearch(search: Search, stoppedByUser: () => boolean,
  progress: (candidates: Groups[], details: Relaxation) => void): Promise<{candidates: Groups[]; relaxation: Relaxation}> {
  const deadline = performance.now() + search.seconds * 1000;
  checkSearch(search);
  const {values, sizes, threshold: lower} = search;
  const upper = compatibilityUpperBound(values, sizes), attempted: number[] = [];
  if (upper < lower) return {candidates: [], relaxation: {upper, attempted, status: "impossible"}};

  const rng = seededRandom(search.seed ?? 0), integer = (max: number) => Math.floor(rng() * max);
  const pause = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  let nextYield = 0;
  let carry: Groups | undefined;

  function initial(threshold: number): Groups {
    const order = values.map((row, i) => ({
      i, priority: row.reduce((sum, value, j) => sum + Number(i !== j && value < threshold), 0) + rng() * 3,
    })).sort((a, b) => b.priority - a.priority);
    const groups: Groups = sizes.map(() => []);
    for (const {i} of order) {
      let pick = -1, best: Deficit | undefined;
      groups.forEach((group, team) => {
        if (group.length === sizes[team]) return;
        const added = {count: 0, shortfall: 0, total: 0};
        for (const peer of group) {
          const score = values[i][peer];
          if (score < threshold) { added.count++; added.shortfall += threshold - score; }
          added.total += score;
        }
        added.total = (group.length ? added.total / group.length : 5.5) + rng() * 2;
        if (!best || compareDeficit(added, best) < 0) { best = added; pick = team; }
      });
      groups[pick].push(i);
    }
    return groups;
  }

  for (let target = upper; target >= lower && !stoppedByUser() && performance.now() < deadline; target--) {
    attempted.push(target);
    // [Yukari] Share the remaining time among all untried floors, including the current one.
    const stageEnd = performance.now() + Math.max(0, deadline - performance.now()) / (target - lower + 1);
    progress([], {upper, attempted: [...attempted], status: "searching"});
    // [Yukari] Reuse the best previous partition but recompute its violations at the new target.
    const groups = carry ?? initial(target);
    const scores = groups.map(team => teamDeficit(values, team, target));
    let score = scores.reduce(addDeficit, {count: 0, shortfall: 0, total: 0});
    let best = score, bestGroups = groups.map(team => [...team]);
    let stagnation = 0;
    for (let step = 0; !stoppedByUser() && performance.now() < deadline; step++) {
      if (score.count === 0) {
        const relaxation: Relaxation = {upper, attempted, adopted: target, firstTotal: score.total, status: "success"};
        checkAssignment({...search, threshold: target}, groups);
        progress([groups], relaxation);
        // [Yukari] Lock the first feasible floor and spend the remaining budget improving the total.
        const candidates = await heuristicSearch({...search, mode: "THRESHOLD", threshold: target}, stoppedByUser,
          candidates => progress(candidates, relaxation), {groups, deadline});
        return {candidates, relaxation};
      }
      if (performance.now() >= stageEnd || groups.length < 2) break;
      if (performance.now() >= nextYield) {
        await pause();
        nextYield = performance.now() + 16;
        if (stoppedByUser() || performance.now() >= stageEnd) break;
      }
      const weakTeams = scores.flatMap((item, i) => item.count ? [i] : []);
      // [Yukari] After stalled repairs, allow temporary setbacks. Only zero-violation assignments are published.
      const perturb = stagnation >= 100;
      const left = perturb ? integer(groups.length) : weakTeams[integer(weakTeams.length)];
      let right = integer(groups.length - 1);
      if (right >= left) right++;
      const a = groups[left], b = groups[right];
      const weakStudents = a.filter(i => a.some(j => i !== j && values[i][j] < target));
      const preferred = perturb ? undefined : weakStudents[integer(weakStudents.length)];
      const outside = subtractDeficit(subtractDeficit(score, scores[left]), scores[right]);
      let chosen: {a: number[]; b: number[]; sa: Deficit; sb: Deficit; overall: Deficit} | undefined;
      visitExchanges(a, b, perturb ? 1 : step, integer, (nextA, nextB) => {
        const sa = teamDeficit(values, nextA, target), sb = teamDeficit(values, nextB, target);
        const overall = addDeficit(outside, addDeficit(sa, sb));
        if (perturb || compareDeficit(overall, chosen?.overall ?? score) < 0) {
          chosen = {a: nextA, b: nextB, sa, sb, overall};
        }
      }, preferred);
      if (!chosen) { stagnation++; continue; }
      groups[left] = chosen.a; groups[right] = chosen.b;
      scores[left] = chosen.sa; scores[right] = chosen.sb;
      score = chosen.overall;
      // Allow a few successive perturbations to escape the same local minimum.
      stagnation = perturb && stagnation < 104 && score.count ? stagnation + 1 : 0;
      if (compareDeficit(score, best) < 0) {
        best = score;
        bestGroups = groups.map(team => [...team]);
      }
    }
    carry = bestGroups;
  }
  return {candidates: [], relaxation: {upper, attempted, status: stoppedByUser() ? "cancelled" : "timeout"}};
}

