# Yukari 3 User Manual

Yukari runs entirely in your browser. Open [Yukari.html](../Yukari.html) from the distribution folder. The current distribution opens as a local HTML file.

## Open Yukari and try the sample

1. Open **Yukari.html** from the distribution folder in a web browser.
2. Select **Prepare Data → Use demo sample** and check the team sizes.
3. Select **Continue to Team Assignment → Run optimization**. You can view the teams and compatibility distributions and export the results as CSV.

For your own class, drop a UTF-8 questionnaire CSV into the upload area, or select the area or **Choose file** to load it. Select **Clear data** to clear the loaded questionnaire. You can also load a grades CSV or paste IDs and scores from a spreadsheet. If you already have a compatibility matrix, start under **Team Assignment → Upload CSV files**. The app processes input files and results inside the browser without sending them elsewhere.

**Testing note.** We used GitHub Actions virtual environments to verify opening the HTML file, assigning teams, and importing and exporting CSV files offline in Chromium, Firefox, and WebKit on macOS, Windows, and Linux. On Windows, we also checked Google Chrome and Microsoft Edge.

Basic operation has been reported in Safari on iPad. CSV import and export, switching candidates, and opening the file offline on iPad were outside this verification.

The [sample data](<../Sample Data/>) cover classes of 10, 15, 30 and 120 students. Use the questionnaire and grades for the same class size, or start directly from a compatibility matrix.

These synthetic examples are designed to illustrate optimization. Use the defaults without grade adjustments and compare all pairs with within-team pairs. Results in real classes may differ.

## Choose a team assignment objective

| Option in the app | What it prioritizes |
| --- | --- |
| **MAXIMIN** | Raises the lowest pair compatibility as high as possible. If two assignments tie, it favors higher overall average compatibility. |
| **Respect a minimum score (automatic relaxation)** | Enter the lowest compatibility you will accept as a whole number from 1 to 10. The default is 4. Yukari starts at the calculated upper bound and lowers the trial threshold one point at a time as needed. Once it finds a feasible assignment, it keeps that threshold and improves the average with the remaining time. |
| **Prioritize average compatibility** | Prioritizes overall average compatibility. Some pairs may have low scores. |

With a fixed team plan, raising the total also raises the average. If exact search says “No assignment meets the current settings,” it has determined that those settings are infeasible. If heuristic search says it found no feasible assignment within the search time, the search reached its time limit. In automatic relaxation, Yukari can determine infeasibility when the calculated upper bound is below your minimum. If the minimum score prevents a result, choose **Search again with MAXIMIN** or **Search again for the best average**. The app switches objectives only when you make that choice.

The default **Use exact search through this many students** value is 20. Yukari uses exact search through the selected class size and heuristic search above it. Enter a whole number from 0 to 25. A value of 0 always uses heuristic search. Yukari saves the value in this browser when local storage is available.

Automatic relaxation uses timed heuristic search for all class sizes. Heuristic search runs for 5 seconds by default. Automatic-relaxation results show the adopted threshold, actual minimum, and average compatibility. It tries different initial assignments and moves students between teams, keeping up to 10 distinct candidates by default. **Maximum candidates** sets how many results are kept. MAXIMIN prioritizes the minimum compatibility during the search. The candidate selector and the all-candidates CSV show the results in descending order of total compatibility, with higher minimum compatibility first when totals tie.

Select **Export results (CSV)** to save the selected candidate. When there are multiple candidates, hold Option on Mac or Alt on Windows and select **Export all candidates (CSV)**.

Once the search starts, the same button becomes **Stop search**, with elapsed time to its left. Use it to interrupt either method. Your input files and team plan stay loaded so you can change the settings and run again. When you stop heuristic search, Yukari displays the feasible candidates found so far. Exact search confirms optimality when it finishes. If several assignments tie for the optimum, Yukari shows up to 10 distinct assignments and indicates when more exist. Select **Candidate rank** to view another assignment. Hold Option or Alt to export all the displayed assignments.

Use **Export settings JSON** to transfer reference matrices and adjustment values. Set the exact-search limit separately in each browser.

## Exact search size and benchmarks

Exact search records subsets of students still to be assigned. With `N` students, there are `2^N` possible subsets, or about 1.05 million at 20 students and 33.55 million at 25. The solver also considers the remaining team sizes and compares candidate teams. Runtime varies with the team plan, compatibility scores, and the minimum score threshold.

These development measurements used an Apple Silicon Mac, using the first 10–25 students from the same 120-student sample matrix. The settings were baseline size 4, automatic team count, and MAXIMIN. Heuristic search was repeated with a second random seed for 19–25 students. Its column shows when the search first matched both the exact solution’s minimum and total score within the 5-second run. Heuristic search by itself does not prove optimality.

| Students | Exact search completed (s) | Heuristic search reached the same score (s) |
|---:|---:|---:|
| 10 | 0.0018 | 0.0019 |
| 11 | 0.0033 | 0.0021 |
| 12 | 0.0051 | 0.0013 |
| 13 | 0.011 | 0.0016 |
| 14 | 0.028 | 0.014 |
| 15 | 0.055 | 0.015 |
| 16 | 0.096 | 0.0014 |
| 17 | 0.26 | 0.0015 |
| 18 | 0.59 | 0.027 |
| 19 | 1.08 | 0.018–0.024 |
| 20 | 1.81 | 1.14–2.13 |
| 21 | 6.07 | 0.35–1.52 |
| 22 | 12.40 | 0.0078–0.35 |
| 23 | 22.59 | 0.11–0.20 |
| 24 | 36.08 | 0.35–3.52 |
| 25 | 131.83 | 0.20–0.89 |

Exact search took about 1.81 seconds for 20 students and 6.07 seconds for 21. The default limit of 20 uses roughly five seconds as a guide. The 25-student case took about 132 seconds. The table gives timings from the development benchmark. In a separate test on the same Mac, the updated HTML opened directly in a web browser completed exact search for those 25 students in about 16 seconds. Runtime varies by device and execution environment.
