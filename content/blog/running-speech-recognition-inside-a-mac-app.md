---
title: "What I learned running speech recognition inside a Mac app"
date: "2026-12-20"
description: "I compared five speech models on one Mac, with English and with mixed Hindi and English. Accuracy was only part of it. Silence, first start, and memory surprised me more."
tags: ["speech-recognition", "local-ai", "electron", "macos"]
---

Open speech models are now good enough to run on a laptop. I wanted to know what it takes to put one inside a desktop app, so I tested five of them on an M4 Pro Mac.

Choosing the model turned out to be the simple part.

## The accuracy depends on your language

I used about 30 minutes of speech. Most of it moved between Hindi and English in the same sentence, and some was English only. I had no perfect transcript, so I compared each model with the text from a cloud service. The numbers below show how much each model differed from that text. Words were matched by sound, because the models don't agree on which script to use. These are not error rates, because the cloud text had mistakes too.

| Model | Mixed Hindi and English | English only |
|---|---|---|
| Qwen3-ASR 1.7B | 31% | 12% |
| Qwen3-ASR 0.6B | 35% | 15% |
| Nemotron 3.5 | 36% | 21% |
| Whisper turbo | 67% | 14% |
| Parakeet v3 | 69% | 14% |

If I had tested only English, I would have said that four of these are about equal. In mixed speech, Whisper lost about a third of the words, and Parakeet does not support Hindi at all.

A public benchmark can't tell you this. Test with the way your users really talk.

## Models write words for silence

I gave the models ten clips with no speech in them: digital silence, noise, hum, and keyboard clicks.

Whisper wrote something for every one, often "Thank you." Qwen wrote nothing when it chose the language itself. When I told it the language, it wrote "I'm sorry." Parakeet and Nemotron wrote nothing.

The fix is a separate, tiny model that only answers "is this speech?". I used Silero, which is about 1 MB. It found no speech in any of the ten clips, and it takes a few milliseconds. Run one before every model.

## Most of the delay is waiting

I expected the model to be the slow part. A short piece of speech took between 0.1 and 0.5 seconds to write. The text still appeared about 1.5 seconds after the person stopped.

The rest was my own code waiting to be sure that the person had finished. These models take a piece of audio and not a stream, so you must decide where to cut.

```mermaid
flowchart TD
  accTitle: From speech to text on the screen
  audio[Audio] --> detect[Is this speech?]
  detect -->|no| ignore[Ignore it]
  detect -->|yes| cut[Wait for a pause, then cut]
  cut -->|short piece| model[Speech model]
  model --> text[Text on the screen]
  class detect,cut accent
```

Two changes to the cutting helped more than a faster model would have.

- **A pause always ends a piece.** With my first rules, a lone "Okay" could wait more than 10 seconds for company.
- **A piece starts just before the first word.** I had been counting the silence before a sentence, which used up the time limit and cut sentences in half.

Together they brought the slowest results down from about 11 seconds to about 2.

## The first start is slow, and it comes back

The first time the engine started, it took 12 to 17 seconds. After that, it took less than a second.

macOS compiles the graphics code for the model once and keeps the result. A new copy of the app can pay that cost again, so expect it after an update. If it happens when the user presses the button, your app looks broken. Start the engine once in the background, after the model is downloaded and after each update.

## Memory tools don't show the model

The usual tool said that one model used 385 MB. The real need was about 1.3 GB.

Model files are mapped from disk and shared with the graphics chip, and the tool does not count that memory as yours. As a rough rule, add the size of the model file to the number you see. Then compare it with an 8 GB Mac that also has a browser and a call open.

## Give it a process of its own

Run the engine in a separate process. I had three reasons.

- **Crashes.** When native code crashes, only that process ends. The app starts a new one and continues.
- **Stopping.** Most of the models ignored a request to cancel. Ending the process always works.
- **Memory.** After I unloaded a model, about 100 MB stayed. It went away only when the process ended.

If one piece of audio crashes the engine twice, skip it. Otherwise the app will repeat the crash forever.

## A packaging problem in Electron

It worked in development and failed in the packaged app. Electron puts your code in one archive file, `app.asar`, and macOS can't load a native library from inside it. The packager had placed a copy outside the archive, but the library's loader still used the path inside.

You need to tell the loader where the real file is. Test the packaged and signed app early, because development will never show you this.

## Before you start

I measured all of this on one fast Mac with 48 GB of memory. I have not measured an older or smaller one, and I would not promise anything about them from these numbers.

If I started again, I would do it in this order: real speech from real users, then silence, then the packaged app, then the choice of model.
