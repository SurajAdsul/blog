---
title: "Using Salesforce MCP Server: Natural Language Interface for Salesforce"
date: '2025-03-04'
description: "Ask an AI assistant about your Salesforce data in plain English. How to set it up in a sandbox, what to type, and why you should limit what it can change."
tags: ['salesforce', 'mcp', 'ai', 'cursor', 'claude']
---

*Rewritten in December 2026. I now recommend the original project over my own copy. The reasons are below.*

"Which open cases are high priority, and who are the contacts?" In Salesforce, that means a report, or a query in SOQL. With an MCP server, you type the question and your AI assistant writes the query.

MCP is a standard way to give an AI assistant tools. The Salesforce server offers tools to search for objects, read their fields, query records, and change data.

```mermaid
flowchart TD
  accTitle: What happens when you ask a question
  you[You ask a question] --> ai[AI assistant]
  ai -->|picks a tool| server[MCP server on your computer]
  server -->|query or change| org[Salesforce sandbox]
  org -->|records| server
  server --> ai
  class server,org accent
```

## Use the original project

The server was created by [tsmztech](https://github.com/tsmztech/mcp-server-salesforce). In March 2025 I published [a copy](https://github.com/surajadsul/mcp-server-salesforce) with a second way to sign in and a guide for Cursor.

I haven't updated my copy since then. The original is still maintained, and it now has better ways to sign in than the one I added.

I also need to correct something. The first version of this post said that my OAuth option was ideal for production. It isn't. It still needs your Salesforce username and password, so it removes very little risk.

## Set it up

You need Node.js 22 or later and a Salesforce **sandbox**. Don't start with your live data.

1. Install the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli).
2. Sign in to your sandbox and give it a short name:

```bash
sf org login web --alias my-sandbox --instance-url https://test.salesforce.com
```

3. Add the server to `.cursor/mcp.json` in your project. Claude Desktop uses the same block in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "salesforce": {
      "command": "npx",
      "args": ["-y", "@tsmztech/mcp-server-salesforce"],
      "env": {
        "SALESFORCE_CONNECTION_TYPE": "Salesforce_CLI",
        "SALESFORCE_TARGET_ORG": "my-sandbox"
      }
    }
  }
}
```

4. Restart the editor, and check that the server is listed as active.

This file has no password in it, because the CLI holds the sign-in. Keep the `SALESFORCE_TARGET_ORG` line. Without it, the server follows the CLI's default org, and that can change without you noticing.

## Start with questions that only read

These are safe, and they teach you what the assistant knows about your org:

- "Find all objects related to customer service."
- "What fields does the Account object have? Which ones are required?"
- "Show high-priority cases from this month with their contacts. Limit it to 20."

Ask it to show the query that it used. Plain English is loose, and SOQL is not. "This month" may mean cases that were created this month, or closed, or changed. The query tells you which one you got.

## Be careful with changes

The server can also create, update and delete records, and it can change objects and fields. The code I published sends a delete to Salesforce as soon as the assistant calls the tool. It doesn't ask "are you sure?".

So the protection has to come from somewhere else:

- **Use a Salesforce user with few permissions.** This is the most important one. If the user can't delete, neither can the assistant. For questions, a read-only user is enough.
- **Keep approval on in your editor.** Read each change before you allow it, and don't turn on automatic approval for this server.
- **Ask for the list first.** "Show me the records you would update" costs one more message.
- **Remember where the data goes.** The records in an answer are sent to the company that runs your AI model. Check that your company allows it for customer data.

## When is it useful?

I would use it to explore an org I don't know, to draft a SOQL query, or to answer a question once.

I wouldn't use it for a report that people rely on. The assistant can write a slightly different query each time. When a question matters every week, take the query it wrote, check it, and save it as a real report.
