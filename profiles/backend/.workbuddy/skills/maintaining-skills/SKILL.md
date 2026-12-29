---
name: maintaining-skills
description: Create, revise, validate, distribute, or retire reusable agent skills while preserving invocation rules and source provenance.
---

Start from the task users want the skill to handle. Compare the shared source, any profile override, and the effective installation. Preserve published names, default selection, and explicit-only controls unless the request changes them.

Edit canonical content and the references used by its callers. Keep discovery metadata precise, use non-spoiler conditional pointers (state when to load, not how-to summaries beside the link), prune duplicated prose or stale caches by claim category without imposing arbitrary length quotas, and preserve domain constraints, user-file protection and external-action authorization.

Update the affected platform copies and distribution lists directly, following the repository's skills maintenance notes. Skill-local deterministic generation or conversion helpers are allowed when they directly support the skill's work. Do not add installation wrappers, general-purpose test suites, verification plans, approval packages or mandatory review steps. Use existing CLI capabilities only when they actually support the requested operation.

Report actual changes and unresolved limitations. Testing or a separate review is optional unless explicitly part of the user's request.

When changing triggers or behavior, select representative requests, neighboring non-triggers and relevant authorization counterexamples. For actual observations and their limits, read `.agents/skills/yss-write-docs/references/pr-and-retro.md` from the project root. Use existing task records or clearly labeled rehearsals; ordinary copy edits and business tasks do not need an evaluation or report first.

For description language, catalog summaries and invocation boundaries, read the [authoring notes](references/authoring.md). In this template source repository, follow `.template-source/agents/skills-maintenance.md` for projection and source-record maintenance; installed skill use does not require that source-only file.
