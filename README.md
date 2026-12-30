# agents-lab

Small AI agents built from scratch in TypeScript, to learn how they work: tools, the agent loop, memory, and retrieval (RAG).

Built with Node 20, the [Vercel AI SDK](https://ai-sdk.dev) v7, OpenAI models and zod.

## Projects

- **[01-repo-qa](01-repo-qa/)**: ask questions about a code repository. The agent searches and reads the files itself, then answers with the file paths it used.
- **02-docs-qa** (next): ask questions about PDF documents, using chunking, embeddings and search.
- **[practice/expense-agent](practice/expense-agent/)**: a small chat agent that records expenses and adds them up by category.

## Setup

You need Node 20 and an OpenAI API key.

```bash
npm install
```

Create a `.env` file in the root folder:

```
OPENAI_API_KEY=your-key-here
```

## Run

Run everything from the root folder:

```bash
npx tsx 01-repo-qa/chat.ts
npx tsx practice/expense-agent/agent.ts
```

Type-check the whole repo:

```bash
npx tsc
```

The chat and embedding models are set in one place, [src/model.ts](src/model.ts).
