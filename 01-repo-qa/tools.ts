import { tool } from "ai";
import { z } from "zod";
import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(process.env.REPO ?? ".");

const IGNORE = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "coverage",
  ".turbo",
  ".env",
]);
const MAX_FILE_CHARS = 20_000; // big files get cut, so they don't flood the model
const MAX_LIST = 300; // max paths returned by listFiles
const MAX_MATCHES = 50; // max matches returned by searchCode

function safePath(p: string): string {
  const full = path.resolve(REPO_ROOT, p); // "src/x.ts" or " ./ ./etc/hosts" > a full path
  if (full !== REPO_ROOT && !full.startsWith(REPO_ROOT + path.sep)) {
    throw new Error(`Path is outside the repo: ${p}`);
  }

  if (path.basename(full).startsWith(".env")) {
    throw new Error(`Reading secret files is not allowed: ${p}`);
  }
  return full;
}

const readFile = tool({
  description: "Read a text file, Return its content",
  inputSchema: z.object({
    path: z.string().describe("The path of the file"),
  }),
  execute: async ({ path }) => {
    const text = await fs.readFile(safePath(path), "utf8");

    const cut = text.length > MAX_FILE_CHARS;

    return {
      path,
      cut,
      text: cut ? text.slice(0, MAX_FILE_CHARS) : text,
    };
  },
});

// Walk a folder and return file paths relative to REPO_ROOT.
async function walk(dir: string, out: string[] = [] , max = MAX_LIST): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (IGNORE.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out , max);
    else out.push(path.relative(REPO_ROOT, full));
    if (out.length >= max) break;
  }
  return out;
}

const listFiles = tool({
  description:
    "List all files in a folder of the repo (recursive). Use '.' for the whole repo.",
  inputSchema: z.object({
    dir: z
      .string()
      .describe("Folder path relative to the repo root, e.g. '.' or 'src'"),
  }),
  execute: async ({ dir }) => {
    const files = await walk(safePath(dir));
    return { count: files.length, files, cut: files.length >= MAX_LIST };
  },
});

export const searchCode = tool({
  description:
    "Search all files for a word or phrase (case-insensitive). Returns matching lines with file and line number. Use this before reading files.",
  inputSchema: z.object({
    query: z
      .string()
      .min(2)
      .describe("Text to look for, e.g. 'useRouter' or 'export default'"),
  }),
  execute: async ({ query }) => {
    const files = await walk(REPO_ROOT, undefined , Infinity );
    const q = query.toLowerCase();
    const matches: { file: string; line: number; text: string }[] = [];
    for (const file of files) {
      let text: string;
      try {
        text = await fs.readFile(safePath(file), "utf8");
      } catch {
        continue; // skip files we can't read
      }
      const lines = text.split("\n");
      lines.forEach((line, i) => {
        if (matches.length < MAX_MATCHES && line.toLowerCase().includes(q)) {
          matches.push({ file, line: i + 1, text: line.trim().slice(0, 200) });
        }
      });
      if (matches.length >= MAX_MATCHES) break;
    }
    return { count: matches.length, matches, cut: matches.length >= MAX_MATCHES };
  },
});

export const tools = { readFile, listFiles, searchCode };
