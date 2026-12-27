---
title: "ChatGPT vs OpenAI API: What’s the Difference?"
date: "2025-11-01"
description: "One is a finished app and the other is a set of parts. What you pay for, what is remembered, which tools you get, and how to choose."
tags: ["AI", "engineering", "development"]
---

*Rewritten in December 2026. The first version said that the API has no built-in tools, which is wrong.*

ChatGPT is an app for people. The OpenAI API is a service for programs. Both use OpenAI's models, but you pay for them separately, and they behave differently.

That causes three common surprises: a ChatGPT plan doesn't pay for your API calls, the API doesn't remember your last message unless you ask it to, and the same question can get a different answer in each.

```mermaid
flowchart TD
  accTitle: Where each one does the work
  you[You] --> chatgpt[ChatGPT]
  chatgpt -->|adds instructions, history and tools| models[OpenAI models]
  users[Your users] --> app[Your app]
  app -->|you add these yourself| api[OpenAI API]
  api --> models
  class app accent
```

## The short version

| | ChatGPT | OpenAI API |
|---|---|---|
| Made for | A person who types | A program that sends requests |
| You pay | A plan, or nothing on the free one | For what you use |
| Remembers the conversation | Yes | Only if you set it up |
| Tools, such as web search | Ready to use | You turn on each one |
| Instructions behind the scenes | Written by OpenAI | Written by you |
| Which model answers | Chosen in the app | Named in your request |

## You pay for them separately

OpenAI's help center says it directly: "ChatGPT and the API platform have separate billing systems." Some plans include promotional credits for the API, but the two bills stay separate.

The API charges for tokens, which are pieces of text. You pay for the text you send and for the text you get back. Some tools have a price of their own as well. In December 2026, web search costs $10 for 1,000 calls, plus the tokens it reads. Check [the price list](https://developers.openai.com/api/docs/pricing) before you plan around any number here.

## The API forgets by default

Each request to the API stands alone. If you send "make it shorter", the model has no idea what "it" is.

You have [three ways](https://developers.openai.com/api/docs/guides/conversation-state) to fix that:

1. Send the earlier messages again with each request.
2. Send the ID of the previous response, and let OpenAI look up the rest.
3. Keep a conversation object on OpenAI's side.

The second one looks free, but it isn't. All the earlier text in the chain is still billed as input each time. A long conversation gets more expensive with every message, whichever way you choose.

## The API has tools too

The API offers [many of them](https://developers.openai.com/api/docs/guides/tools), including web search, file search, code interpreter, image generation, computer use, and connections to MCP servers.

You still have to turn them on. If you ask the API about today's news without web search, you get an answer from the model's training data, and it may be wrong. To analyze a CSV file, you can give the model a code interpreter and let it run Python. You no longer need to write that part.

Your own data is still your job. The API has no access to your database until you write a function that fetches from it.

## Why the answers differ

People often test a prompt in ChatGPT, move it to the API, and get something else. The model may be the same, but the rest of the input is not. ChatGPT adds its own instructions, it may know things about you from earlier chats, and it may search the web.

Test a prompt in the place where it will run. A good result in ChatGPT is a hint, not a test.

## What about your data?

For the API, OpenAI says that your data isn't used to train its models unless you choose to share it. By default, it keeps logs for up to 30 days to look for abuse. [The details are here](https://developers.openai.com/api/docs/guides/your-data).

ChatGPT has its own data settings, and they depend on your plan. Look at them before you paste anything that belongs to a customer.

## Which one should you use?

Use **ChatGPT** when a person is asking and a person will read the answer. That covers writing, learning, and a quick look at a file. Building an app for this is wasted work.

Use the **API** when something else must happen without you: a support tool that answers customers, a job that sorts 5,000 emails, or a feature in your product.

If you aren't sure, do the task by hand in ChatGPT for a week. If you find yourself pasting the same prompt each day, you have found the thing to build.
