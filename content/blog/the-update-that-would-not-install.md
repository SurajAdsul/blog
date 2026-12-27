---
title: "The update that would not install"
date: "2026-12-22"
description: "My Mac app downloaded its update, restarted, and came back as the old version. The cause was three licence files that nobody would ever open."
tags: ["macos", "electron", "auto-update", "releases"]
---

My Mac app said an update was ready. I clicked **Restart to update**. The app closed, opened again, and said an update was ready.

It was still the old version. Each restart did the same thing.

## Everything looked right

The new version was signed and notarized by Apple. The update feed was correct, and the file on the server matched the one I had built. If I downloaded the app by hand, it installed and ran.

The only thing that failed was the step between "downloaded" and "installed", and the app said nothing about it.

## Find the log

Electron apps on macOS usually update through Squirrel.Mac. A small separate program called ShipIt replaces the app after it quits. Because your app is closed at that moment, its own log has nothing to say.

ShipIt keeps its own log here:

```bash
~/Library/Caches/<your bundle id>.ShipIt/ShipIt_stderr.log
```

The answer was in that file. ShipIt could not remove the quarantine attribute from a file, because the file was read-only.

## Three licence files

macOS marks downloaded files with a quarantine attribute. Before ShipIt installs an update, it removes that mark from every file in the new app. To change a file's attributes, its owner needs permission to write to it.

Three files in my app did not allow that. They were the licence texts of a library I use. The Swift package manager had checked them out as read-only, my build copied them into the app, and the copy kept the permission.

```mermaid
flowchart TD
  accTitle: Why the app returned as the old version
  update[Update downloaded] --> shipit[ShipIt prepares every file]
  shipit -->|file can be changed| install[New version installed]
  shipit -->|file is read-only| fail[Installation stops]
  fail -->|old version opens| again[Update ready, restart]
  again --> shipit
  class fail,again accent
```

ShipIt did the safe thing. It gave up and opened the old version. The old version then found the same update and offered it again.

You can check your own app with one command. It lists each file that its owner can't write to:

```bash
find MyApp.app -type f ! -perm -u+w
```

It should print nothing.

## The fix had two parts

The first part was to make those files writable when the build copies them.

The second part matters more. The build now looks at every file in the finished app and refuses to continue if one is read-only. A new library can bring its own read-only files at any time, and I won't remember this in a year.

The next version installed over the old one by itself.

## Why I had not found it earlier

I had tested the new version by opening it. I had not tested the step from the old version to the new one. The first time that step ran was with a version I had already published.

A broken updater is worse than most bugs, because the updater is also how you send the fix. In this case the fix could still arrive. The version people had was fine, and only the downloaded one was broken, so a corrected download was enough. If the installed version's own updater had been broken, each user would have had to download the app again.

Before your first public release, make two versions. Install the first, let it update itself to the second, and check the version number after the restart. A successful download is not a successful update.
