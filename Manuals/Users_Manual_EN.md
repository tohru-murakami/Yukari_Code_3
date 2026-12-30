# Yukari 3 User Manual

[日本語](Users_Manual_JA.md) · [English](Users_Manual_EN.md) · [Bahasa Indonesia](<Users_Manual_ID.md>)

## 1. What Yukari does

Suppose you need to divide ten students into three teams. You may be unable to accommodate every preference. How high can you raise the lowest compatibility score among the pairs assigned to the same team? This is the question behind Yukari’s default approach, MAXIMIN.

Compatibility is a score from 1 to 10 derived from two students’ responses. Use it to compare assignments. Avoid drawing conclusions about individual ability or learning outcomes from this score alone. Review the proposed teams against your teaching requirements before making the final decision.

### 1.1 Use Yukari 3 with Yukari Data Tools

Yukari 3 calculates compatibility and optimizes team assignments. Yukari Data Tools (YDT), a separate application, supports the steps before and after optimization: questionnaire preparation, response conversion, and team roster preparation.

| Step | Application | Task and data passed to the next step |
|---|---|---|
| 1 | YDT: Student roster | Load the original roster CSV and save a coded roster CSV with a code for each student. |
| 2 | YDT: Form setup | Prepare a questionnaire from the coded roster and export a Google Forms script or a draft for manual form creation. |
| 3 | Google Forms or another suitable service | Collect authenticated responses and download the response CSV. |
| 4 | YDT: Convert responses | Match the responses to the coded roster and save a Yukari 3 questionnaire CSV without names, institutional student IDs, or email addresses. |
| 5 | Yukari 3 | Load the questionnaire CSV in **Prepare Data**, adjust compatibility if necessary, and optimize the assignment. Save the chosen candidate with **Export results (CSV)** (Sections 4–6). |
| 6 | YDT: Restore results | Match the Yukari 3 result CSV to the original coded roster and save a team roster CSV with institutional student IDs and names. |

The student code (`code`) assigned by YDT corresponds to the calculation identifier (`ID`) in Yukari 3. YDT also accepts `ID` or `Code` when importing a coded roster or code mapping. This identifier is distinct from the institutional student ID (`studentID`). When forming teams within existing groups, save separate questionnaire CSVs in step 4 and repeat steps 5 and 6 for each group.

If different staff handle questionnaire responses and team assignment, give the assignment operator only the calculation CSV, not the code mapping or original responses. Use the same coded roster throughout the process without reassigning codes. Distribute only the team roster to students; keep individual responses and compatibility scores private.

