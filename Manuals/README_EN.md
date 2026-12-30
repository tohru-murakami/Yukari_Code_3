![Yukari 3](../Images/yukari-v3-banner.png)

*Tohru Murakami was responsible for the banner concept, revision instructions, and final image selection. [Image production record (Japanese)](../Images/README.md)*

# Yukari 3

[日本語](../README.md) · [English](README_EN.md) · [Bahasa Indonesia](README_ID.md)

**Version: 3.1.0+261230.0** — [Changelog](../CHANGELOG.md). Use matching versions of Yukari 3 and Yukari Data Tools for AssignmentID-based roster mix-up prevention.

Yukari helps instructors form teams for practical classes and group learning. It uses questionnaire responses about students’ preferences, motivation, and available time to calculate a compatibility score from 1 to 10 for each pair. Once you set the team sizes, Yukari searches for the best assignments based on the scores of pairs within each team.

## Try a class of ten

1. On GitHub, choose **Code → Download ZIP** and extract the archive. If you received a distribution ZIP, simply extract it.
2. Open **Yukari.html** from the extracted folder in a desktop browser. No installation is required.
3. Choose **Prepare Data → Use demo sample → Continue to Team Assignment → Run optimization**.
4. Look at **Pair compatibility distribution**. Of the 45 possible pairs, eight share a team. With the default settings, all eight score at least 6.

The synthetic example was designed to illustrate the contrast. Results in your class will depend on the responses and team sizes.

## Use your own data

Start in **Prepare Data** with a questionnaire or in **Team Assignment** with a compatibility matrix. The manual explains how to split ten students into three teams and how to discourage placing high scorers together.

For questionnaire-based assignments, we recommend using [Yukari Data Tools (YDT)](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/README_EN.md), a separate application. Use YDT to assign student codes, prepare the questionnaire, and convert responses to a CSV for Yukari 3. After optimization in Yukari 3, use YDT to restore student IDs and names to the team roster. [YDT Quick Start](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_EN.md) · [Google Forms Guide](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_EN.md)

**Manuals** · [日本語](Users_Manual_JA.md) · [English](Users_Manual_EN.md) · [Bahasa Indonesia](<Users_Manual_ID.md>)

[Questionnaire Design Guide](Questionnaire_Guide_EN.md) — Guidance for instructors and a sample questionnaire for students.

[Sample data](<../Sample Data/>) include questionnaires, grades and matrices for 10, 15, 30 and 120 students.

## Privacy and system requirements

Use an up-to-date version of Edge or Chrome on Windows 10 or 11, or Safari 15.4 or later on macOS. Browser feature support suggests approximate minimum versions of Chrome or Edge 98, Firefox 94, and Safari 15.4. These minimum versions have not been tested. Automated pre-release browser tests ran on Windows 11, macOS 15, and Ubuntu 24.04. [Test results](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49693304487)

Open the local HTML file in a desktop browser. Yukari works offline and processes input and results on your device without transmitting them. Keep responses, matrices, and result files private. If you use YDT, give the team-assignment operator only the calculation CSV without names, institutional student IDs, or email addresses. Restrict access to original rosters, code mappings, and responses to the staff who need them. Share only the selected team roster with students.

## Background, citation and license

The Yukari method was studied in anatomy dissection teams. Cite the paper for the method and record the Yukari 3 version or commit and settings for your analysis. If you also use YDT, record its version or commit and settings as well.

Archived software (version 3.1.0+261230.0): [DOI: 10.5281/zenodo.25783017](https://doi.org/10.5281/zenodo.25783017).

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari 3 is distributed under the MIT License. See `LICENSE` in the folder extracted from the distribution ZIP or `Developer/LICENSE` in the GitHub repository.
