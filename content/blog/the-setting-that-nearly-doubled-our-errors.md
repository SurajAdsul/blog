---
title: "The setting that nearly doubled my transcription errors"
date: "2026-12-18"
description: "I changed how long a speech service waits for a pause, to make the screen look tidier. It lost words instead."
tags: ["speech-recognition", "debugging", "streaming", "engineering"]
---

My live transcript looked messy. The speech service returned many short lines, and one sentence could be split over three of them.

The service had a setting for that. It decides how long a pause must be before a line ends. I raised it to 800 milliseconds, and the lines became longer and tidier.

It also nearly doubled the errors, and I did not notice at first.

## Comparing two setups

Later I compared my settings with a second set that gave better text from the same audio. The two differed in several ways, so I changed one setting at a time until I found the one that mattered.

| Settings | Words wrong |
|---|---|
| Mine | 33.7% |
| Mine, without the 800 ms pause | 18.5% |
| The second set | 18.5% |
| The second set, with the 800 ms pause added | 33.7% |

The last row is the useful one. Taking the setting out fixed my version. Putting it into the other version broke that one in the same way, and the text matched mine word for word. The other differences between the two sets changed nothing or made things a little worse.

It was a small test. I was reading a text aloud, and only about 92 words were scored against another tool's transcript. The exact percentages will not hold for your audio. The cause does not depend on them, because I could see it in the text.

## What went wrong

I was reading aloud, so I rarely stopped for 800 milliseconds. The service waited for a pause that never came.

It can't wait forever. After a few seconds it reaches a limit of its own and ends the line wherever it happens to be. That was often in the middle of a sentence, and the word at that point was lost.

```mermaid
flowchart TD
  accTitle: How a longer pause setting loses words
  speech[Someone speaks without stopping] --> pause[Is there a long enough pause?]
  pause -->|short setting, yes| clean[Line ends between words]
  pause -->|800 ms, no| limit[Service reaches its own limit]
  limit --> cut[Line ends mid-sentence]
  class limit,cut accent
```

The errors were regular. A cut came every four to five seconds, and the word at the cut was missing or wrong.

With the shorter default, the service found a small pause between words, and the cuts fell there.

## I fixed the wrong layer

My problem was how the text looked. I solved it by changing how the speech was recognized.

Short lines are easy to join after they arrive. If the same person said both, put them together on the screen. That is a few lines of display code, and it can't lose a word.

By the time I found this, my display code already joined lines from the same speaker. The setting had no reason to exist any more. I had never gone back to ask.

## What to take from it

**Treat a default as information.** The people who chose it have probably heard more audio than you have. Changing it is fine, but measure the result that matters, not the one you were looking at.

**Write down why you changed a setting.** I had left a comment that explained the 800, and that let me see at once that the reason had gone.

**Confirm a cause in both directions.** Remove the setting from the bad version, and add it to the good one. If both results move, you have found it. If only one moves, keep looking.

I removed the line. The fix was one deletion.