Download YDT from its [public repository](https://github.com/tohru-murakami/Yukari_Data_Tools) using **Code → Download ZIP**, extract the archive, and open **Yukari_Data_Tools.html** in a browser. The [YDT Quick Start](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_EN.md) walks through the workflow with synthetic data, and the [Google Forms Guide](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_EN.md) explains form creation and pre-publication checks. Yukari 3 can also be used on its own. To work without YDT, prepare the questionnaire CSV as described in Section 3.3.

## 2. Try the ten-student example

1. Extract the ZIP archive and open **Yukari.html** in a desktop browser. Choose your language at the top of the page.
2. Select **Prepare Data → Use demo sample**. For this example, leave all **Compatibility adjustments** unchecked.
3. Under **Team configuration**, check that you have two teams of two and two teams of three.
4. Select **Continue to Team Assignment → Run optimization**. **Exact search** is already selected.
5. Compare the team list with **Pair compatibility distribution** under **Results**.

| Default settings | Pairs | Minimum | Mean | Pairs scoring 9 or 10 |
|---|---:|---:|---:|---:|
| All pairs | 45 | 1 | 5.56 | 11 |
| Within teams | 8 | 6 | 9.00 | 7 |

Each two-person team contributes one pair and each three-person team contributes three, for a total of eight. “All pairs” includes every possible pairing among the ten students. It does not represent a single random assignment.

**Now try three teams.** Return to **Prepare Data**, leave **Baseline team size** at 3, select **Team count mode → Set manually**, and enter 3 teams. You get two teams of three and one of four. Run optimization again and compare the minimum and mean.

With three teams there are 12 within-team pairs. The minimum stays at 6 and the mean falls to 7.83. The total rises from 72 to 94 because there are more pairs, so the total alone can be misleading.

The [sample data](<../Sample Data/>) cover 10, 15, 30 and 120 students. The ten-student files match the demo. With 15 students, compare exact and heuristic searches. With 30 or 120, vary the time limit. The examples were designed to illustrate the effect of optimization. They do not estimate the improvement you can expect in a real class.

[questionnaire_10.csv](<../Sample Data/Questionnaire and Grades/questionnaire_10.csv>) · [grades_10.csv](<../Sample Data/Questionnaire and Grades/grades_10.csv>) · [compatibility_10.csv](<../Sample Data/Compatibility Matrices/compatibility_10.csv>)

## 3. Collect questionnaire responses

Use a questionnaire to record students’ preferences numerically. The [Questionnaire Design Guide](Questionnaire_Guide_EN.md) includes sample wording for students.

### 3.1 Question formats

For motivation, use a five-point Likert-type item to ask how strongly students agree with a statement.

> How strongly do you agree with the statement “I’m looking forward to the anatomy lab and want to do my best”?

For a question about availability, give five concrete options.

> The anatomy lab is scheduled to end at 17:30. How late could you stay?

| Score | Motivation | Availability |
|---|---|---|
| 5 | Agree | Past 20:00 |
| 4 | Somewhat agree | Until about 19:00 |
| 3 | Neither agree nor disagree | Prefer to finish on time, by 18:00 at the latest |
| 2 | Somewhat disagree | Prefer to finish around 16:45 |
| 1 | Disagree | Prefer to finish around 16:00 |

### 3.2 Collect and protect the data

Use an authenticated university form or another way to verify respondents. Collect one response per student. Use coded IDs and store the name-to-ID key separately. Limit access to responses and matrices to authorized staff.

Yukari processes files and results in your browser without transmitting them. Check where your form stores responses, where your browser saves downloads and whether those folders sync to a cloud service.

### 3.3 Prepare the questionnaire CSV

If you use YDT, load the questionnaire CSV exported by **Convert responses** directly. To prepare a CSV manually, use the following format.

Save as UTF-8 CSV. The first three columns give the respondent’s ID, motivation, and available time. Each remaining column is headed by the ID of a student in the roster. This example shows four students.

```csv
Questionnaire Data
ID,motivation,time,S01,S02,S03,S04
S01,4,5,,5,4,3
S02,5,3,4,,3,5
S03,4,4,4,3,,4
S04,3,3,3,5,4,
```

S01 gives S02 a 5. S02 gives S01 a 4. The two ratings may differ.

- The first line, `Questionnaire Data`, is optional. Start the header with `ID,motivation,time`, followed by all student IDs.
- Use unique IDs and the same set of students in rows and columns. A prefix such as S in S01 helps preserve leading zeros.
- Leave self-ratings blank. Yukari ignores self-ratings of 1–5 when calculating compatibility. Use integers from 1 to 5. A blank motivation, time or peer rating is read as 3.
- A missing row prevents import. Decide how to handle nonrespondents before collecting data, including whether assigning neutral ratings would be appropriate.

## 4. Prepare data

### 4.1 Import the file and set team sizes

Under **Prepare Data → Questionnaire CSV**, drop the file or select **Choose file**. Check the student count. Use **Clear data** to remove the questionnaire before loading another.

**Baseline team size** ranges from 2 to 15. The default is 3 for up to 15 students and 4 for larger classes. **Automatic** keeps team sizes within one student of each other. Each team must also be within one of the baseline and have 2–15 members. Use **Set manually** to specify the number of teams. If the plan is infeasible, change the baseline or the team count.

### 4.2 Spread high scorers across teams

Select **Reduce compatibility between top-ranked students** and choose how many students to include, up to the number of teams. Selecting zero or one creates no pair to adjust.

Load a two-column grades CSV with an ID and score for every student, or paste the two columns from a spreadsheet. Here are scores for the four students above.

```csv
Student ID,Score
S01,92
S02,73
S03,88
S04,79
```

Selecting the top two reduces only the S01–S03 score by four points under the default settings. Input order breaks ties at the cutoff. Check the list of selected students. A warning appears if you select more than 20% of the class.

### 4.3 Adjust scores for specific students

Enter a regular expression that matches the entire ID. For example, `^(S01|S03)$` selects only S01 and S03. **Reduce compatibility between matching IDs** subtracts four points by default. **Increase compatibility between matching IDs** adds three.

The adjustment applies when both IDs match. Selecting three students affects all three pairs among them. Verify the matches before continuing. Adjustments influence the search but cannot guarantee that students will be placed together or apart.

### 4.4 Review the matrix

Open **Preview compatibility matrix**. Select **Download compatibility matrix CSV** to save the adjusted scores, or **Continue to Team Assignment** to proceed.

## 5. Assign teams

### 5.1 Choose the data source

- **Use current prepared data** carries over the team configuration and adjustments from **Prepare Data**. Return there to change them.
- **Upload CSV files** lets you open a compatibility matrix and configure teams under **Team Assignment**. The top-left cell must be `ID`. Use the same student IDs in the same order on both axes. The diagonal must be zero. All other entries must be integers from 1 to 10. The score for A and B must equal the score for B and A. Yukari uses these scores directly without reapplying adjustments.

### 5.2 Choose an optimization method

If unsure, start with the preselected method.

| Method | When to use it |
|---|---|
| Exact search | Maximize the lowest within-team score, then maximize the total at that minimum. A completed search guarantees optimality. |
| Heuristic search · MAXIMIN | Pursue the same priorities within a time limit. |
| Heuristic search · Respect a minimum score (automatic relaxation) | If you want to exclude scores below 5, set the lower bound to 5. Results below your bound are excluded. |
| Heuristic search · Prioritize average compatibility | Favor the overall mean even if a few pairs score poorly. |

Heuristic search does not guarantee optimality. Automatic relaxation accepts a lower bound of 1–10, initially 4. It starts at a calculated upper bound and lowers the threshold one point at a time if it finds no assignment. It never goes below your bound. Once it finds a feasible assignment, it uses the remaining time to improve the total while maintaining the adopted threshold.

| Students | Default selection | Available methods |
|---|---|---|
| Up to 10 | Exact search | Exact search only |
| 11–20 | Exact search | All four |
| 21–25 | Heuristic MAXIMIN | All four |
| 26 or more | Heuristic MAXIMIN | Three heuristic methods |

### 5.3 Set the time limit or stop a search

Heuristic search defaults to five seconds and up to ten candidates. **Maximum candidates** controls how many distinct assignments are retained, from 1 to 100. Select **Run optimization** to start the timer. **Stop search** lets you inspect valid candidates already found by a heuristic search. Let exact search finish to obtain a proven optimum.

Repeated heuristic searches may produce different candidates. Increasing the time limit to about 30 seconds may yield better assignments.

## 6. Review the results

### 6.1 Compare candidates and scores

Use **Candidate rank** to switch between assignments. Candidates appear in descending order of total compatibility, with higher minimum scores breaking ties. This display order also applies to MAXIMIN. Check each minimum if that is your priority. Exact search displays up to ten tied optimal assignments.

The minimum is the lowest score among all pairs sharing a team. The mean is the total divided by the number of within-team pairs. For fixed team sizes, maximizing the total also maximizes the mean. When the sizes change, compare the mean and minimum because the number of pairs can change.

### 6.2 Save the results

- The red **Export results (CSV)** button on the right saves the selected assignment.
- **Export all results (CSV)** on the left saves all retained candidates. It is disabled when there is only one.

Each CSV row represents one team. The combined export adds a `Candidate` number. The `Pair Scores` column identifies pairs and their scores. If you use YDT, load the result CSV directly into **Restore results** to prepare the roster for students. To prepare a roster manually, copy only `Team` and `Members` from the chosen assignment into a separate file. Save any results you need before changing inputs or settings.

## 7. Settings

### 7.1 Set the default search method

In **Settings → Preselect exact search up to**, choose a cutoff from 10 to 25 students. The default is 20. A cutoff of 15 preselects heuristic MAXIMIN from 16 students onward. With 11–25 students, you can override the selection. Exact search is limited to 25 because time and memory requirements increase rapidly with class size.

### 7.2 Calculate a pair score

Consider S01 and S02 in the ten-student example with the default matrices.

1. Both give each other a 5. Row 5, column 5 of the **Preference matrix** gives a base score of 10.
2. In **Motivation and time adjustment**, motivation ratings of 4 and 5 give +2. Time ratings of 5 and 3 give −1.
3. Add the smaller adjustment. The result is 10 − 1 = **9**.
4. Limit the score to 1–10. Add all applicable adjustments for grades, suppression and promotion, then limit the result to 1–10 again. Applying only the default suppression adjustment to this pair would give 5.

### 7.3 Save and transfer settings

Under **Reference matrices and saved settings**, edit the two matrices and three adjustment values. Settings are saved locally when browser storage is available. Use **Export settings JSON** to save the matrices and adjustments and **Import settings JSON** on another device. Set the exact-search cutoff separately in each browser. It is excluded from the JSON file. **Restore defaults** resets the matrices, adjustments and cutoff.

## 8. Troubleshooting

**Why is exact search disabled?** Classes of 26 or more use heuristic search. Classes of ten or fewer use exact search only.

**Why did automatic relaxation return no candidates?** If the calculated upper bound is below your lower bound, the requirement is impossible. A timeout leaves open the possibility of a solution. Allow more time or reconsider the bound. If you can drop it, select **Search again with MAXIMIN** or **Search again for the best average**.

**Why will my CSV not load?** Compare it with a sample. Check encoding, column count, duplicate IDs, leading zeros and extra columns. For matrices, check the ID order on both axes.

## 9. Reference

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

## Preventing roster mix-ups with AssignmentID

When Yukari Data Tools (YDT) assigns anonymous codes, it generates a random assignment identifier (`AssignmentID`) that is not derived from names or student numbers. The identifier is carried from the finalized roster to the Yukari 3 input CSV, compatibility matrix, and assignment results CSV. For name restoration, use the same finalized roster saved at the time of code assignment. If the identifiers differ, YDT blocks preview and export. If either file uses an older format without the identifier, YDT warns that the match has not been verified. AssignmentID detects accidental mismatches; it is not a digital signature. Use compatible versions of both applications and do not edit the identifier manually.
