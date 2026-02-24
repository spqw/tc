# tc — tinycode

Dead simple file rewriter. Reads a file, sends it + your prompt to any CLI tool, writes the result back.

## Install

```bash
# npm
npm i -g tinycode-cli

# mise
mise use -g npm:tinycode-cli
```

## Usage

```bash
tc <file> <prompt>
```

That's it. It reads the file, pipes it with your prompt to your CLI tool, and overwrites the file with the response.

```bash
tc src/app.ts "add error handling to all fetch calls"
tc index.html "convert to dark mode with tailwind"
tc main.py "add type hints everywhere"
```

## Pick your CLI tool

Set `TC_CMD` to any CLI that reads from stdin and writes to stdout:

```bash
# Default: claude
tc app.ts "refactor to use async/await"

# Use llm (Simon Willison's tool)
TC_CMD="llm" tc app.ts "refactor to use async/await"

# Use aichat
TC_CMD="aichat" tc app.ts "refactor to use async/await"

# Use ollama
TC_CMD="ollama run llama3" tc app.ts "refactor to use async/await"
```

## VS Code integration

Add a keybinding to rewrite the active file:

```json
{
  "key": "ctrl+shift+r",
  "command": "workbench.action.terminal.sendSequence",
  "args": { "text": "tc ${file} \"" }
}
```

Or set `TC_FILE` in your terminal env and just run `tc "your prompt"`.

## Dev

```bash
pnpm install
pnpm tsx src/tc.ts <file> <prompt>   # run directly
pnpm build                           # bundle to dist/
```
