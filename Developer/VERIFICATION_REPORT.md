# Yukari 3 TypeScript Verification Report

- **Build tested** — Yukari 3T distribution build with automatic threshold relaxation, commit `3ceff59f686090c015d814efb1f54ba66bf66046`.
- **Distribution HTML SHA-256** — `dcef99e1da40c5dd24bf80aa44e43a5d3c0eed2112a92bdef373ac2e7bce53f7`. The HTML file was identical to the previous distribution file.
- **Test date** — December 15, 2026 (Japan Standard Time). Browser tests ran at 16:22 and again at 16:25.
- **Environment** — Apple Silicon Mac, macOS 27.2.1, Node.js 24.22.3, TypeScript 5.8.3, Playwright 1.66.0.
- **Status** — The automated suite passed on GitHub Actions, and a private release candidate was built. Tests on physical devices remained pending before the final release decision. Firefox failed to launch on the local Mac but passed on the GitHub-hosted macOS runner.

## Test results

| Test suite | Passed | Failed | Not run | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Mathematics, data processing, and integration | 15 | 0 | 0 | 0 |
| Type checks (user interface and search engine) | 2 | 0 | 0 | 0 |
| Local Mac browser automation (final run) | 19 | 6 | 0 | 0 |
| Full GitHub Actions browser suite | 67 | 0 | 0 | 0 |
| Performance measurements with 120 students | 4 | 0 | 0 | 0 |

All six local Firefox failures occurred before the browser could display the application. Application behavior in Firefox on this Mac remains unverified. The GitHub Actions suite included 18 tests on Linux, 30 on Windows, and 19 on macOS. The table reports these results separately because the environments differed from the local Mac.

## Optimization and comparison with the earlier Python version

- An independent implementation generated team assignments by enumerating all permutations. The comparison covered 21 cases across seven synthetic datasets and three objective functions. In every feasible case, the best TypeScript solution belonged to the set of optima found by exhaustive search. Reversing the input order preserved the optimal objective value. Tests also checked the specified team sizes and team count, missing or duplicate students, duplicate solutions among ties, and the limit of 10 solutions.
- The earlier Python version at commit `5e8981776943fb7c9078a440a656b8e71ba254a2` ran on the local Mac to generate reference results for 12 cases. The comparison covered minimum and total compatibility for MAXIMIN, and total compatibility and feasibility for SUM and the fixed-threshold method. All 12 cases matched. Tests for automatic threshold relaxation followed the TypeScript specification.
- Evaluation of the heuristic search covered solution feasibility, team composition, the threshold applied, handling of timeouts and interruptions, and ranking. Matching the global optimum was not a pass criterion.

## Browser and output tests

| Local test environment | Result |
| --- | --- |
| Playwright Chromium 160.0.8195.19 | 6 passed |
| Playwright WebKit 27.2 | 6 passed |
| Installed Google Chrome 159.0.8154.59 | 6 passed |
| Playwright WebKit with an iPad-sized viewport | 1 passed, covering taps in portrait and landscape orientations |
| Playwright Firefox 162.0 | 6 launch failures. Firefox could not open the profile, so the application remained untested. |
| Safari on physical hardware, Edge, and Chrome on Windows | Outside the scope of this local run |

The tests opened the distribution HTML file directly in a browser with networking disabled. They covered synthetic CSV import and export, the Japanese and Indonesian interfaces, selection of alternative solutions, simulated Alt/Option input, saved settings, error messages, interruption, and restart. The tests detected no HTTP or HTTPS requests from the application. Automated testing of the grades field covered tab-delimited text entry. Actual clipboard operations on each operating system still require manual checks.

## Performance with 120 students in 30 teams

All runs used the same synthetic dataset and a random seed of 0. For MAXIMIN, the table reports the solution ranked first by the search objective. The interface sorts solutions by total compatibility, so the first displayed solution may differ.

