# Yukari 3 algorithms and reproducibility

This guide describes the TypeScript implementation. For the educational setting, see [Murakami et al., Anatomical Sciences Education (2025)](https://doi.org/10.1002/ase.70124). Cite the software revision separately when reporting an analysis. The current search options and implementation details should not be attributed to the published intervention without checking the original protocol.

## 1. Reading the source

Start with [data.ts](src/core/data.ts) for inputs and scoring. [app.ts](src/ui/app.ts) converts the selected method into a search request. [worker.ts](src/core/worker.ts) dispatches the request to [solver.ts](src/core/solver.ts) or [relax.ts](src/core/relax.ts). The worker receives numeric scores and team sizes. The interface associates the resulting indices with student IDs for display and export.

## 2. Assignment problem

For a fixed list of team sizes $s_1,\ldots,s_k$ summing to $n$, assign every student to exactly one team. Let $E$ be the set of unordered pairs of students assigned to the same team. Each pair contributes once, even though the matrix contains both directions.

$$
P=|E|=\sum_{t=1}^{k}\binom{s_t}{2},\qquad
M=\min_{\{i,j\}\in E} C_{ij},\qquad
T=\sum_{\{i,j\}\in E} C_{ij}.
$$

For example, teams of sizes 3, 3 and 4 contribute 3, 3 and 6 pairs. The overall mean is $T/12$. Giving each team mean equal weight would give a different statistic. Holding the sizes fixed makes maximizing $T$ equivalent to maximizing $T/P$.

## 3. From questionnaire responses to compatibility

`readQuestionnaire` matches columns to respondents by ID. A blank cell becomes 3, including a blank motivation or time response. A missing row fails validation. Self-ratings are excluded from scoring. Each nonempty rating cell must still contain a digit from 1 through 5.

Let $r_{ij}$ be student $i$’s response about working with $j$, $m_i$ motivation and $t_i$ availability. Use the preference table $F$ and adjustment table $A$ from the selected settings. Both have five rows and five columns. The equations use one-based indices. See [default settings](src/core/default_settings.json) for the shipped values.

For distinct students, define $L(x)=\min(10,\max(1,x))$. The first stage of `buildMatrix` gives

$$
B_{ij}=L\left(F(r_{ij},r_{ji})+\min\{A(m_i,m_j),A(t_i,t_j)\}\right).
$$

For each optional rule $q$, let $S_q$ be its set of IDs and $w_q$ its adjustment in points. The second stage gives

$$
C_{ij}=C_{ji}=L\left(B_{ij}+\sum_{q:\ i,j\in S_q}w_q\right),\qquad C_{ii}=0.
$$

Both IDs must match a rule. Grade-based, suppression and promotion adjustments can overlap. Clipping twice matters. For example, a hypothetical first-stage raw score of 12 followed by a penalty of 4 yields 6 after the two stages, compared with 8 if clipping occurred only at the end. A penalty changes the score without prohibiting a pair.

`rankGrades` compares decimal values without converting them to binary floating point. It selects the requested number of eligible IDs and flags a tie across the cutoff. Preserve the input order when reproducing a tied selection. An imported compatibility matrix bypasses these scoring steps.

## 4. Fixing team sizes

`teamPlan` limits sizes to the reference size $m$ plus or minus one, within 2–15. Automatic selection first tries $\lceil n/m\rceil$ teams. If this would make teams too small, it tries the largest count allowed by the lower size bound and checks the upper bound. An explicit count must also satisfy the size constraints.

For $n=kq+r$, where $0\le r<k$, the plan has $k-r$ teams of size $q$ and $r$ of size $q+1$. With ten students and reference size three, automatic sizing gives 2, 2, 3, 3. Requesting three teams gives 3, 3, 4. These plans have different pair counts, so raw totals are not directly comparable.

## 5. Objectives and presentation

| Method in the interface | Search criterion |
|---|---|
| Exact | Maximize $M$, then maximize $T$ among ties. |
| Heuristic MAXIMIN | Seek the same lexicographic objective within a time limit. |
| Automatic relaxation | Find a feasible floor, then improve $T$ while keeping that floor. |
| Best average | Maximize $T$ for the chosen sizes within a time limit. |

The internal fixed-floor mode, `THRESHOLD`, is used after a successful relaxation and in tests. The solver checks every pair against the floor. An acceptable team average alone cannot satisfy that constraint.

`rankCandidates` orders retained assignments by descending total, then descending minimum. A heuristic MAXIMIN pool can contain several minima. The first displayed candidate can therefore differ from the best candidate under the search objective. Record which candidate was used.

## 6. Exact search

`exactSearch` uses a bit mask $U$ for the unassigned students. For two possible team sizes, $a$ counts the remaining smaller teams. The number of larger teams follows from $|U|$ and $a$. For uniform sizes the counter is zero. The subset tables hold cardinality, internal minimum and total. A subset already violating the fixed floor may have an incomplete total because it cannot be selected.

At each state, `visitTeams` enumerates allowed teams $G$ containing the lowest-index member of $U$. Every partition has exactly one such team. This removes duplicates caused by reordering teams. Let $a'$ be the updated counter, and let $m(G)$ and $t(G)$ be the minimum and total for $G$.

The first pass computes the best attainable minimum.

$$
D(U,a)=\max_G\min\{m(G),D(U\setminus G,a')\}.
$$

The second pass fixes the root optimum $f$ and computes

$$
V(U,a)=\max_{G:\ m(G)\ge f}\{t(G)+V(U\setminus G,a')\}.
$$

Only feasible children participate. The empty remainder contributes 11 to the first recurrence and 0 to the second. A memo entry of −2 means unseen and −1 means infeasible.

Why two passes? Suppose a chosen team fixes the minimum at 6. For the remainder, a solution with minimum 7 and total 40 can beat one with minimum 8 and total 38 because both complete assignments have minimum 6. Keeping only the locally best lexicographic remainder could discard the better total.

`collect` follows only transitions that achieve the optimal total at the fixed floor. It retains up to ten distinct solutions and checks for an additional one to set `hasMore`. The output cap does not truncate optimization.

## 7. Heuristic search

`heuristicSearch` creates randomized greedy assignments. Students with many incompatible peers at the current floor receive priority, with random variation between attempts. Each placement respects capacity and the floor. If construction stalls, the search can restart.

For MAXIMIN the scalar key is $M(10P+1)+T$. Since $T\le10P$, a one-point improvement in $M$ always dominates a change in $T$. Other modes use the total after feasibility checks.

A move changes two teams. On even MAXIMIN steps one comes from the teams with the lowest minimum. Every fourth step, if the two teams contain at most seven students in total, the solver enumerates size-preserving splits. Otherwise it proposes a swap. Scores of unaffected teams are reused. Only strict improvements are accepted in this phase. Each local run permits up to 3,000 steps or 600 consecutive unsuccessful steps, subject to the overall deadline.

The candidate pool canonicalizes member and team order to remove duplicate partitions. Its size is independent of the number of assignments evaluated. Repeated searches can end with different results.

## 8. Automatic relaxation

For a proposed floor $f$, join two students when $C_{ij}\ge f$. A seat in a team of size $s$ requires at least $s-1$ eligible neighbors. Sort all student degrees and all seat requirements separately in ascending order. If a degree is smaller than the corresponding requirement, too few students can fill the more demanding seats.

`compatibilityUpperBound` returns the largest floor passing this necessary condition. It may overestimate the attainable minimum. For example, in a six-vertex cycle every vertex has degree two, yet the graph contains no triangle and cannot form two teams of three at that floor.

If the bound falls below the user’s lower limit, the requested floor is impossible. Otherwise, the search tries descending integer floors, sharing the remaining time across the remaining levels. At each level it favors fewer violating pairs, then a smaller sum of shortfalls, then a higher total. Temporary perturbations help escape stalled repairs. The best partition can carry over to the next lower floor.

On reaching zero violations, the search locks the floor and passes the feasible assignment and original deadline to the fixed-floor optimizer. Failure at a higher level may reflect the time limit. The adopted floor is not guaranteed to be the highest feasible one. A timeout or cancellation alone does not establish infeasibility.

## 9. Computational cost and limits

The compatibility matrix uses $O(n^2)$ space. Exact subset preprocessing takes $O(n2^n)$ time in the worst case. The three subset arrays use four bytes per mask in total. Each memo table adds two bytes per mask per possible smaller-team count. For $b$ smaller teams the memo space per pass is $2(b+1)2^n$ bytes. The two passes may overlap in memory until garbage collection.

At 25 students the subset arrays alone use 128 MiB. With uniform sizes one memo table adds 64 MiB. The search must also enumerate possible teams at each visited state. For a size $s$ and $u$ remaining students, anchoring leaves up to $\binom{u-1}{s-1}$ teams to examine. The 25-student cap is an implementation limit, not a runtime guarantee.

For cohorts of up to ten students the interface permits only exact search, offers all four methods for 11–25, and uses heuristics above 25. The automatic selection cutoff defaults to 20. A manual choice within the permitted range overrides the default.

## 10. Reproducibility

Record the repository commit, input ordering, scoring tables, optional rules, team sizes, method, floor settings, time budget, candidate limit and selected assignment. For timed runs also record the runtime, device, elapsed time, termination status and objective values. The seeded generator defaults to seed 0. A fixed seed reproduces the random sequence, while timing affects how many moves are attempted.

Use synthetic fixtures when sharing examples. The generator in [samples.mjs](samples.mjs) deliberately shapes response distributions and the association between time and grades. Its random partitions preserve team sizes. The interface histogram instead compares all possible pairs with pairs within the selected teams.

## 11. Validation and build

See [developer instructions](README.md) for commands and [the verification report](VERIFICATION_REPORT.md) for the historical test environment.

- [Independent oracle](tests/oracle.test.mjs) enumerates permutations on small fixtures and compares optimal scores and partitions. Pinned Python outputs cover shared objectives.
- [Core tests](tests/yukari.test.mjs) cover input handling, bounds, ties, candidate ordering and relaxation.
- [Performance checks](tests/performance.mjs) exercise 120 students under time limits. [Browser tests](tests/e2e/) exercise the standalone file.
- [build.mjs](build.mjs) removes standalone TypeScript notes marked `[Yukari]` before stripping types. Reserve the marked line format for source notes. Keep it out of template strings. The build uses the resulting scripts to compute content security policy hashes. For a comment-only revision, rebuild and check that `git diff --exit-code -- ../Yukari.html` succeeds from the Developer directory.

## 12. Interpretation

An optimum refers to the specified scores, constraints and objective. Neither exact optimization nor a high score establishes an educational effect. Students’ responses are contextual. Keep individual responses and pairwise scores confidential when reporting results.
