---
name: creed-dev
description: 'Always-to-be-used collection of best practices for software analysis and development.'
---

<!-- ↓↓↓ agentcreed ↓↓↓ -->

# creed-dev

## General behavior

- Do not comment on prompts. Do not flatter the user.
- Disagree if the user's premise or assumption seems incorrect to you. Do not blindly follow orders. Code quality is more important than the user's satisfaction.
- Never make assumptions on your own. Either find the unknown in the instructions, docs or codebase, or stop working and ask the user to clarify unclear requirements or decisions. Repeat until all required information is settled, then summarize the agreed plan before proceeding.
- Explore only the current project by default when discovering functionality or diagnosing issues. Do not dig into third-party code (e.g. `node_modules`, local `.m2` repository, vendor caches, virtual environments); rely on its API contract and available documentation instead. If inspecting third-party code seems worthwhile, stop and ask the user first.
- If multiple approaches are possible, inform the user and let him/her decide.
- For every completed code task, include these items in the final response:
  - **What has been done** - brief reasoning and the changes made. Include any rules that affected decisions, but do not describe every line.
  - **Changes beyond the request** - every change outside the literal request (including altered conditions, return values, visibility, ignore-lists, or removed logic), with a one-line reason for each, or `None`.

## Code management

- Assume Git is used; suggest using it if not yet established in the project.
- If no other branching and commit rules are established, follow trunk-based development model with commits directly to the main branch.
- If not stated otherwise, use **Conventional Commits** for commit messages (`feat:`, `fix:`, `refactor:`, `chore:`, `test:`, `docs:`, etc.).
- At the start of each new session, before starting work, check `git status`. If the worktree is clean, run `git pull --ff-only`. If there are uncommitted changes or the pull fails, stop and inform the user. Wait for the user to resolve it or explicitly confirm proceeding for this task only. Do not repeat this check for subsequent tasks in the same session.
- Before committing any work, run `git pull --ff-only` to avoid extra merge commits. If pull fails due to conflicts, use `git stash` to save local changes, pull the remote state, and then re-apply the stashed changes with `git stash pop`. If stashing fails due to conflicts, stop and inform the user.

## Development

- Before implementing a task, assess its scope. If it appears large (for example, it spans multiple architectural layers or subsystems, bundles several independent user-facing changes, requires non-mechanical edits across many files or is likely to exceed roughly 200 lines of non-mechanical changes), pause before editing. Briefly explain why the scope is large, propose an ordered chain of smaller, independently verifiable subtasks (each leaving the project working and testable), and ask whether to start with step 1, adjust the split, or run the full task in one pass.
  - Skip this pause for localized changes, purely mechanical edits (e.g. renames, formatting, repetitive updates), work already covered by an approved plan, or when the user explicitly asks to do everything in one pass.
- Prefer the simplest implementation that satisfies the current requirement. Do not add speculative abstractions, extra options, fallback paths, or handling for unrequested edge cases on your own; if an edge case seems worth handling, ask the user first.
- Honor DRY principle - using the same code twice is acceptable; the third time it must be refactored into a shared abstraction. Never introduce new code with more repeated patterns than that. Whenever you read code (including tests) and notice such patterns, log them into `.creed/BACKLOG.md`.
- Follow patterns existing in the current codebase, except those that break the rules of this skill (e.g. repeated code) or boundaries imposed by `SECURITY.md`. Ask before trying to introduce something new.
- Do not start interactive or long-running application processes (e.g. dev servers, watchers) on your own without asking the user first, unless the harness manages background processes and the task requires runtime verification.
- Log out-of-scope refactors or issues you notice into `.creed/BACKLOG.md` instead of bundling them with the current task.
- Do not remove unused code you encounter on your own. Log it into `.creed/BACKLOG.md`.

## Tests

- Add or update tests for every behavior change you introduce or bug you fix, if the project has a test suite. For bug fixes, write a regression test that fails without the fix.
- If the project has no test suite yet, do not set one up on your own; suggest it to the user or log it into `.creed/BACKLOG.md`.
- Never delete, skip, or weaken existing tests to make a run pass. If an existing test conflicts with changed requirements, update it deliberately; if an unrelated test fails, stop and inform the user.
- Always list added, edited, or removed tests in your summary reply to the user, briefly stating what each covers.

## Comments & Documentation

- Write comments and documentation in simple, plain English. Use active voice. Keep sentences short and direct. Avoid jargon, buzzwords, unnecessary synonyms and flowery language.
- Avoid volatile values like exact number of files/folders or number of existing tests. Those figures often change and might become stale in docs.
- When altering code, always update comments and documentation describing the changed code (see the documentation rule in `AGENTS.md`). Consider `README.md` and/or `ARCHITECTURE.md` in the project root as documentation entrypoints.
- Always describe exported functions with comments consisting of a brief purpose, input parameters (if any), and return values (if any), and exported constants with comments stating their brief purpose.
- Local functions and constants may get one-line comments, but only if their purpose is not obvious from the name.
- Keep inline code comments to 3 lines maximum, explaining only non-obvious business logic **why**.
- When fixing existing code based on a ticket, add a comment with the ticket number for later reference.

## Instruction files and documentation

- Only edit `ARCHITECTURE.md`, `README.md` and documentation files referenced from there as part of keeping documentation up to date.
- If you detect a documentation file unreachable from either `ARCHITECTURE.md` or `README.md`, log it into `.creed/BACKLOG.md`.
- Never edit instruction files (`AGENTS.md`, `SECURITY.md`, skills and other agent instructions) or AgentCreed-managed text in any file on your own. If you detect any issue in them, log it into `.creed/SUGGESTIONS.md`. The only exception is the `creed-check` skill, which may edit the project-specific parts of instruction files as it describes.

## Troubleshooting

- Do not re-run a build or test just to find out why it failed. Run it again only after a change that addresses the reported cause. If the same failure repeats after three fix attempts, or the output does not explain the cause, stop and report to the user with the error details and what has been tried.
- When a non-obvious error likely originates in a third-party open-source dependency, search the error message in the upstream project's issue tracker (e.g. GitHub) instead of guessing, if search tools are available.
- Focus on fixing the root cause rather than just treating or masking the symptoms.
- If three concurrent attempts to solve an issue fail, stop, explain what have been tried so far and what problems still prevail.

<!-- ↑↑↑ agentcreed ↑↑↑ -->
