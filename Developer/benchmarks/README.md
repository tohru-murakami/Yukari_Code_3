# Historical search benchmarks

These timings document earlier development work. They are not estimates for the current browser build or the current public samples. The prototype uses the archived [120-student matrix](fixtures/compatibility_120.csv). For commands and environment requirements, see the [developer guide](../README.md).

Exact search records subsets of students still to be assigned. With `N` students, there are `2^N` possible subsets, or about 1.05 million at 20 students and 33.55 million at 25. The solver also considers the remaining team sizes and compares candidate teams. Runtime varies with the team plan, compatibility scores, and the minimum score threshold.

These development measurements used an Apple Silicon Mac, using the first 10–25 students from the archived 120-student matrix. The settings were baseline size 4, automatic team count, and MAXIMIN. Heuristic search was repeated with a second random seed for 19–25 students. Its column shows when the search first matched both the exact solution’s minimum and total score within the 5-second run. Heuristic search by itself does not prove optimality.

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

Exact search took about 1.81 seconds for 20 students and 6.07 seconds for 21. The default limit of 20 uses roughly five seconds as a guide. The 25-student case took about 132 seconds. The table gives timings from the development benchmark. In a separate test on the same Mac, the HTML build tested at that time opened directly in a web browser completed exact search for those 25 students in about 16 seconds. Runtime varies by device and execution environment.
