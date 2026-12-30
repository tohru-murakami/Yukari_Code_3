# Yukari 3 development

See [Algorithms and reproducibility](ALGORITHMS.md) for the scoring equations, search methods, limits and validation strategy.

## Prerequisites and local development

Use **Node.js 24**. The build and tests were verified with Node.js 24.22.3. Run the commands below from the top-level Yukari 3 folder. The runtime build uses Node.js built-in modules. Developers use npm for the locked Playwright and TypeScript test tools.

```sh
cd Developer
npm ci
npm run typecheck
npm test
npm run build
```

Open the generated **`Yukari.html` at the top level** in a browser. The build strips TypeScript-only syntax and embeds browser and worker JavaScript, CSS, reference settings and demo data. The browser executes the embedded JavaScript.

See [Quality and release procedure](QUALITY.md) for browser setup, the independent oracle, the GitHub Actions matrix and release rules.

## Integration with Yukari Data Tools

[Yukari Data Tools (YDT)](https://github.com/tohru-murakami/Yukari_Data_Tools) is the companion application for preparing questionnaires, converting responses, and restoring student IDs and names to team assignments. Its calculation CSV uses `ID` for the student code; the institutional identifier `studentID` is kept separately. See [YDT quality assurance](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Developer/QUALITY.md) for the cross-application regression test against the published Yukari 3 HTML. The [AssignmentID integration test](https://github.com/tohru-murakami/Yukari_Data_Tools/actions/runs/52690853263) passed on Linux, macOS and Windows against the coordinated Yukari 3 candidate. Use synthetic data to verify this workflow whenever the CSV interface changes.

## Release numbering

Both Yukari 3 and Yukari Data Tools use [Semantic Versioning 2.0.0](https://semver.org/) with a Japanese Standard Time release-date build identifier: `MAJOR.MINOR.PATCH+YYMMDD.R`. Increase MAJOR for incompatible public-interface changes, MINOR for backward-compatible features, and PATCH for backward-compatible fixes. Change the core version when the released functionality changes; the date and same-day build counter are metadata, not SemVer precedence. The counter starts at zero on each release date.

The legacy Yukari 3 release `3.261216.0` is the generation-3 baseline under the previous date-based scheme; it is not retroactively renamed or compared numerically to the new scheme. The first release under this policy is `3.1.0+261230.0`. Keep the two applications' versions aligned for coordinated releases. Use the same version in `CITATION.cff`, Git tags (with a leading `v`), and distribution ZIP filenames.

## Verify the distribution

1. Open the generated `Yukari.html` as a local file. Select **Prepare Data → Use demo sample → Continue to Team Assignment → Run optimization**.
2. Load a compatibility matrix from **Sample Data**, run a search, and export a result CSV. If several candidates are available, select another candidate and verify that its assignment appears and is exported.
3. Repeat with networking disabled. The shipped HTML permits the bundled worker and blocks network connections via Content Security Policy. The offline workflow above was tested in Chrome on macOS.

## Search methods and UI defaults

The UI offers exact MAXIMIN and three heuristic modes (MAXIMIN, RELAX, SUM). With up to 10 students only exact search is enabled. For 11–25 students all four methods are available. From 26 students only heuristic methods are available. The initial selection is exact through 20 students, then heuristic MAXIMIN. A browser-local setting changes that cutoff within 10–25. It is excluded from the settings JSON.

- **Exact search** fixes the objective to MAXIMIN. The solver computes the highest attainable minimum and then the highest total at that minimum. It returns up to ten distinct optima.
- **Heuristic MAXIMIN** seeks the same objective within the time budget. **SUM** seeks the highest total, equivalent to the highest pair-weighted mean for fixed team sizes. **RELAX** is described below. The heuristic defaults are five seconds and up to ten distinct candidates.
- The displayed candidates are ordered by total descending, then minimum descending. The right export saves the selected assignment. The left export adds a Candidate column and is enabled only for multiple candidates.
- See [historical benchmarks](benchmarks/README.md) for prototype measurements and limitations.

## Automatic relaxation

- Use one user-entered lower bound, an integer from 1 to 10 with a default of 4. Compute an upper bound U from the input scores, excluding self-pairs. For teams of size s, take each student’s (s−1)th highest peer score and use the lowest of those scores. For mixed team sizes, sort the counts of eligible peers and the required teammates per seat in ascending order. The greatest threshold for which every count meets its corresponding seat requirement is the bound. Passing this check is a necessary condition. It does not guarantee a valid partition.
- Start at U and divide the remaining total time across the thresholds from the current threshold to the lower bound. If a stage expires, reuse its strongest candidate at the next threshold, one point lower. Rank provisional assignments by the number of under-threshold pairs and then by their total shortfall. After finding a feasible assignment, keep that threshold and use the remaining time to improve its total. Honor cancellation and the overall deadline.
- When U is below the user’s bound, skip search and report infeasibility. When the search budget expires at or above the bound, report that the search found no feasible assignment in time. Keep below-bound assignments out of normal results and CSV exports. Offer explicit MAXIMIN and average-priority reruns for failures caused by the minimum score condition. Keep the selected mode until the user chooses a rerun. Prompt users to correct invalid team-planning inputs before searching.

In a historical offline Chrome test on macOS, the earlier synthetic 120-student matrix with 30 teams of four and a floor of 4 used about 5 seconds. It tested thresholds 9 through 4, adopted 4, and returned a minimum of 4. The total increased from 1290 at the first feasible assignment to 1372 (mean 7.62).

## Project files

| Location | Contents |
| --- | --- |
| `src/ui/` | HTML template, browser controls, translations, and styles |
| `src/core/` | CSV validation, compatibility calculation, team planning, optimizers, and worker |
| `tests/` | Core regression tests and sample validation |
| `benchmarks/` | Prototype scripts and historical measurements |

Run these commands from the top-level folder to rebuild the benchmark prototype and run its 14-student comparison.

```sh
node Developer/benchmarks/build-offline-check.mjs
node Developer/benchmarks/bench.ts . exact
```

## Synthetic samples

Run `node samples.mjs` from Developer to compare the all-pair distribution with within-team scores under default MAXIMIN. Use `node samples.mjs --write` to regenerate CSVs. The nine sizes are 10, 11, 15, 20, 21, 25, 26, 30 and 120. Only 10, 15, 30 and 120 are copied to the public Sample Data folder. The built-in demo uses the public 10-person files. Run `npm run build` after regenerating.

Motivation scores are concentrated at 4–5 (about 85%) and available time at 3–4 (about 80%). Each cohort uses rounded cumulative counts.

Scores are permuted without changing their distribution to model a weak positive association with available time. Both Pearson and Spearman correlations are between 0.20 and 0.30 by design. These simulated associations are not empirical evidence.

About one in five respondents leaves most neutral peer ratings blank (read as 3). Some respondents tend toward 1–2 and others toward 4–5. Several groups of two or three consecutive IDs rate one another 4–5. These patterns are synthetic.

The examples use shuffled study circles and one student whose best compatibility is 6. They illustrate what optimization can do under favorable conditions. They do not estimate performance on real classes. The frozen matrices in benchmarks/fixtures retain the inputs used for older timing and regression checks.

## Assignment identity (Yukari Data Tools interoperability)

YDT may include a random, non-personal UUID v4 in the optional single-cell questionnaire title `Questionnaire Data | AssignmentID=<uuid>`. Yukari 3 preserves it as dataset metadata, never as a student identifier or score. If present, the saved compatibility matrix begins with a single metadata cell `AssignmentID=<uuid>` before the normal `ID,...` header; re-import preserves the value. Both selected-candidate and all-candidates result exports append an `AssignmentID` column with the same ID on every row. Changing the input ID invalidates prior optimization results even when the numeric data match.

Legacy questionnaire and matrix files without IDs still load and retain their original output schema. Older Yukari 3 versions can read the new questionnaire title but may lose its ID, and older matrix readers may not accept the new preamble. Use both updated applications for verified restoration. Invalid metadata is rejected rather than silently treated as a legacy file.
