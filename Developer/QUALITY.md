# Quality and release procedure

Run from `Developer/` with Node.js 24 and its npm installation.

```sh
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e -- --project=chromium --project=firefox --project=webkit --project=tablet
npm run test:performance
```

`npm ci` uses the committed lock file. The dependency directory, temporary output, and browser reports stay out of Git and out of the distribution. Release packaging copies the standalone HTML, user manuals, synthetic samples, README, and MIT license. It uses the same HTML build as before.

## Documentation checks before packaging

1. Check the root README and both localized introductions in `Manuals/`. Open each manual from the extracted distribution and verify relative links to the sample CSVs.
2. With default settings and adjustments off, the ten-student demo yields two pairs and two triples. Verify 45 possible pairs, eight within-team pairs, minimum 6, total 72 and mean 9.00.
3. Confirm the method choices at 10/11, 20/21 and 25/26 students. Check that the two export buttons work without modifier keys and that the combined export is disabled for a single candidate.
4. Keep the three user manuals aligned when changing UI text, CSV examples, defaults or search behavior. Preserve historical timings separately in [benchmarks](benchmarks/README.md).

## Evidence and responsibilities

- Product behavior comes from the user manuals, the search contract in the developer README, and the decisions recorded in reviewed changes.
- The exact-search test enumerates all permutations for small synthetic cases with an independent factorial oracle. The reference score uses the declared objective. The tests verify distinct partitions, the ten-result cap, required team sizes, student coverage, the score floor, and invariance of optimal scores under input permutations. Tied candidates can differ with the input order when the cap is reached.
- The archived Python code is a second reference for MAXIMIN, SUM and the fixed threshold only. `tests/fixtures/python-exact.json` records its commit and results. To reproduce it, run `python3 tests/record-legacy.py /path/to/Yukari_Code_3_Python` from `Developer/` and compare the output with the saved file. Review any change in the reference values against the specification and brute-force results before replacing the fixture.
- Heuristic searches are scored on feasibility, ranking, response to deadline/cancellation, and quality with seeded synthetic data. Wall-clock runs with a fixed seed can execute different numbers of moves on different machines, so the performance report records actual scores and elapsed time. The near-30-second budget is measured for both MAXIMIN and automatic relaxation on the 120-student sample. The report indicates feasibility separately.
- Playwright opens the shipped `Yukari.html` using `file://` with networking disabled. It checks downloads with synthetic data and listens for outgoing HTTP(S) requests. The tab-separated grades test exercises the input text path using automated keyboard text insertion. OS clipboard commands and touch without an external keyboard remain part of the manual checklist.
- Synthetic fixtures and generated examples are the only data permitted in tests, artifacts, and reports. Keep real class files outside the Git checkout. Before staging, inspect `git status --short` and `git diff --cached --name-only` for unexpected files. Attach only synthetic traces and CSVs.

## GitHub Actions and release approval

| Event | Jobs |
| --- | --- |
| Branch push or pull request | Linux type check, core/oracle tests, build consistency, and Chromium smoke tests |
| Manual `smoke` | Same checks |
| Manual `release`, push of a `v*` tag, or push to a `review/*` branch | Regular checks plus macOS, Windows and Linux browser matrices, tablet emulation, and the performance run |

The full matrix runs bundled Chromium, Firefox and WebKit on all three hosted OS families. On Windows it also runs the Chrome and Edge channels. Playwright WebKit and simulated devices are separate from Safari and iPadOS on physical hardware.

For a private repository, check included minutes and failure-artifact storage before the full run. Standard public runners are free under the documented terms. Current excess-use rates for standard two-core Linux, Windows and macOS runners are $0.006, $0.010 and $0.062 per minute respectively. GitHub rounds minutes per job. For illustration, two Linux jobs running five minutes each cost $0.06 outside quota. If a full run takes a total of 15 Linux minutes, 10 Windows minutes and 10 macOS minutes, it costs $0.81 outside quota, before storage. Actual runtime and the account allowance determine the bill. [GitHub billing](https://docs.github.com/en/actions/concepts/billing-and-usage) · [Runner rates](https://docs.github.com/en/billing/reference/actions-runner-pricing) · [Playwright browser support](https://playwright.dev/docs/browsers)

Once hosted checks have names and a run history, require **core** and **smoke** on the default branch in repository rules where the plan allows. The release-candidate job creates a downloadable bundle only after all required jobs succeed. It does not publish a GitHub Release. The owner checks the manual results, confirms the commit, and makes the final release decision. Use the artifact from that green run.

When a check fails, inspect `test-output/core.log`, the Playwright JSON or HTML report, and the failure screenshot and trace. The workflow keeps artifacts for 14 days. Fix implementation issues within the agreed specification. Record test changes, including any deleted, skipped, disabled, or loosened assertion, in the PR and Japanese verification report. Ask the owner before changing product requirements. When a second reviewer is available, ask them to review the specification and independently derived expectations before merging.

## Zenodo archiving from the first release

### Before the first public release

- [ ] Review the repository, including its history, for private data and material that cannot be redistributed. Obtain the owner's approval before changing visibility to public.
- [ ] Once the repository is public, link the owner's GitHub account to the intended [Zenodo account](https://zenodo.org/). Use the production service for published releases.
- [ ] In the Zenodo profile menu, open **GitHub**, click **Sync now**, and enable the slider for `tohru-murakami/Yukari_Code_3`. Refresh and confirm that the repository is still enabled. See [Zenodo's setup guide](https://help.zenodo.org/docs/vcs/enable-repository/).

### Before publishing each GitHub Release

- [ ] Confirm that the repository is enabled in Zenodo before publishing the release, including the first one. A successful Actions run alone does not confirm this.
- [ ] Update and validate [CITATION.cff](../CITATION.cff) using the [release numbering policy](README.md#release-numbering). Check the author, license, version and release date. Keep the article DOI under references. Do not reuse the article DOI or an earlier version DOI as the new software DOI.
- [ ] Use CITATION.cff as the metadata source. Adding a root-level .zenodo.json would [override it](https://help.zenodo.org/docs/vcs/describe-software/citation-file/).
- [ ] Complete the release checks above on the tagged commit. Attach the tested distribution ZIP to the GitHub Release and obtain the owner's final approval before publishing.

### After publication

- [ ] Check Zenodo for the archived source and verify the title, creator, version, license, and corresponding GitHub release. If the record is missing, inspect the integration status before attempting another release or a manual upload.
- [ ] Verify that the version DOI resolves to this release. Add it to the GitHub release notes and use it for studies that used this version. Record the all-versions DOI separately for project-wide links.
