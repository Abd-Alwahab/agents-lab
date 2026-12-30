import { streamText, stepCountIs, type ModelMessage } from "ai";
import readline from "node:readline/promises";
import { model } from "../src/model.js";
import { tools } from "./tools.js";

const SYSTEM = `You answer questions about a code repository.
Rules:
- When the user asks about the code, look at it with your tools first. Never guess.
- Use searchCode first to find the right files, then readFile.
- In every answer, name the file paths you used, like (src/app/page.tsx).
- If you can't find the answer in the repo, say so.`;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const history: ModelMessage[] = [];

console.log('Ask about the code. Type "exit" to quit.\n');

while (true) {
  const question = (await rl.question("You: ")).trim();
  if (!question) continue;
  if (question === "exit") break;

  history.push({ role: "user", content: question }); // 1. add your message

  const result = streamText({
    model,
    system: SYSTEM,
    messages: history, // 2. send the WHOLE history
    tools,
    stopWhen: stepCountIs(10),
    onStepFinish: (step) => {
      for (const call of step.toolCalls) {
        console.log(`\n  -> ${call.toolName}(${JSON.stringify(call.input)})`);
      }
    },
  });

  process.stdout.write("\nAI: ");
  for await (const chunk of result.textStream) process.stdout.write(chunk);
  console.log("\n");

  
  const steps = await result.steps;
const usage = await result.usage;
console.log(`\n[${steps.length} steps, ${usage.totalTokens} tokens]`);

  history.push(...(await result.response).messages); // 3. add the answer + tool calls + tool results
  
}




rl.close();