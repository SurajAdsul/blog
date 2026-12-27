---
title: "Creating Worklogs Using Cursor AI Editor"
date: '2025-03-02'
description: "Let Git supply the facts and let the AI write the sentences. A small script, one project rule, and a worklog you can check in a minute."
tags: ['cursor-ai', 'worklog', 'productivity', 'git']
---

*Rewritten in December 2026. The first version was only a template.*

If you ask an AI to write your worklog, it will write one. It will sound right. It may also include work you never did, because the model doesn't know what you did today.

Git knows most of it. So split the job in two: a script collects the facts, and the AI turns them into readable sentences.

```mermaid
flowchart TD
  accTitle: How the worklog is made
  git[Your commits today] --> script[Script prints the facts]
  script --> agent[AI writes the draft]
  you[What Git cannot see] -->|you type it| agent
  agent --> check[You check it against the facts]
  check --> file[Saved in docs/worklogs]
  class script,check accent
```

## Step 1: collect the facts

Save this script as `scripts/worklog-facts.sh`:

```sh
#!/bin/sh
# Prints one day's commits by you, from every branch of this repository.
# Usage: worklog-facts.sh [YYYY-MM-DD]
set -eu
day="${1:-$(date +%F)}"
me="$(git config user.email)"

echo "Repository: $(basename "$(git rev-parse --show-toplevel)")"
echo "Date: $day"
git log --all --no-merges --reverse --author="$me" \
  --since="$day 00:00:00" --until="$day 23:59:59" \
  --date=format:%H:%M --format='%n%ad %h %s%n%b' --stat
echo "Not committed yet:"
git status --short
```

Run it with `sh scripts/worklog-facts.sh`. Add a date to see an earlier day.

Three details matter:

- `--all` reads every branch. Without it, you lose the work you did before you switched branches.
- `--stat` lists the files in each commit, so the AI has something to go on when a commit message only says "fix".
- The last line shows work that you have not committed. For an earlier day, ignore that part, because it always describes the present.

## Step 2: write the rule once

Cursor reads project rules from `.cursor/rules`. Each rule is an `.mdc` file with a short header. Create `.cursor/rules/worklog.mdc`:

```markdown
---
description: Write my daily worklog from Git facts
alwaysApply: false
---

When I ask for a worklog:

1. Run `sh scripts/worklog-facts.sh` with the date I give, or with no date for today.
2. Use only that output and what I tell you in the chat.
3. Group commits that belong to the same task. Give the commit hash for each one.
4. If a commit message is unclear, read the diff before you describe it.
5. Never write hours, meetings or blockers unless I gave them to you. Ask instead.
6. Save the file as `docs/worklogs/YYYY-MM/YYYY-MM-DD.md`.

Use these headings: Done, In progress, Blocked, Next.
Leave out a heading that has nothing under it.
```

Because `alwaysApply` is off, the agent reads the description and uses the rule when you ask for a worklog. It does not load it into every other chat.

The same text works in an `AGENTS.md` file if you use a different agent. Nothing here depends on Cursor.

## Step 3: ask, then add what Git can't see

At the end of the day, type something like this:

> Write today's worklog. I also reviewed the billing pull request, and I'm blocked on access to the staging database.

Git has no record of a code review, a call, or an hour lost to a problem that you did not solve. Those are often what your team most needs to read, so say them yourself.

## Check it before you share it

Read the draft beside the script's output. I would look for three things:

- **A task with no commit hash.** Either you told the AI about it, or it was invented.
- **A claim that is too strong.** "Fixed the login bug" and "added a check to the login form" are different statements.
- **Hours.** Git shows when you committed, not how long you worked. Don't let the AI turn one into the other.

I have written about that last point separately, because I once [built an app that did it](/blog/my_journey_with_cursor_ide).

## Is it worth it?

It helps if you commit in small steps and write honest messages. If your whole day is one commit called "changes", the script has nothing to say, and the AI will fill the gap.

In that case, fix the commits first. The worklog comes almost free after that.
