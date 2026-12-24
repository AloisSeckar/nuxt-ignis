# AgentCreed Journal

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file is an open journal for recording decisions made during conversations and lessons learned from troubles encountered during development and debugging. Use it as a reference to explain historical reasons and to avoid repeating the same mistakes. Journal entries are permanent and should not be deleted.

Group entries under `## YYYY-MM-DD` headings with the newest day at the top (immediately after this managed block). List items as unordered, unstructured bullet points (`- ...`). Keep each entry descriptive and short, not long prose.

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## 2026-12-24

- Environment booleans must be presence-aware: exact `true`/`false` values should override config, while missing values preserve existing or default values.
