---
name: add-prompt
description: Use when adding or changing any text that is sent to the model.
---
1. Put the text in `prompts/<name>.md`, in Hungarian. Never inline it in TypeScript.
2. Load it with `loadPrompt('<name>', variables)`. Every `{{placeholder}}` must be passed in, otherwise it throws.
3. Keep identifiers (tool names, column names, values) exactly as in the code.
4. Guardrails belong in code. A sentence in a prompt is not a protection.
5. Run `pnpm test`.
