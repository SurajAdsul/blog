---
title: "My app was deleting 18% of what people said"
date: "2026-12-24"
description: "Words appeared on screen, then vanished when the line became final. I blamed the speech service. The bug was one reasonable line of my own code."
tags: ["debugging", "streaming", "speech-recognition", "testing"]
---

I was watching a live transcript on my screen when I saw a word disappear. It had been there a moment earlier. The line became final, and the word was gone.

It happened again a few lines later.

## The obvious suspect

A streaming speech service sends two kinds of text. An interim result is a guess that keeps changing while you speak. A final result is the text the service will not change again.

Services do revise their guesses, so a vanished word can be normal. That made the speech service the obvious suspect, and it was a convenient one because it wasn't my code.

## Save the messages, then replay them

I needed to know who dropped the words. I streamed one 11-minute recording to the service and saved every message it sent back. Then I ran those saved messages through my own code, as many times as I liked, with no more calls to the service.

That gave me two numbers to compare: the words the service sent as final, and the words my app kept.

| | Words |
|---|---|
| Sent as final by the service | 1,235 |
| Kept by my app | 1,015 |
| Lost in my app | 220 (17.8%) |

The service had changed its mind about only 22 words. My app had thrown away 220.

## The line that did it

My code had to avoid saving the same words twice. After a reconnect, for example, a service can send text for audio it has already covered. So I kept a marker for each speaker channel that said "everything up to this time is final". When a new final arrived, I dropped each word that was timed before the marker.

That rule assumes that a word in a new final is always timed after the last final. This service breaks that assumption. It ends one final in the middle of a sentence and carries the last few words into the next one. Those words keep their original times, up to about 1.5 seconds before the marker.

```mermaid
flowchart TD
  accTitle: How carried words were dropped
  first[First final ends at 10.0 s] -->|sets the marker| marker[Everything before 10.0 s is done]
  second[Next final arrives] -->|carries a word from 9.2 s| check[Is the word after the marker?]
  marker --> check
  check -->|yes| keep[Saved]
  check -->|no| drop[Deleted]
  class check,drop accent
```

The words were new. My code treated them as old because of the time printed on them.

## The fix

Each final also says which stretch of audio it covers. The next final starts where the last one ended, even when some of its words are timed earlier.

So I changed the question. If a final's stretch starts at or after the marker, it is new, and I keep every word in it. I only compare word by word when the stretch itself reaches back over audio that is already done.

On the same saved messages, the app now keeps 1,235 of 1,235.

## Why no test caught it

I had tests for this code, and they passed. They used made-up messages, and in those messages every word came after the marker. The tests held the same wrong assumption as the code.

The bug arrived on the day I changed to a new speech service. The old rule was correct for the old service. I tested that the new one connected and returned text, and the text looked fine. A transcript that is missing every sixth word still reads like a transcript.

It ran for six days before I noticed. I could fix the code, but not the transcripts from those days.

## What I do now

I save real messages from any service that streams data to me, and I use them as test input. When I change a provider, I count what came in and what I stored. The two numbers should match, or I should be able to explain the difference.

I also changed the order of my suspects. Before I blame a service, I count what it sent me.
