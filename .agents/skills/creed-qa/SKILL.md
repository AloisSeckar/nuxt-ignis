---
name: creed-qa
description: 'Run only when the user explicitly requests creed-qa. Review project quality and record actionable findings in .creed/BACKLOG.md.'
disable-model-invocation: true
---

<!-- ↓↓↓ agentcreed ↓↓↓ -->

# creed-qa

The goal is to critically look at the user's project and point out security, design, UX and other flaws. Record confirmed problems in `.creed/BACKLOG.md`. Do not fix anything.

These exceptions apply during this skill only:

- Skip the session-start `git status` and `git pull --ff-only` check required by `creed-dev`. Never pull, and never stop because of uncommitted changes.
- Do not stop on a failing test. Treat it as a candidate finding.
- Ask questions only in step 1. List later ones in the report instead of stopping, unless `SECURITY.md` requires confirmation.
- The limit in step 5 overrides the rules to log every noticed item.

## 1. Set the scope

Run `git status`, ignore changes inside `.creed/` and use the first matching row:

| Situation | Scope |
| --- | --- |
| The user named a scope | What the user named |
| There are staged, unstaged or untracked changes | `changes only`: those changes and the code that directly uses them. Report a problem in unchanged code only if the changes cause or expose it. |
| The worktree is clean or Git is not used | The whole project |

Read `ARCHITECTURE.md`, the current backlog and the documentation for the scope. Do not open or diff secret files.

Then ask all blocking questions at once: conflicting requirements and, if the scope includes a visual interface, whether you may start the app. If you get no answer, continue and report the affected parts as not checked.

## 2. Run the existing checks

Run the project's own lint, type check, build and test commands, whichever exist. Read what a command does first. Skip it if it installs tools, contacts live services or changes real data. Note each command and its result.

## 3. Trace the critical flows

List up to 5 flows in scope where a failure would hurt most: lost data, a blocked user or a wrong result. A small change may have only one. Read the code of each flow from input to final result and answer:

1. **What must be true for this to work, and what guarantees it?** Look for assumptions about users, data and dependencies that nothing enforces.
2. **What happens with bad input?** Try missing, empty, malformed and duplicate values, and values just below, at and above each limit.
3. **What happens if it runs twice, at the same time or out of order?** Look for lost updates and duplicated effects.
4. **What happens if it fails halfway?** Check what is already saved, what the user sees and whether a retry is safe. Look for failures reported as success.
5. **What differs in production?** Compare with the documented deployment: several instances, larger data, slow or unavailable services, upgrades from older versions.
6. **Does it fit the project?** Compare it with `ARCHITECTURE.md` and a similar existing feature. Look for the same rule implemented differently elsewhere.
7. **Would a test catch it?** For each problem found above, look for a test that would fail.

## 4. Check the matching modules

Use only the modules that match the scope. Skip the others.

### Visual interface

(applies only if you can run it; otherwise report it as not checked)

- Complete each flow using only the keyboard. Focus must stay visible and in a logical order.
- View loading, empty and error states. Errors must say what to do next and keep the user's input.
- View a narrow screen and 200% zoom. Nothing may be cut off or overlap.
- Check that controls have accessible names and that color is not the only signal.

### CLI

- Compare the help text with the actual options and defaults.
- Run an invalid command. It must return a non-zero exit code and write the error to standard error.
- Check cancellation and use without prompts.

### Library or API

- Run the documented minimal example.
- Look for changes that break existing callers, including changed defaults and errors.
- Check that errors tell the caller what went wrong.

### Stored data

- Check that migrations and imports keep existing data, including when they fail.
- Look for queries inside loops and for lists that grow without a limit.
- Check that deleting a record leaves no broken references.

### Accounts, personal data or external input

- Check that the server verifies permissions for each protected action.
- Check that input is validated where it enters the system.
- Check that logs and error messages contain no secrets or personal data.
- Review code only. Do not attempt attacks or bypasses.

### Documentation

- Compare setup steps, commands, examples and options in scope with the code.

## 5. Record the findings

Reopen every cited line before writing. Drop a candidate if:

- you cannot name a concrete trigger and consequence
- a caller, test or documented decision shows it is handled or intended
- it is a personal preference or only a tool missing on this machine

Log at most 10 new items, most severe first. Fewer or none is a valid result; never add weak items to reach the limit. Count the confirmed findings you left out. Follow the backlog rules in `AGENTS.md`. Merge findings with the same cause. Log problems in agent instructions into `.creed/SUGGESTIONS.md` instead.

```markdown
1. [QA][High][Data integrity] Saving twice creates two orders.
   - Basis: inferred
   - Evidence: `src/orders.ts:42`, `submitOrder`. Two saves before the first completes write the same draft twice.
   - Impact: The user gets a duplicate order.
   - Fix and verify: Make submission idempotent. Submit the same draft twice at once and assert that one order exists.
```

`Basis` is `observed` if you saw the problem when running something, or `inferred` if you concluded it from reading code. A missing test proves a coverage gap, not a bug.

- **Critical** - irreversible data loss, serious privacy impact or widespread failure.
- **High** - a core task fails or gives a wrong result with no reasonable workaround.
- **Medium** - a real problem with limited reach or a practical workaround.
- **Low** - minor friction, or a specific maintenance, test or documentation gap.

## 6. Report

If the scope was `changes only`, start with this notice:

> QA covered only uncommitted changes, not the whole project. For a project-wide review, commit the changes and run `creed-qa` again.

Then give:

1. Added and updated items by file and number, most severe first, and the number of findings left out.
2. A coverage table with one row per check command, flow and matching module: `Area | Files read or commands run | Result`. Use `not checked` with a reason where needed. Never list a file you did not open.
3. Open questions.

<!-- ↑↑↑ agentcreed ↑↑↑ -->
