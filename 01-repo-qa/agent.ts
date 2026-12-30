import {  generateText, stepCountIs } from "ai";

import { model } from "../src/model.js";
import { tools } from "./tools.js"

const question =
  process.argv.slice(2).join(" ") || "Which tools does the repo Q&A agent have, and what does each one do?";


 
const SYSTEM = `You answer questions about a code repository.
Rules:
- Always look at the code with your tools before you answer. Never guess.
- Use searchCode first to find the right files, then readFile.
- In every answer, name the file paths you used, like (src/app/page.tsx).
- If you can't find the answer in the repo, say so.`;


const result = await generateText({
  model,
  prompt: question,
  system: SYSTEM,
  tools,
  stopWhen: stepCountIs(5),
  
});

console.log(result.totalUsage.totalTokens);
console.log(result.text);
