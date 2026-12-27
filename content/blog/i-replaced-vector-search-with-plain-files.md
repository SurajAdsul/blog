---
title: "I replaced vector search with plain files"
date: "2026-12-26"
description: "I gave an AI agent a folder of Markdown files and three basic tools, then compared it with my embeddings search. The files held up, with some limits you should know about."
tags: ["ai-agents", "search", "embeddings", "rag"]
---

I had a working vector search. An AI model used it to answer questions about a private collection of my own text. Then I tried something much simpler: put the text in a folder of Markdown files and let an agent search it like a developer searches code.

The simple version did well enough that I deleted the embeddings.

## The two designs

The first design is the common one. You split the text into pieces, turn each piece into a list of numbers called an embedding, and store them. A question becomes an embedding too, and the closest pieces go to the model.

The second design has no index. The agent gets a folder and three tools: read a file, search for text, and find files by name. It decides what to search for, reads what it finds, and searches again when that is not enough.

```mermaid
flowchart TD
  accTitle: Vector search compared with an agent searching files
  question[Question] -->|embed| index[Vector index]
  index -->|closest pieces| once[Model answers once]
  question -->|as written| agent[Agent]
  agent -->|search| files[Markdown files]
  files -->|matching lines| agent
  agent --> answer[Answer with its sources]
  class agent,files accent
```

The difference is the loop. Vector search gets one chance to fetch the right text. An agent can see that a search failed and try another word.

## The test

The collection had 31 long records, about 83,000 words of informal text. Much of it mixes Hindi and English in one sentence, sometimes in two scripts. Ordinary keyword search struggles with that. The full-text tokenizer I had used, SQLite's `unicode61`, even split Hindi words in the wrong places.

I used two sets of questions.

- **40 generated questions.** A stronger model read the collection and wrote questions with expected answers. A separate run graded the results.
- **10 real questions.** I had already asked these in the old system. A judge model saw the old and new answers side by side, without knowing which was which.

## The results

On the generated questions, the agent was right on 33 of 40, partly right on 6, and wrong on 1. It found the right record for 39.

| Type of question | Correct | Partly correct | Wrong |
|---|---|---|---|
| Direct lookup (8) | 7 | 1 | 0 |
| Reworded, sharing no words with the text (8) | 5 | 2 | 1 |
| Mixed Hindi and English (6) | 6 | 0 | 0 |
| Needs several records (6) | 3 | 3 | 0 |
| Relative dates, such as "last week" (6) | 6 | 0 | 0 |
| Decisions and notes (6) | 6 | 0 | 0 |

On my 10 real questions, the judge preferred the file search 7 times and the old search 3 times. For plain correctness they tied: each had 6 right, 2 partly right, and 2 wrong. Both of the new system's wrong answers used records written after the date of the question, which my test allowed by mistake.

So I can't claim that files beat vectors. I can say that on my data, a folder with no index did at least as well as an index I had to build, store, and keep up to date.

## Where files are worse

**Rewording.** If your question shares no word with the text, a text search finds nothing. The agent guesses synonyms, and sometimes it runs out of guesses. That caused the one wrong answer. Embeddings are made for this case. A short summary beside each record helps, because it gives the search more words to match.

**Speed.** The median answer took 9 seconds and the slowest took 31. One lookup in an index is far faster. You need to show progress while the agent works.

**Cost per question.** An answer took about five tool calls and cost about 6 cents at API prices. If you pay for thousands of users, do that calculation first.

**Dates.** One answer ignored the date I had given it and summarized the wrong week. When the period matters, give the agent a list of the files in that period.

## What I got back

I removed the code that split the text, the stored embeddings, the rebuild after each edit, and the API call that made it all work. A record that changes is a file that changes, and the next search sees it.

I can also open the folder and read exactly what the agent reads. When an answer is wrong, I run the same search myself and see why.

## When I would still use vectors

I would choose an index for a large collection, for people who word their questions very differently from the text, or for answers needed in under a second. My test had 1.4 MB of text. I have not tested thousands of records.

If you have a small collection and an agent that can use tools, start with a folder. Write 40 questions with known answers and measure it. You can add an index later if the numbers tell you to.
