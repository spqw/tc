import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";

const HELP = `
tc — dead simple file rewriter

Usage:
  tc <file> <prompt>        Rewrite <file> based on <prompt>
  tc <prompt>               Rewrite the file in $TC_FILE (set by VS Code task/keybinding)
  tc --help                 Show this help

Environment:
  TC_CMD    CLI tool to call (default: "claude")
            Examples: claude, llm, aichat, sgpt, ollama run llama3
  TC_FILE   Default file path (useful for VS Code integration)

The prompt sent to your CLI tool is:
  "Given this file <name>, rewrite it entirely. <your prompt>.
   Output ONLY the new file contents, no explanation."

Examples:
  tc src/app.ts "add error handling to all fetch calls"
  tc index.html "convert to dark mode with tailwind"
  TC_CMD="llm" tc main.py "add type hints everywhere"
`.trim();

function die(msg: string): never {
  console.error(`tc: ${msg}`);
  process.exit(1);
}

function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    console.log(HELP);
    process.exit(0);
  }

  let filePath: string;
  let prompt: string;

  if (args.length === 1) {
    // tc <prompt> — use TC_FILE env
    const envFile = process.env.TC_FILE;
    if (!envFile) die("one argument given but TC_FILE is not set. Usage: tc <file> <prompt>");
    filePath = resolve(envFile);
    prompt = args[0];
  } else {
    // tc <file> <prompt...>
    filePath = resolve(args[0]);
    prompt = args.slice(1).join(" ");
  }

  // Read the file
  let content: string;
  try {
    content = readFileSync(filePath, "utf-8");
  } catch {
    die(`cannot read file: ${filePath}`);
  }

  const name = basename(filePath);
  const cmd = process.env.TC_CMD || "claude";

  const systemPrompt = [
    `Given this file "${name}", rewrite it entirely.`,
    prompt,
    `Output ONLY the complete new file contents. No explanations, no markdown fences, no comments about changes.`,
  ].join("\n");

  const fullPrompt = `${systemPrompt}\n\n---\n\n${content}`;

  console.log(`tc: rewriting ${name} using "${cmd}"...`);

  // Call the CLI tool via stdin
  let result: string;
  try {
    result = execSync(`${cmd}`, {
      input: fullPrompt,
      encoding: "utf-8",
      maxBuffer: 50 * 1024 * 1024,
      stdio: ["pipe", "pipe", "inherit"],
    });
  } catch {
    die(`command failed: ${cmd}`);
  }

  // Strip markdown fences if the LLM wrapped them anyway
  result = stripFences(result);

  // Write back
  writeFileSync(filePath, result, "utf-8");
  console.log(`tc: wrote ${result.length} chars to ${filePath}`);
}

function stripFences(s: string): string {
  const lines = s.split("\n");
  // Remove leading ```lang and trailing ```
  if (lines.length >= 2 && /^```/.test(lines[0]) && /^```\s*$/.test(lines[lines.length - 1])) {
    return lines.slice(1, -1).join("\n");
  }
  return s;
}

main();
