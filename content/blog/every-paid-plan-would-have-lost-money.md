---
title: "Every paid plan would have lost money"
date: "2026-12-25"
description: "I worked out what my app cost to run before I set its prices. Every plan I had in mind lost money, even for people who used half of it."
tags: ["indie-development", "pricing", "saas", "engineering"]
---

My app worked. The next job was the pricing page, so I looked at what similar products charge and wrote down a few plans.

Before publishing them, I calculated what one hour of use cost me. Every paid plan lost money, even for a customer who used only half of it.

I am keeping my real numbers private. The numbers in the examples below are made up, but the mistakes are mine.

## One line was almost the whole bill

I listed every paid service the app called and measured each one. One usage-based service was about 99% of the cost.

It was not the language model. Each AI call cost less than a cent. If I had started by optimizing prompts, I would have saved almost nothing.

Measure before you guess. Make one real request of each kind, read what it cost, and multiply by what a normal customer does in a month.

## The price page was not my price

The service's headline price looked fine. My cost was several times higher, for reasons that were all in my own design.

- The same data went through the paid service more than once.
- The way I sent it was billed as two units, not one.
- I had turned on options that moved me to a higher rate.

Each choice had a good technical reason. Nobody had multiplied them together.

```mermaid
flowchart TD
  accTitle: How small choices multiplied the cost
  price[Price on the page] -->|billed as two units| units[Twice the price]
  units -->|sent more than once| passes[Four times the price]
  passes -->|extra options| real[What I paid]
  class real accent
```

Check the billing unit first. "Per minute" or "per request" can hide a second number, such as channels, retries, or a minimum charge.

## Test the plan at half use and at full use

Here is the calculation with made-up numbers. A plan costs $20 a month and includes 40 hours.

| | Cost per hour | At half use (20 hours) | At full use (40 hours) |
|---|---|---|---|
| First design | $1.20 | $24 cost, **$4 loss** | $48 cost, **$28 loss** |
| After the redesign | $0.25 | $5 cost, **$15 left** | $10 cost, **$10 left** |

Payment fees and tax come out of what is left.

It is common to count on light users to pay for heavy users. That fails when a customer at half use already costs more than they pay. With the first design, more customers would have meant a bigger loss.

## Fix the design before the price

I could have doubled the price or halved the allowance. Both would have made the plan worse than the competition. So I went back to the design and asked which work the customer would miss.

I had been paying for a second pass over the same data to get a slightly better result. I removed it. I compared providers on my own data, not on their published benchmarks, and switched. I stopped sending things in the form that was billed twice.

The cost per hour fell by more than 80%. The plans now worked, with no change to the prices I wanted to charge.

```mermaid
flowchart TD
  accTitle: The order in which to set a price
  measure[Measure one hour of real use] --> plan[Test the plan at half and full use]
  plan -->|makes money| publish[Publish the price]
  plan -->|loses money| design[Remove or replace paid work]
  design -->|measure again| measure
  class measure,design accent
```

## A limit is only useful if you multiply it

I also had daily limits to stop abuse, and they looked careful. Then I multiplied one by 30. A single account could stay inside the daily limit all month and cost more than its plan earned.

I replaced the daily counts with a monthly budget measured in money. A count treats a tiny request and a huge one as equal. Your bill does not.

## One-time prices need one-time costs

Later I changed the model again. A single payment can't cover a cost that arrives every month for years. So the one-time price covers the parts that cost me nothing after the sale, and anything that costs me money each month is sold by use.

It is an easy test to apply. For each feature, ask what it costs you in month 24 from a customer who paid once in month 1.

## Do this before your pricing page

1. List every paid service your product calls.
2. Run one real hour of use, and read the cost from the provider's bill.
3. Multiply it by half of each plan's allowance, then by all of it.
4. Multiply every limit by a month.
5. If a plan loses money, change the design first and the price second.

I did this before I charged anyone. Fixing the design then meant changing code. Later, it would have meant changing a price that customers had already agreed to.
