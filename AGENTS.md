# AGENTS.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

Tradeoff: These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

- State assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them instead of picking silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop, name what's confusing, and ask.

## 2. Simplicity First

Minimum code that solves the problem. Nothing speculative.

- No features beyond what was asked.
- No abstractions for single-use code.
- No flexibility or configurability that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.
- Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

Touch only what you must. Clean up only your own mess.

When editing existing code:

- Don't improve adjacent code, comments, or formatting unless it is required for the task.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it instead of deleting it.

When your changes create orphans:

- Remove imports, variables, and functions that your changes made unused.
- Don't remove pre-existing dead code unless asked.
- Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

Define success criteria. Loop until verified.

Transform tasks into verifiable goals:

- "Add validation" means write tests for invalid inputs, then make them pass.
- "Fix the bug" means reproduce it first, then make the fix pass.
- "Refactor X" means ensure behavior still works before and after.

For multi-step tasks, state a brief plan:

1. Step -> verify: check
2. Step -> verify: check
3. Step -> verify: check

Strong success criteria let you loop independently. Weak criteria require clarification.

## 5. Keep Files Manageable

Prefer small, focused files over one large file that mixes unrelated responsibilities.

This project started as a quick prototype, so some code may be intentionally compact. When adding new functionality or touching a large file, improve the structure in the smallest useful way.

- Split React code by responsibility: components, hooks, constants, socket helpers, and utilities.
- Avoid putting server room logic, UI state, rendering, and protocol details in one file when the feature is expected to grow.
- If a file grows past roughly 200-250 lines, consider extracting a focused module before adding more logic.
- Extract only stable responsibilities. Do not create abstract layers just to reduce line count.
- Prefer names that describe the domain: `HostPanel`, `GuestViewer`, `useRoomSocket`, `roomStore`, `syncAudio`.
- Keep module boundaries boring and obvious so future Codex runs can read less context and spend fewer tokens.
- When refactoring for file size, preserve behavior first, then verify the app still runs.

## 6. Project-Specific Notes

This is a React + Socket.IO screen sharing prototype without a database.

- Room state is stored in server memory unless the user asks for persistence.
- Host authority should be enforced on the server, not only hidden in the UI.
- Guest clients should remain view-only.
- Guest count is currently small; avoid premature scaling work.
- For demos, prioritize clear behavior over production-grade auth, logging, and deployment automation.

