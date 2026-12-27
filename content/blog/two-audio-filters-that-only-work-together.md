---
title: "Two audio filters that only worked together"
date: "2026-12-19"
description: "Noise removal made my transcripts much worse. So did volume levelling. With both on, the harm was gone."
tags: ["speech-recognition", "audio", "testing", "engineering"]
---

A quiet recording from a laptop microphone is hard to transcribe. There are two standard filters for it. One removes background noise, and the other raises quiet speech to a normal level.

I tested each one alone. Both made the transcript much worse. If I had stopped there, I would have thrown both away.

## The numbers

I read a text aloud, recorded it, and sent the same recording to a speech service four times. Only the filters changed.

| Filters | Words wrong |
|---|---|
| None | 18.5% |
| Noise removal only | 47.8% |
| Volume levelling only | 35.9% |
| Both | 14.1% |

This was a small test, and you should read it that way. It was one voice, one room, and about 92 scored words, so one word is worth about one point. I compared it with another tool's transcript, not with one checked by a person. The drop from 18.5% to 14.1% is only four words, and I would not call that proven.

The jump to 35.9% and 47.8% is not four words. Each filter alone did real harm. When I repeated the runs, I got the same text.

## Why one filter alone does harm

I can measure what the filters did to the sound. Why the speech service then failed is my best explanation, not something I can see.

Noise removal lowered the background from −54 to −73 decibels. It cleaned the gaps, but the speech was still quiet, and these filters also take away a little of the speech. What was left was quiet and damaged.

Volume levelling raised the loudest speech from −19 to −6 decibels. It can't tell speech from noise, so it raised the noise with it.

With both on, the noise goes first, and then the levelling raises what remains, which is mostly speech.

```mermaid
flowchart TD
  accTitle: What each combination leaves
  raw[Quiet recording] -->|noise removal only| quiet[Clean but very quiet]
  raw -->|levelling only| loud[Loud speech and loud noise]
  raw -->|both| both[Clear speech at a normal level]
  class both accent
```

## The usual advice would have failed me

The usual advice is to change one thing at a time. It is good advice for finding a cause. It is bad advice for finding the best combination, because it assumes that each change helps or hurts by itself.

Here, one at a time gave me two clear answers, and both were wrong for the question I had. With two switches there are only four combinations. I should always run all four.

With ten switches, you can't run everything. Then I would group the settings that work on the same thing. These two both change loudness, so they belong in one test.

## It also depended on the other settings

I ran the same recording through the service's other mode, which takes a whole file and not a live stream. There, the two filters brought the errors from 28.3% down to 10.9%.

Then I tried something with no audio processing at all. I told the service which two languages to expect. The raw recording went from 28.3% to 8.7%. That setting was one line, and it did better than all my filter work.

In the live mode, the same line changed nothing.

So "do these filters help?" has no single answer. They help with this microphone, in this mode, with these settings.

## What I would do first next time

I would write down a small table of combinations before I change any code, and fill in every cell. I would also record more than one voice. Four words is enough to make you curious, but not enough to make you sure.

And I would look for the one-line setting before I process any audio.
