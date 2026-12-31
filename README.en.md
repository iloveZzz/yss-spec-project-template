# YSS Skills and Project Templates

A collection of skills and reference assets for requirements, product design, Java backend and Vue frontend development. Start with AGENTS.md and select the skills relevant to the task.

Unless otherwise stated, original content in this repository is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). Section 2 excludes Anthropic and the other parties defined there from the license grant. Third-party materials and separately licensed components such as [yss-design-ui](.agents/skills/yss-design-ui/LICENSE) retain their own licenses.

The Chinese [user manual](.template-spec/user-guide/用户手册.md), [training materials](.template-spec/user-guide/培训材料.md) and [guide index](.template-spec/user-guide/用户手册索引.md) cover the full team workflow. Command examples use CLI 3.8.0 with its embedded Template 5.8.0. Current main additions are identified in the relevant sections.

Skill directories may include deterministic tools directly supporting generation or conversion. This repository does not add installation wrapper scripts, general-purpose test suites or automatic hooks. GitLab CI builds the Rust CLI on Linux with the current template and checks project installation, synchronization and scaffold generation; it does not package or publish Linux releases. Runners tagged `yss-linux` must use the same architecture to share the built executable. Agents create projects, synchronize skill copies, prepare exports and handle authorized releases directly. Existing CLIs may be used for capabilities they actually support. Builds, tests and reviews are task-specific choices, not universal prerequisites.

Node.js 26.15.0 is recommended for local development; select each project's toolchain according to its `engines.node` and `packageManager`. The template GitLab CI builds the pinned CLI UI source with Node.js 24.14.1 and pnpm 10.15.0; each product's build configuration determines its bundled Node.js runtime.

Shared content lives in .agents/skills. Backend-specific content lives in profiles/backend. Frontend selects shared skills through an explicit allowlist. Both Frontend installation modes include guidance for loading transitions, official shadcn-vue and FormKit skills, and VueUse function references. Claude uses linked shared skills and WorkBuddy uses ordinary file copies. Keep affected copies and distribution lists aligned when changing canonical content. See .template-source/agents/skills-maintenance.md.

Preserve business validation, security, error handling and user files. Commits, pushes, deployments and releases require authorization for those actions. Report observed results and unperformed work honestly.

Installed yss CLI binaries are separate products. Check compatibility against the installed version and its embedded template.

Template 5.35.0 pairs with [CLI 4.8.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.8.0). The specification templates cover shared acceptance criteria and changes to requirement links. Workbench guidance covers targeted checks, retries, hands-on reviews, and recording observations. The integration tool validates deployment snapshots, instances, routes, and timestamps before assembling evidence. Preview project changes and review assistant skill bindings when upgrading.

[CLI 4.7.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.7.0) bundles Template 5.34.0. Integration testing guidance now covers prior results, failures and changed dependencies. An optional tool indexes build inputs and runtime evidence. Specifications can map old acceptance IDs to split criteria while keeping each decision with its original version.

[CLI 4.6.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.6.0) bundles Template 5.33.1. This update distinguishes independently testable criteria from multiple observations of one outcome. Specifications can record the verification scope and environment when needed and retain existing identifiers.

Template 5.33.0 updates project instructions and skills. All seven profiles now explain how to select skills, scope changes and verify results in AGENTS.md. Skills use shorter descriptions and load installation, help and frontend references on demand. This release fixes optional dependencies and preserves default selections, available skills and invocation settings.

Template 5.32.0 pairs with [CLI 4.5.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.5.0). Each requirement now lists its acceptance criteria. Shared scenarios can refer to several requirements and distinguish test results from feedback by designated reviewers. The release also updates guidance for business analysis, handoff, prototype review, code review and testing.

Template 5.31.0 pairs with CLI 4.4.0. Frontend and test projects now include prototype review by default. Test projects also include bug diagnosis. This release updates guidance on specification approvals, press feedback and scaffolding into empty directories.

Template 5.30.0 pairs with CLI 4.3.0. This release adds the OpenUI prototyping skill, examples of declarative field revisions and shared guidance for desktop and mobile overlays.

Template 5.29.0 pairs with CLI 4.2.0. Desktop packaging guidance now covers local builds, verification of the latest stable CLI and integration checks.

Template 5.28.0 pairs with CLI 4.1.0. Skill guidance improves specification maintenance within the confirmed scope, reuse of existing decisions and receipts, and development follow-up based on change impact.

Template 5.27.0 pairs with CLI 4.0.0. Skill guidance covers the independent CLI, desktop workbench, and DSH plugin, and supports reusing existing specification decisions and continuing development based on change impact.

Template 5.26.2 pairs with CLI 3.26.2. It adds pragmatic frontend DDD architecture guidance and a zero-dependency boundary ESLint gate for the Frontend starter, with synchronized frontend skills and entry docs.

