---
title: "Prompting Techniques that you need to learn before creating the AI agents"
date: "2025-12-27"
description: "Chain of thought, few-shot, tree of thought and ReAct: what each paper measured, what has changed since, and which ones still deserve your time."
tags: ["AI", "engineering", "development", "ai-agents"]
---

*Rewritten in December 2026, with the papers' own numbers in place of made-up examples.*

Most lists of prompting techniques name the same four: chain of thought, few-shot, tree of thought, and ReAct. They come from papers published between 2020 and 2023. The models have changed since then, and so has the advice.

Here is what each one is, what it was shown to do, and what I would do with it now.

## Which one do you need?

```mermaid
flowchart TD
  accTitle: Choosing a technique
  start[What goes wrong?] -->|the format varies| few[Few-shot: show examples]
  start -->|facts are missing| react[ReAct: give it tools]
  start -->|the logic is weak| think[Use a reasoning model]
  think -->|still weak| tree[Compare several attempts]
  class react accent
```

Start from the failure. If you can't name what goes wrong, no technique will help you, because you won't be able to tell if it worked.

## 1. Chain of thought

**The idea.** Ask the model to work through the steps before it answers.

**The evidence.** In [a 2022 paper](https://arxiv.org/abs/2205.11916), adding "Let's think step by step" raised the score on one set of math problems from 17.7% to 78.7%. On a harder set, it went from 10.4% to 40.7%. One sentence did that.

**What has changed.** Reasoning models now do this by themselves. OpenAI's [guide for its reasoning models](https://developers.openai.com/api/docs/guides/reasoning-best-practices) says that asking them to think step by step is unnecessary, and that it can sometimes make the result worse.

**What to do now.** With a reasoning model, leave the sentence out. Describe the goal and the limits, and spend your words on what a good answer looks like. With a small, fast model that doesn't reason, the old trick is still worth a test.

Be careful with one thing. The steps a model writes are not proof of how it reached the answer. Check the answer itself.

## 2. Few-shot

**The idea.** Show the model some examples of the input and the output that you want.

**The evidence.** This is the subject of [the GPT-3 paper](https://arxiv.org/abs/2005.14165) from 2020. It showed that a large model can pick up a task from a few examples, with no further training.

**What to do now.** I would still use it for anything where the shape of the answer matters. Say you sort customer feedback:

```text
Sort the feedback. Answer with one line: category | priority | team

Feedback: I love the new layout.
praise | low | product

Feedback: I tried to pay five times and it failed.
bug | high | payments

Feedback: The app closes when I upload a photo.
```

You could describe that format in a paragraph. Two examples do it better, and they also show what "high" means to you.

Choose examples that are hard to decide. Three easy ones teach the model nothing. Also check that they agree with your written instructions, because the model has to guess when they don't.

If a program reads the answer, use your provider's structured output feature as well. Examples make the right format likely. They don't guarantee it.

## 3. Tree of thought

**The idea.** Let the model try several lines of thought, judge each one, and continue with the best.

**The evidence.** [The 2023 paper](https://arxiv.org/abs/2305.10601) used a number puzzle called Game of 24. GPT-4 with chain of thought solved 4% of the puzzles. With tree of thought, it solved 74%.

**The part that most lists leave out.** The tree was not a sentence in a prompt. It was a program that called the model many times and searched through the results. "Explore several approaches and pick the best" is a reasonable request, but it isn't what the paper measured.

**What to do now.** Use it rarely. It costs many calls, and it only works when something can judge the attempts. Code is a good case: ask for three solutions, run the tests, and keep one that passes. For a question like "how do we reduce churn?", the model is judging its own opinions.

## 4. ReAct

**The idea.** The model thinks, uses a tool, reads the result, and thinks again.

**The evidence.** In [the 2022 paper](https://arxiv.org/abs/2210.03629), this beat systems that were trained for the task on two tests, by 34 and 10 percentage points. It had only one or two examples to learn from.

```mermaid
flowchart TD
  accTitle: The loop inside an agent
  goal[Goal] --> model[Model decides the next step]
  model -->|calls| tool[Tool runs]
  tool -->|result| model
  model -->|finished| answer[Answer]
  class model,tool accent
```

**What has changed.** This is what we now call an agent. You no longer write the loop as a prompt, because the model providers support tool calls directly.

**What to do now.** Put your effort into the tools. Anthropic wrote that, on one of its own coding agents, the team [spent more time on the tools than on the prompt](https://www.anthropic.com/engineering/building-effective-agents). When the model kept making mistakes with relative file paths, they changed the tool to accept only absolute paths, and the mistakes stopped.

That example is worth remembering. They didn't write "please be careful with paths". They made the mistake impossible.

## What I would learn first

If you are about to build your first agent, I would go in this order:

1. **Write down 20 real inputs and the answers you want.** Without them, every change to a prompt is a guess.
2. **Try one plain prompt.** The same Anthropic article recommends the simplest solution that works, and says a single good call is often enough.
3. **Add examples** if the format is wrong.
4. **Add a tool** if facts are missing.
5. **Build the loop last,** when one call can't do the job.

Run your 20 inputs after each step. Keep the change if the results improve, and take it out if they don't.
