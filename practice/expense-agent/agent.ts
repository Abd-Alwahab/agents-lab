import { tool, generateText, stepCountIs, type ModelMessage } from "ai";
import { z } from "zod";
import readline from "node:readline/promises";

import { model } from "../../src/model.js";

type Expense = {
  amount: number;
  category: string;
};

const expenses: Expense[] = [];

const addExpense = tool({
  description: "Take the amount and thw category and add an expense",
  inputSchema: z.object({
    amount: z.number().positive().describe("The expense amount to be added"),
    category: z
      .enum(["food", "transport", "other"])
      .describe("Supported expenses categories"),
  }),
  execute: ({ amount, category }) => {
    if (!amount || !category) return;

    expenses.push({
      amount,
      category,
    });

    return {
      message: "Saved",
    };
  },
});

const getTotal = tool({
  description:
    "Take a category and return the total expenses for a that category",
  inputSchema: z.object({
    category: z
      .enum(["food", "transport", "other"])
      .describe("Supported expenses categories"),
  }),
  execute: ({ category }) => {
    let total = 0;
    expenses.forEach((item) => {
      if (category === item.category) {
        total += item.amount;
      }
    });

    return {
      category,
      total,
    };
  },
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
const history: ModelMessage[] = [];

while (true) {
  const question = (await rl.question("You: ")).trim();
  if (!question) continue;
  if (question === "exit") break;

  history.push({ role: "user", content: question });

  const result = await generateText({
    model,
    messages: history, 
    tools: { addExpense, getTotal },
    stopWhen: stepCountIs(5),
  });

  console.log("AI:", result.text);

  history.push(...result.responseMessages);
}

console.log({ expenses });

rl.close();
