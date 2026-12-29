---
name: writing-for-agents
description: Write or restructure AGENTS.md, CLAUDE.md, SKILL.md, and linked instructions so agents can find the right rules for a task.
---

# Writing for Agents

Use project instructions for durable boundaries and ambiguous choices, a skill for a task, and a linked resource for detail needed only on one branch. Keep a single source for rules shared by several hosts. Preserve the host repository's authority, user authorization and existing conventions.

- Put the distinguishing trigger first. Separate source facts, mandatory boundaries and optional methods.
- Keep necessary inputs, branch choices, fragile invariants, stopping conditions and completion evidence visible.
- Link conditional detail at its decision point. State **when** to load it (including negative non-trigger bounds) and cut how-to summaries beside the link so the Agent actually opens the referenced file instead of improvising from a one-line spoiler.
- Prefer outcomes and criteria for flexible work. Use exact steps for genuinely fragile operations, not arbitrary counts or a desired writing length.
- Classify claims before pruning (restated code/`--help` cache, mechanically enforceable check, or irreducible judgment call). Remove duplicated generic advice and stale caches only when the remaining instruction preserves every fragile invariant, security rule, and authorization boundary.
- Verify changed triggers and behavior with representative requests, neighboring non-triggers and applicable authorization counterexamples; structural checks do not prove Agent behavior.

When recording actual use after a behavior change, a user-requested check or an observed misfire, read `.agents/skills/yss-write-docs/references/pr-and-retro.md` from the project root. Reuse the current task's evidence; ordinary prose edits do not require an evaluation, report or new tracking artifact.

When editing skill metadata or invocation policy, read [skill mechanics](SKILL-MECHANICS.md). When deciding which facts belong in agent documentation, splitting a long document or repairing an unreliable context pointer, read [writing principles and examples](references/writing-principles.md). These references do not impose a uniform writing length or override project governance.
