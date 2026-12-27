---
title: "I force-quit my app and the AI kept working"
date: "2026-12-23"
description: "An AI agent running as a child process does not stop when its parent is killed. In my test it made 14 more requests in 14 seconds. A pipe and one line of shell fix it."
tags: ["ai-agents", "processes", "macos", "nodejs"]
---

If your app starts an AI agent as a separate process, try this: give the agent a long task, then force-quit your app. Look at your process list.

Mine was still working.

## Why it matters more for agents

An orphaned process is an old problem, and usually a small one. It wastes some memory until someone notices.

An agent is different because it works in a loop. It asks the model what to do, runs a tool, and asks again. Nobody has to be watching. Each turn uses the customer's plan or their money.

I measured it with a fake model that always asked for one more tool call, so the agent never had a reason to stop. After I killed the app, the agent made 14 more requests in 14 seconds, and it showed no sign of ending.

## The clean-up code never runs

I did have clean-up code. When the app quits, it stops the agent.

A normal quit runs that code. A force quit does not, and neither does a crash. On macOS and Linux, a force quit sends `SIGKILL`, which ends the process at once. No handler runs, including `process.on('exit')` in Node.

I also expected the agent to notice that its input had closed. It didn't. It was in the middle of a turn, and it only reads its input between turns.

```mermaid
flowchart TD
  accTitle: What stops the agent in each kind of quit
  quit[Normal quit] -->|clean-up code runs| stopped[Agent stops]
  kill[Force quit or crash] -->|no code runs| running[Agent keeps going]
  running -->|next request| running
  class kill,running accent
```

So the app can't be responsible for this case, because the app no longer exists. Something else has to notice.

## Let the operating system tell you

When a process ends, the operating system closes everything it had open. This happens for a normal quit, a crash, and `SIGKILL`. That includes pipes.

So I start a tiny shell process beside each agent. It holds one end of a pipe, my app holds the other, and the shell waits. Here is a short version of the idea:

```js
import { spawn } from 'node:child_process';

const script = 'read -r _ || { kill -TERM "$1"; sleep 2; kill -KILL "$1"; }';

export function endWithParent(child) {
  const watcher = spawn('/bin/sh', ['-c', script, 'sh', String(child.pid)], {
    detached: true,
    stdio: ['pipe', 'ignore', 'ignore'],
  });
  watcher.on('error', () => {});
  watcher.stdin.on('error', () => {});
  watcher.unref();
  child.once('exit', () => watcher.stdin.end('done\n'));
}
```

`read` waits for a line. There are two ways it can end.

- **The agent finishes first.** The app writes `done`, `read` succeeds, and the shell exits without stopping anything.
- **The app disappears.** The pipe closes with no line in it, `read` fails, and the shell stops the agent. It asks politely first, and two seconds later it forces the agent to stop.

The `done` line matters. The operating system can reuse a process number, so a watcher that outlived its agent might later stop some other program.

`detached` matters too. Without it, a signal sent to the app's process group would also end the watcher.

I ran the same test again. After the kill, the agent made 0 requests, and no process was left.

## Two more things to check

**Children of the agent.** An agent starts processes of its own, such as a shell command or a test run. If your agent leads its own process group, send the signal to the group and not only to the agent.

**Work that never ends by itself.** A watcher covers an app that has gone. It does nothing for an agent that loops while the app is still open. Give each background run a time limit as well.

## Test it with a real kill

Your tests probably cover a normal quit. Add one that uses `kill -9` on the parent, waits a few seconds, and counts what is still running. It takes a few minutes to write, and it is the only version of the test that would have shown me this.