| Method | Time limit | Elapsed time | Threshold applied | Minimum compatibility | Total | Mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| MAXIMIN | 5 s | 5.00 s | — | 3 | 1,397 | 7.76 |
| MAXIMIN | 30 s | 30.00 s | — | 4 | 1,367 | 7.59 |
| Automatic relaxation | 5 s | 5.00 s | 5 | 5 | 1,400 | 7.78 |
| Automatic relaxation | 30 s | 30.00 s | 5 | 5 | 1,403 | 7.79 |

The 30-second MAXIMIN run achieved a higher minimum compatibility score. Both automatic relaxation runs started at the upper bound of 9. The 30-second run scored three points higher in total. Each row represents a single trial. Even with the same random seed, device speed and other factors affect how many iterations a time-limited search can complete.

## Issues and follow-up

- The first Chromium test changed the team size before the new CSV had loaded. The revised test waited for the team composition to update after import and ran again with the same expected values. All tests remained enabled, and the pass criteria stayed unchanged.
- Firefox still failed to locate its profile after a retry using the resolved filesystem path for the temporary directory. A [similar issue on macOS 27](https://github.com/microsoft/playwright/issues/42768) has been reported to Playwright. The cause on this Mac remains unknown. Firefox tests passed on the macOS, Linux, and Windows runners in GitHub Actions. The local launch failure on macOS 27.2.1 remains open.
- The interface in the tested build appeared to lack a dedicated button for exporting all solutions without a keyboard. Whether to offer this feature to touchscreen users remained an open design decision.

## Manual verification checklist

- **Chrome and Safari on macOS, Edge and Chrome on Windows 11** — Perform the following steps once in each browser using the same synthetic CSV. Double-click the downloaded HTML file to open it. Drag and drop the CSV, select an alternative solution, and save the result. Copy synthetic grades from a spreadsheet and paste them into the application. Use Option or Alt to export all solutions.
- **Safari on iPadOS** — Open the distribution HTML file from the Files app. Without an external keyboard, import a CSV, select a solution, and save it using the standard CSV export in both portrait and landscape orientations. Disconnect from the network and check that the file opens again.
- **Before release** — Confirm that the full GitHub Actions suite and the manual checks above cover the same commit. If another reviewer can independently check the specification and expected results, record the findings. An independent review template was prepared during this verification cycle. The review itself was still pending.

## GitHub Actions

On December 15, 2026 (Japan Standard Time), the TypeScript version was pushed to the private [Yukari_Code_3 repository](https://github.com/tohru-murakami/Yukari_Code_3). GitHub Actions tested commit `c82be1f436b771086996c08033ccac4b7e8ccb81`.

| Run | Result |
| --- | --- |
| [Initial push smoke tests](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49489330662) | Core tests and Chromium smoke tests passed. |
| [Full pre-release suite](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49489356490) | All seven jobs passed. The run completed 19 browser tests on macOS, 18 on Linux, and 30 on Windows, along with type checks, core tests, smoke tests, performance measurements, and release candidate packaging. |

On Windows, six tests passed in each of Chromium, Firefox, WebKit, Google Chrome, and Microsoft Edge. The 19 macOS tests included one tablet simulation.

The GitHub-hosted Linux runner also measured performance with 120 students in 30 teams. These measurements used a different environment from the local Mac benchmarks above.

| Method | Time limit | Threshold applied | Minimum compatibility | Total |
| --- | ---: | ---: | ---: | ---: |
| MAXIMIN | 5 s | — | 3 | 1,372 |
| MAXIMIN | 30 s | — | 3 | 1,397 |
| Automatic relaxation | 5 s | 4 | 4 | 1,365 |
| Automatic relaxation | 30 s | 4 | 4 | 1,400 |

The HTML file in the downloaded [private release candidate](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49489356490/artifacts/16855720453) had the same SHA-256 hash as the local distribution file. The package contained the HTML file, README, manuals in three languages, synthetic data, and the MIT license. Use the checklist above to complete device testing and decide whether to publish the release.