Template 5.26.1 pairs with CLI 3.26.1. It upgrades the Java scaffold Maven Wrapper to 3.3.4 (`only-script`) pinned to Maven 3.9.16, and adds the Backend `mvnd` skill with synchronized profile manifests and docs.

Template 5.26.0 pairs with CLI 3.26.0. It adds Test, Deploy, and Maintain project profiles for business acceptance, deployment and rollback, and service operations. It also updates guidance for Specs, prototypes, code review, and diagnosis.

Template 5.25.3 pairs with CLI 3.25.3. It adds the default `yss-spec-progress` skill and non-blocking three-point Spec hooks for Claude Code, Codex, Antigravity, and Pi, integrating with live workbench instance discovery and `--source` path-based addressing.

Template 5.25.2 pairs with CLI 3.25.2 and carries forward the template and skill contents from 5.25.1.

Template 5.25.1 pairs with CLI 3.25.1. It updates the setup-yss-harness installation and upgrade guidance with Node.js workbench data adoption, Java scaffold defaults, and the DDD client module.

Template 5.25.0 pairs with CLI 3.25.0. It adds skills for building DSH desktop and plugins, packaging YSS Workbench, and advancing Spec tasks. Backend guidance now covers OpenAPI snapshots, composite keys, configuration revalidation, and Excel import and export.

Template 5.24.0 pairs with CLI 3.24.0. It adds guidance on combining Spec skills and updates per-item acceptance, review reporting, local follow-up, and delivery. On-demand skills now ship the relevant workbench guidance.

Template 5.23.2 pairs with CLI 3.23.2. The workbench guidance explains how to report stage progress directly and when to include verification inputs, versions, and evidence.

Template 5.23.0 pairs with CLI 3.23.0. The expanded team user guide walks through product Home setup, specifications, prototypes, implementation, verification, and delivery. Updated workbench guidance covers resuming from a linked GitHub or GitLab issue, checking inputs, and reporting evidence.

Template 5.22.0 pairs with CLI 3.22.0. The Spec, Backend, and Frontend profiles include `yss-home-repo` by default for setting up, navigating, and auditing product Home repositories and linked projects. `setup-yss-harness` now covers repository and issue tracker setup. This release also updates requirements clarification, specifications, engineering handoff, and frontend skill distribution.

Template 5.21.4 pairs with CLI 3.21.4 for project initialization, skill installation, and scaffold generation.

Template 5.21.3 pairs with CLI 3.21.3 for project initialization, skill installation, and scaffold generation.

Template 5.21.2 pairs with CLI 3.21.2 and adds guidance for checking related Specs after shared inputs change.

Template 5.21.1 pairs with CLI 3.21.1 and improves installation, synchronization and project onboarding guidance.

Template 5.21.0 pairs with CLI 3.21.0. Spec installs the A2UI prototype skill by default, while backend skills update DDD contract and wire protocol guidance.

Template 5.20.2 pairs with CLI 3.20.2. The A2UI prototype skill adds a shadcn-vue component catalog, preview and on-demand assembly.

Template 5.20.1 pairs with CLI 3.20.1. Spec and Frontend projects can optionally install the A2UI interactive prototype skill.

Template 5.20.0 pairs with CLI 3.20.0. It updates the Spec lifecycle guide and standardizes how engineering acceptance results are recorded and handed off.

Template 5.19.2 pairs with CLI 3.19.2. This release updates the paired version information.

Template 5.19.1 pairs with CLI 3.19.1. This release updates the paired version information.

Template 5.19.0 pairs with CLI 3.19.0. This is a coordinated release: the CLI adds a Tauri desktop app with macOS ARM64 and Windows x64 installers, and the browser workbench remains available through the CLI.

Template 5.18.4 pairs with CLI 3.18.4. The CLI workbench updates the sidebar navigation and the project and Spec entry points, and adds Spec progress verification and read status.

Template 5.18.3 pairs with CLI 3.18.3. The CLI workbench has a compact light frosted-glass layout, Spec lifecycle status and stage confirmation, per-project permissions for Pi runs, and evidence from linked GitLab CI jobs.

Template 5.18.2 pairs with CLI 3.18.2. The frontend implementation skill can update affected pages from an approved prototype revision or compare the running frontend with the prototype in a read-only review. Approved changes in the running frontend can be reflected in the prototype and interaction notes. The handoff records the versions used, observed differences and evidence for repeating acceptance checks.

Template 5.18.1 pairs with CLI 3.18.1. Projects own their issue tracker configuration, and synchronization preserves existing settings. The workbench guide shows where to read the registered goal digest for progress reporting and how to record reviews of linked materials.

