---
title: "Building AI Harvest Timesheet: My Journey with Cursor IDE"
date: '2025-02-28'
description: "I built an app that turns Git commits into timesheet entries. The code came quickly. Deciding how many hours a commit is worth was the real problem, and I got part of it wrong."
tags: ['cursor', 'ai', 'harvest', 'timesheet', 'git', 'development']
---

*Rewritten in December 2026, after I read the code again and ran it.*

In February 2025 I built [AI Harvest Timesheet](https://github.com/Tech9Apps/ai-harvest-timesheet), a Mac app that reads your Git commits and creates time entries in Harvest. I used Cursor for the work. The first commit was on 9 February, and version 2.0.2 was out on 20 February.

The first version of this post praised the tools. This one is about the problem.

## A commit doesn't know how long it took

Git records when you committed and what changed. It does not record when you started. One line can take a day to find, and 500 lines can come from a code generator.

So the app can't measure hours. It can only divide them. You say that the day had 8 hours, and it shares them between your commits.

```mermaid
flowchart TD
  accTitle: How the app divides a day
  commits[Commits of the day] --> weight[Give each commit a weight]
  day[8 hours] --> share[Share the hours by weight]
  weight --> share
  share --> limits[Apply the smallest and largest hours]
  limits --> round[Round, and keep the total at 8]
  round --> edit[You correct it]
  class weight,limits accent
```

## How it weighs a commit

The default method adds points for three things: how many files changed, how many lines changed, and what kind of files they were. Source code counts for more than tests, and tests count for more than configuration.

The points for size have a limit. Without one, a commit that updates a lock file would take the whole day.

The app contains a small worked example. I ran it again for this post:

| Commit | Size | Hours |
|---|---|---|
| Major feature | 3 files, 200 lines | 5.08 |
| Update tests | 2 files, 40 lines | 2.40 |
| Small config change | 1 file, 7 lines | 0.52 |

That looks believable, and it adds up to exactly 8.

## The limit that didn't hold

Look at the first row again. The settings for that example say that one commit can have at most 4 hours. It got 5.08.

The app does apply the limit. Then it notices that the total is no longer 8, and it multiplies everything to get back to 8. That second step pushes the large commit over the limit again.

It is clearer with one commit in the day:

| Commits | Largest allowed | What the app gives |
|---|---|---|
| One commit | 4 hours | 8 hours |
| One of 200 lines, one of 3 lines | 4 hours | 5.39 and 2.61 hours |

The second row has another problem. A change of 3 lines gets more than two and a half hours.

Two rules disagree here: "never more than 4 hours" and "always exactly 8 in total". With one commit, you can't keep both. The code quietly chose the total. A better app would keep the limit, show that 4 hours are not explained, and ask you about them.

The example has been in the code since 2025, in the same file as the limit that it breaks.

## Days are harder than they look

In April I came back to fix how the app picks the commits for a day. The first version sent Git a date as text, such as `2025-02-10 00:00:00`. The fix sends an exact moment in time, and then checks each commit against the range a second time.

The app also reads only the branch that is open. If you worked on two branches in one day, you see half of your work.

## What the AI was good at

Cursor was useful for the parts that many people have written before: the Electron setup, the Material UI screens, and the calls to the Harvest API.

The conflict between the two rules still went into the release. The code ran, the total was right, and the table looked good.

About a fifth of the 99 commits are about builds, packaging and the release pipeline. Three in a row are called "AI fix".

## What I would do differently

1. **Write the rules down before the code.** "At most 4 hours" and "exactly 8 in total" on one page would have shown the conflict.
2. **Test the promise and not the example.** One test that says "no commit is ever above the limit" fails at once.
3. **Show uncertainty.** The numbers are a guess, and "5.08" does not look like one. "About 5" would be more honest.
4. **Ask the person.** You know which commit was hard. A quick correction from you is worth more than a better formula.

The app is still useful as a first draft of a timesheet. Treat it as that, and change the numbers before you send them.
