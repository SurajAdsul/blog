---
title: "macOS can't tell you if someone is muted in a call"
date: "2026-12-21"
description: "The mute button in a call app is private to that app. The way around it is to read the button itself, and the details are where it gets interesting."
tags: ["macos", "accessibility", "swift", "engineering"]
---

You mute yourself in a video call. The other people can't hear you. Does any other app on your Mac know?

No. I looked for a macOS API that answers this, and I did not find one.

## Mute is not a microphone setting

When you press mute in a call app, the microphone usually stays on. The app keeps receiving your voice and stops sending it. That is how some apps can tell you "you are muted" when you start to talk.

So macOS sees a microphone in use, before and after. If a second app is using the microphone, it hears you all the time. The fact that you are muted exists in one place: inside the call app.

## Read the button

It also exists on your screen. The mute button has a label, and macOS has an official way to read labels in other apps. It is the Accessibility API, which screen readers use. The user has to allow it for each app in System Settings.

I didn't invent this. At least one other Mac app does the same, and learning that was my reason to try it.

The label tells you what the button will do, not what is true now. If it says "Unmute", you are muted.

```mermaid
flowchart TD
  accTitle: Reading the mute state from the button
  button[Mute button in the call app] -->|label| read[Read it twice a second]
  read -->|says Unmute| muted[You are muted]
  read -->|says Mute| live[You can be heard]
  read -->|not found| wait[Keep the last answer for a short time]
  wait -->|still not found| live
  class read,wait accent
```

The idea takes a minute to explain. These are the parts that took longer.

## The window is not always the best place

I started with a tool that only read the label and printed it. I left it running in real calls before I built anything on it.

In one call app, the button in the window disappeared from view twice during a call, and I missed one change. The same app also has a mute item in its menu bar, and that one was right for the whole call. The menu became the main source, and the window became the second choice.

I would not have guessed that. A test page I made myself could not have shown it either.

## Some apps have nothing to read until you ask

Apps built with web technology often don't prepare their accessibility information, because it costs memory and time. You ask for it by setting an attribute on the app. Electron apps use `AXManualAccessibility`, and Chromium browsers respond to `AXEnhancedUserInterface`.

You are changing another app's behaviour when you do that. Put it back when you have finished.

## Labels are translated

"Unmute" is only "Unmute" in English. You need the label for each language you support, and the call app can change its wording in any update. When a label is unknown, the honest answer is "I don't know", and you should not guess from it.

## Decide what happens when you don't know

This was the real design question. Buttons move, windows close, and at some point the reading will fail in the middle of a call. Then there are two ways to be wrong.

- You treat someone as muted when they are speaking, and their words are lost.
- You treat someone as live when they are muted, and you use sound they thought was private.

Neither is harmless. I hold the last known answer for ten seconds, and after that I treat the person as live, as if the feature did not exist. I chose that because lost words can't be recovered. The app also shows when it thinks you are muted, so a wrong answer is visible.

Your product may need the opposite choice. Make it on purpose, and write down why.

## What I would keep from this

Build the part that only reads before the part that acts. Mine printed one line for each change, and I compared it with what I had really pressed. It took two real calls to find problems that no amount of reading documentation would have shown.

I have checked this in two call apps in real calls. For the others, I have only the theory, so I don't count them as done.