Template 5.18.0 pairs with CLI 3.18.0. All three profiles include `pr` by default, and Spec also includes `retro`. Spec continuations check prototype and interaction-note versions, identify affected acceptance criteria, and carry forward applicable decisions. Review findings with material acceptance impact can include steps to reproduce the issue.

Template 5.17.1 updates the documented pairing with CLI 3.17.1. The CLI workbench provides Pi model search and selection for individual runs.

Template 5.17.0 adds a review of the requirements and acceptance criteria before a complete Spec is submitted for confirmation or handed off. The review checks the adopted sources, combinations of business rules and observable outcomes. Both Frontend installation modes include the FormKit skill, a schema guide and a standalone JSON example, along with offline VueUse function references. Spec projects can add the FormKit skill on demand.

Template 5.16.1 aligns text input and select focus with a single border in high-fidelity prototypes and the design preview, while preserving error and high-contrast cues. The Query and Detail example adds a long-list and editing scenario for short viewports, same-query refresh, draft recovery, and focus restoration.

Template 5.16.0 adds the loading and transition skill to the Frontend defaults and includes pinned official shadcn-vue references. Frontend implementation can use high-fidelity prototype review findings while following the target project’s components, theme and request handling. Workbench guidance covers material review, scoped evidence and previously accepted delivery goals.

Template 5.15.0 adds `shadcn-vue` and `vueuse-functions` to the Frontend defaults and aligns the Vue scaffold theme with its component library. Skill descriptions state when to use each skill and what it delivers. Skills authored in English keep their English primary descriptions. `yss-help` recommends skills available in the target project and host. Spec handoffs record the scope of each batch, the decisions it affects, and the implementation plan.

Template 5.14.0 asks teams to record the confirmed scope, material versions and user responses for both business requirements and acceptance criteria, and for prototypes and interaction notes. Implementation based on a Spec checks those confirmations and open questions in scope. Before the first or a delegated implementation change, agents check the target Git repository, branch and relevant local changes. Both Frontend installation scopes include the shared repository guide.

Template 5.13.0 adds Chinese skill guidance through `yss-help` and renames seven entry points for business analysis, product specifications, UI design, logic experiments, document writing, decision mapping and PR/MR delivery. The [skill migration map](.template-spec/agents/profile-skills.md#技能改名) lists the old and new names. Specification, interaction and prototype work identifies the owning Spec before writing. A request limited to a selected prototype keeps writes within that prototype. Backend `yss-repository` adds a standard-library Python tool that generates PO/Mapper files from reviewed models and explicit project configuration while protecting existing files with different contents.

The current source replaces the former progress skill and question tracking with read-only Spec, requirements and acceptance, and Playbook views. Discuss decisions in the original conversation. With permission, migrate optional save hooks through [setup-yss-harness](.agents/skills/setup-yss-harness/references/spec-hooks.md).

The candidate Bundle provides 24 default skills out of 80 available for Spec, 47 out of 65 for Backend, and 25 out of 37 for Frontend. Test installs five default skills, Deploy and Maintain three each, and Review eight. Frontend reviews, checks and verification require `modern-web-guidance` for the changes under review. Workbench provides Test and Deploy assistant roles that use the same methods from allowed sources. Both installation modes in the original three profiles include `yss-home-repo` (multi-repo Home bootstrap, Workbench-aligned `REPOSITORIES.md`, local bindings, and drift audits) and `pr` for drafting or revising PR/MR descriptions; the legacy `setup-matt-pocock-skills` compatibility skill is retired into `setup-yss-harness`. Use `retro` for explicitly requested Agent session retrospectives. Spec includes it by default, and Backend and Frontend users can install it on demand. Use `yss-deliver-pr-mr` to deliver selected materials through a PR or MR. Spec users can add `formkit` and `modern-web-guidance` on demand. Both Frontend modes require `modern-web-guidance`. To [complete initialization](.template-spec/user-guide/cli/tutorial-frontend.md#初始化-modern-web-guidance), search for a guide and retrieve its contents in the target project. Frontend also includes `codebase-design` for module interface depth and seam design. Use `yss-openui-prototype` to compose reusable components into standalone OpenUI prototypes (included in Spec, optional in Frontend). Spec includes `yss-a2ui-prototype` by default, and Frontend users can add it on demand to design interactive A2UI 1.0 prototypes. Install the CLI with the new embedded template, then synchronize the relevant project scope.

GitLab CI retains the compatible CLI 3.7.0 build source `f2e0a952123fbd9f12d3703b8df2b03d02b670cb`. The final CLI release records its own source and template commits. CLI 3.3.0 adds `scaffold frontend`. The Frontend Profile remains available from CLI 3.2.0, while 3.1.4 and earlier do not support it. Check the actual CLI help and embedded Bundle. Publishing the template does not update installed CLIs or projects. See the [Home validation report](.template-source/design/2026-11-15-spec-home-repo-validation.md) for the observed scope and limits.
