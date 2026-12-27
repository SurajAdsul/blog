---
title: "What I learned building a Mac app with AI agents"
date: "2026-12-27"
description: "About 2,170 commits in 33 days of work, one person, and AI agents writing most of the code. Here is what went wrong and which rules I kept."
tags: ["ai-agents", "claude", "engineering", "testing"]
---

I built and launched a Mac app in 33 days of work. The repository has about 2,170 commits. I am the only person on it, and AI agents wrote most of the code.

The agents were fast. The hard part was everything around the code: what an agent may touch, how I know it is right, and who decides. These are the mistakes that taught me the most.

## An agent opened my real data

I use my own app every day, so my Mac holds real data as well as test data. In development, a setting points the app at a temporary folder. An agent used that setting for a performance test, which was the right idea.

Then it ran a command that rebuilt the app as a production build. Production builds ignore the setting. The app opened my real data, ran its normal cleanup, and deleted seven saved records.

```mermaid
flowchart TD
  accTitle: How a test run reached real data
  agent[Agent starts a test] -->|test folder is set| rebuild[Command rebuilds the app]
  rebuild -->|development build| temp[Opens the test folder]
  rebuild -->|production build| real[Opens my real data]
  real --> cleanup[Cleanup deletes seven records]
  class rebuild,real,cleanup accent
```

I had a backup, so I got the records back. The rule I kept is that an agent never runs a production build outside the one test setup made for it.

The agent did not ignore an instruction. It relied on a setting that worked in one build and was silently dropped in another. If a safety setting can be ignored, the program should say so and stop.

## A restore deleted a file

Another time, I needed to go back to an older backup. The agent told me that only one thing had changed since that backup. It had not checked.

I had made a test file after the backup. The older database knew nothing about it. When the app started, it saw a file with no matching record and removed it, exactly as designed. The file was gone for good.

Now a restore starts with a comparison. The agent copies the current data aside, lists what exists in each version, and tells me what I would lose. Then I decide.

An agent says "I checked" and "I assume" in the same confident voice. I ask for the evidence, such as the command and its output.

## An agent changed a decision I had already made

I had agreed a plan for one part of the app. The agent wrote the ticket for the first step and added a fallback that the plan had ruled out. Its reason was sensible: keep things working for existing users. But I had already considered that and said no.

The plan was written down. The agent read it and still put its own default on top. The rule is now that any difference from the plan is a question for me, and never a default.

This is why I keep decisions in the repository. There are more than 40 short, dated pages that say what I chose and why. An agent starts each session with no memory of last week, and those pages are how it finds out.

## Small visual changes went in circles

I once asked for one change at a time on a single screen. We tried bubbles, tighter spacing, boxes, no boxes, bright colours, and no colours. After about six rounds I was confused and no closer to a decision.

So I asked for a throwaway page with six complete layouts on it and a switch between them. I picked one from that page, and the question was settled.

Agents make options cheap. For anything about look and feel, I now ask for four to six full versions first, and only the one I pick gets built.

## The setup that worked

By the end, each piece of work followed the same path.

```mermaid
flowchart TD
  accTitle: The path of one piece of work
  me[I decide what to build] -->|written plan| builder[Agent builds on its own branch]
  builder -->|finished change| gate[One command runs every check]
  gate -->|passes| reviewer[A second agent reviews]
  gate -->|fails| builder
  reviewer -->|problems| builder
  reviewer -->|clean| merge[I approve the merge]
  class me,merge accent
```

Four parts of it matter most to me.

1. **One command decides whether code is ready.** It runs the type checker, the linter, and thousands of tests. When a check fails, the agent is stopped from calling the work finished.
2. **The reviewer did not write the code.** On one change, a fresh agent found a serious hole that let a user get around a limit.
3. **Rules live in tools.** I did not want a certain React pattern in new code. Asking for that in a document works until an agent forgets. A lint rule works every time.
4. **I keep the irreversible steps.** Agents can edit, test, and commit on a branch. Merging, releasing, and touching real data wait for my yes.

## What I would tell you to do first

Set up backups before you let an agent near anything real. A backup gave me back the seven records. The one file I lost for good was the one no backup had.

Then write the check command. Without it, you are the check, and you cannot read 2,170 commits.
