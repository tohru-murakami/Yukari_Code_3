# Student preferences for team assignments

Yukari 3 Questionnaire Design Guide

This guide helps instructors design questions and handle responses. The appendix provides a student questionnaire for an anatomy lab.

[Shared section: questionnaire design](#shared-guide) · [Practical section: Prepare data for Yukari 3](#application-guide)

The shared section is identical to the one in the [Yukari Data Tools Google Forms Guide](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_EN.md#shared-guide). If you have already read it, go directly to the [practical section](#application-guide).

<a name="shared-guide"></a>

## Shared section — Questionnaire design and management

Who students work with can affect how freely they discuss ideas and how easily they get things done. They may not do their best work with their closest friends.

Before assigning teams, ask each student, “If we were on the same team, how comfortably and effectively could I learn with this person?” Also ask about their motivation and the time they can devote to the activity.

### 1. Before you begin

#### Who might work together?

List everyone who could be assigned to the same team. If teams are formed across a class, include the whole class. If you are forming subteams within a fixed team of ten, a list of those ten students is enough.

#### Who handles responses?

Students may share information they want to keep private. **Set up the process so that staff can assign teams without investigating personal relationships.**

- Where available, use a survey system that verifies identity through institutional accounts. Tell students how you identify respondents.
- Keep the number of people handling responses to a minimum. Keep individual responses confidential, including among teaching staff.
- Do not send completed responses back to respondents. Protect against accidental disclosure, including someone looking over a student’s shoulder at a screen.
- Give each student a unique ID for the calculations. Store the list linking names to IDs separately.
- Announce team membership only. Keep responses and compatibility scores private.

Decide in advance how to explain the purpose of the survey, whether participation is voluntary, how responses relate to grading, how to handle nonresponse, and when and how to delete the data. The standard questionnaire examples assume that responses are used only for team assignment. Obtain separate consent from each individual for any additional use, such as research.

### 2. What to ask

#### Motivation (`motivation`)

Name the activity and ask students to choose the response closest to how they feel now. A reminder next to the question that responses will not affect grades can encourage candid answers.

> **Anatomy lab example**  
> How strongly do you agree with the statement “I’m looking forward to the anatomy lab and want to do my best”?

#### Available time (`time`)

Even highly motivated students may have difficulty staying late because of commuting or paid work. Ask about availability separately. Students need not explain their circumstances.

If teams decide when to finish, use the scheduled end time as a reference. For projects outside class, you could ask how much time students can set aside each week.

> **Anatomy lab example**  
> The lab is scheduled to end at 17:30, but the actual finish time varies by team and day. How late could you stay?

#### Preferences for working together

Ask students to imagine working with each person on the roster. Explain what “good” and “poor” mean immediately before showing the list.

> Think about how comfortably you could work and how much you could learn with this person. Focus on how you would learn together. You do not need to judge their character or ability.

Ask each student independently about every other student. For example, A answers about working with B, and B answers about working with A. Yukari uses both responses to calculate compatibility for the pair.

### 3. Make the form easy to complete

The questionnaire incorporates principles of behavioral design informed by more than a decade of practical experience. Visual cues, including emojis, are deliberately used to guide respondents intuitively and reduce response errors, rather than as decoration.

#### Pair numbers with facial expressions

Reversing 5 and 1 gives the program the opposite of the student’s intended response. Add an emoji to each number and keep the order consistent on every page.

| 5 😀 | 4 🙂 | 3 😑 | 2 😰 | 1 😱 |
|---|---|---|---|---|
| Good | Fairly good | Neutral | Fairly poor | Poor |

> **Experience in an anatomy lab**  
> Before we added emojis, about one student each year reversed the meanings of 5 and 1. We observed no further reversals after adding them.

Just before submission, ask students to check the direction of the scale and explain how to go back to correct an entry.

#### Allow blanks

Explain that a blank preference counts as 3 (neutral). Students can skip someone they barely know. Make each row optional.

A large number of 1s and 2s can make optimization harder. You may suggest keeping the two ratings combined to around 10–20% of the entire roster at most. This is a guideline. Run the optimization with the original responses even if the proportion is higher.

#### Long rosters

Use a familiar order, such as student ID order. For 100 students, you could use four pages of 25 and label each range, such as “Students 1–25.” Repeat the scale and the meaning of blanks at the top of each page.

Test the form on a phone. Check that both ends of the scale are visible, that students can continue with blank rows, and that they can return to earlier pages to make corrections.

<a name="application-guide"></a>

## Practical section — Yukari 3

### 4. Prepare a CSV file for Yukari

Try the entire process with a fictitious roster before distributing the form.

[Yukari Data Tools (YDT)](https://github.com/tohru-murakami/Yukari_Data_Tools) automates student coding, questionnaire preparation, and response conversion. See the [practical section of the Google Forms Guide](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_EN.md#application-guide) and the [YDT Quick Start](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_EN.md). Import the questionnaire CSV exported by YDT directly under **Prepare Data** in Yukari 3. The following steps are for preparing the CSV manually, without YDT.

1. Match respondents to the roster. If multiple submissions are allowed, keep one per student according to the rule announced in advance.
2. Use the same ID list for respondents and the people named in the questions.
3. Convert labels and emojis to integers from 1 to 5. In the appendix, motivation and availability run from 5 to 1 from top to bottom. For each classmate, use the number printed beside the selected emoji.
4. Put respondents in rows and classmates in columns. Exclude names, email addresses, timestamps, and the final confirmation question.
5. Save as UTF-8 CSV and import the file under **Prepare Data** in Yukari.

#### Example for four students

```csv
Questionnaire Data
ID,motivation,time,S01,S02,S03,S04
S01,4,5,,5,4,3
S02,5,3,4,,3,5
S03,4,4,4,3,,4
S04,3,3,3,5,4,
```

The 5 in row S01, column S02 is S01’s response about working with S02. The reverse entry is 4. Leave each student’s own cell blank.

**A blank answer and a missing row are different.** Yukari reads blanks for motivation, time, and preferences as 3. It cannot import the file if a roster ID has no row. If your policy assigns 3 to all answers for a nonrespondent, include the student’s ID and leave the remaining cells in that row blank.

---

### Appendix. Sample student questionnaire for anatomy lab teams

This example assumes one coordinator handles the responses and students may resubmit until the deadline. Fill in the brackets and check that the form settings match the instructions.

#### Introduction

You will spend several months working together in anatomy lab, usually in teams of four. We would like to hear your preferences to help everyone work comfortably.

A computer program will use your answers to find team assignments that accommodate everyone’s preferences as far as possible. We cannot guarantee every request.

**Deadline — [date and time]**

- Participation is voluntary. Skip any questions you would prefer not to answer. If you do not submit the form, we will use the midpoint for all your answers and assign you to a team. We may have less information to match your preferences.
- Your decision to participate and your answers will have no effect on your grades.
- We record your sign-in email address to identify you. Only the team coordinator will handle your answers. We will not share individual responses with other staff or students.
- We will use responses only for this round of team assignments and delete them on [date].
- You may submit the form as often as you like before the deadline. We will use your last submission.

For help with the form, contact [name and contact details].

#### 1. Motivation

How strongly do you agree with the statement “I’m looking forward to the anatomy lab and want to do my best”? Choose the answer closest to how you feel now.

- 😀 Agree
- 🙂 Somewhat agree
- 😑 Neither agree nor disagree
- 😰 Somewhat disagree
- 😱 Disagree

#### 2. Available time

The scheduled end time is 17:30. Depending on the team and the day, lab work can sometimes continue past 20:00. Considering your commute, work, clubs, and other commitments, how late could you stay?

- 🦉 I can stay past 20:00.
- 🦊 I can stay until about 19:00.
- 🐶 I would like to finish around the scheduled time, by 18:00 at the latest.
- 🐰 I would like to finish a little early, around 16:45.
- 🐔 I would like to finish early, around 16:00.

#### 3. What would it be like to work together in anatomy lab?

For each person on the list, consider **how comfortably and effectively you could learn if you were on the same team**. Your answer may differ from how close you are as friends.

Leave your own row blank. You can also skip people you hardly know or have no preference about. A blank counts as 3 😑 (neutral). As a rough guide, try to limit 1s and 2s combined to about 10–20% of the entire roster at most.

| Classmate | 5 😀 Good | 4 🙂 Fairly good | 3 😑 Neutral | 2 😰 Fairly poor | 1 😱 Poor |
|---|:---:|:---:|:---:|:---:|:---:|
| [ID and name] | ○ | ○ | ○ | ○ | ○ |
| [ID and name] | ○ | ○ | ○ | ○ | ○ |
| [ID and name] | ○ | ○ | ○ | ○ | ○ |

If you cannot see all the choices on your phone, turn it sideways or scroll horizontally.

#### 4. Before you submit

**Please check that you used 5 😀 for “good” and 1 😱 for “poor.”**

- I’ve checked my answers 👍
- I’d like to check again.

To make corrections, use “Back” to return to the roster before submitting.
