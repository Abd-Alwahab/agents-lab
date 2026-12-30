# 01: Repo Q&A agent

Ask questions about a code repository in plain English. The agent searches the code, reads the files it needs, and answers with the file paths it used.

```
You: Which file defines safePath?

AI:
  -> searchCode({"query":"safePath"})
`safePath` is defined in `01-repo-qa/tools.ts` (line 22).

[2 steps, 820 tokens]
```

## Run

Do the [setup](../README.md#setup) first, then run these from the root folder.

Chat, with memory between questions (type `exit` to quit):

```bash
npx tsx 01-repo-qa/chat.ts
```

One question, one answer:

```bash
npx tsx 01-repo-qa/agent.ts "Which file defines safePath?"
```

Both use the current folder by default. To ask about another repo, set `REPO`:

```bash
REPO=/path/to/repo npx tsx 01-repo-qa/chat.ts
```

The files the agent reads are sent to OpenAI, so only use it on code you're allowed to share.

## How it works

1. The model gets your question and a list of tools.
2. It asks for a tool call, the code runs it, and the result goes back to the model.
3. This repeats until the model can answer, up to 5 steps in `agent.ts` and 10 in `chat.ts`.

`chat.ts` also keeps the whole conversation, including tool results, and sends it with every question. That's how it can answer follow-ups.

The model has three tools, all in [tools.ts](tools.ts). Searching and listing skip folders like `node_modules`, `.git` and `dist`.

- **`searchCode`** looks for a word or phrase in every file and returns up to 50 matching lines.
- **`readFile`** reads one file, up to 20,000 characters.
- **`listFiles`** lists the files in a folder, up to 300 paths.

## What I learned

- **Limit what the model sees, not what the code searches.** `searchCode` used to stop after 300 files, so on bigger repos it said existing code wasn't there. Now it checks every file and only limits the matches it returns.
- **Never hide a limit.** Each tool returns `cut: true` when it reaches its limit. Without that, the model treats a partial result as the full one.
- **Guard paths in code, not in the prompt.** `safePath` blocks paths outside the repo and `.env` files, whatever the model asks for.

## Known limits

- `safePath` doesn't check symlinks, so a link inside the repo can point to a file outside it.
- Only `.env` files are treated as secret. Other files with keys or passwords in them can be read.
- Search matches exact text only, so it won't find code by meaning.
