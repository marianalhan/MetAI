---
name: metai-delivery-ops
description: Operate MetAI delivery work across Codex, Claude, and Gemini sessions with backlog, Git worktrees, Draft PRs, handoffs, checks, and deployment gates.
---

# MetAI Delivery Ops

Use this skill for any versioned delivery in this repository, especially when work may pass sequentially between Codex, Claude, Gemini/Antigravity, or different accounts. It coordinates the delivery; it does not replace `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `CONTRIBUTING.md`, or `docs/ai/operating-protocol.md`.

## Repository Facts

- Primary branch: `main`.
- Remote source of truth: `origin/main`.
- Backlog/roadmap: `docs/backlog.md` until a canonical roadmap replaces it.
- Shared protocol: `docs/ai/operating-protocol.md`.
- Agent instructions: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.codex/agents/*.toml`, this skill, `.claude/skills/metai-delivery-ops/SKILL.md`, and `.gemini/commands/metai-delivery-ops.toml`.
- Stack: Next.js 15, React 19, TypeScript, Supabase, MCP tools, Node test runner.
- Checks: `npm test`, `npm run typecheck`, `npm run build`; there is no package script for lint at the time this skill was created.
- Local work and customer order material belong in `.metai-work/`, which is gitignored. Do not commit customer data, secrets, uploaded documents, extraction drafts, or scientific artifacts.
- Existing long-lived agent worktrees live under `.metai-work/worktrees/`.

## Start Every Delivery

Before editing, read the current repository instructions and delivery state:

1. Read `AGENTS.md` or the tool-specific equivalent, then `CONTRIBUTING.md`, `docs/ai/operating-protocol.md`, and `docs/backlog.md`.
2. Identify the delivery ID. If the request has no ID, create a short stable ID, add it to `docs/backlog.md`, and use it consistently in branch, PR, commits, and handoff.
3. Inspect Git state before editing:
   - current branch: `git branch --show-current`;
   - local changes: `git status --short --branch`;
   - worktrees: `git worktree list`;
   - remote baseline: `git fetch origin` then compare against `origin/main`;
   - related PRs or issues, preferably with GitHub CLI when available.
4. Preserve unrelated local changes and untracked files. Never reset, rebase destructively, clean, or delete material without explicit authorization.

Report only this short start message to the user:

`Vou trabalhar na entrega <ID>, na branch <branch>, usando uma worktree exclusiva. Próxima ação: <ação>.`

The user does not need to paste an operational template in each conversation; the agent must infer and maintain this state from the repository, GitHub, and the handoff.

## Branches and Worktrees

- New delivery: update remotes and create a branch from current `origin/main`.
- Existing delivery: continue the existing branch only after confirming no other writer is active.
- Branch names use one of:
  - `feat/<ID>-slug`
  - `fix/<ID>-slug`
  - `docs/<ID>-slug`
  - `chore/<ID>-slug`
  - `refactor/<ID>-slug`
- Use one exclusive worktree per delivery, normally `.metai-work/worktrees/<ID-or-slug>/`.
- Do not edit from `main`, another active delivery's worktree, or a shared worktree.
- Sequential collaboration is allowed: Codex, Claude, and Gemini may work on the same delivery, but only one writer at a time.
- Before handing off to another agent, commit, push, update the PR or issue handoff, and clearly name the next writer and next action.

## Writer Lock

Use the PR or issue handoff as the visible lock. At the start, confirm the last handoff says the previous writer is done, blocked, or explicitly transferring. If it does not, stop and ask the user to confirm whether to take over.

While working, do not claim a lock by editing a committed file just for coordination. For local notes, use `.metai-work/`, but remember it is not shared through Git. The shared lock and handoff must be in GitHub Issue or PR text.

## Implementation Rules

- Keep each branch scoped to one delivery.
- Do not alter product code for documentation-only operational work.
- Make small commits tied to the delivery.
- Use intermediate commits and safe pushes for long tasks.
- Open a Draft PR as soon as there is a reviewable slice.
- Fill the PR with summary, issue/criteria, verification, evidence, risks, and handoff.
- Do not publish raw AI transcripts, hidden reasoning, prompts with customer data, or duplicate documentation dumps.

Ask for explicit approval before applying or publishing changes involving:

- migrations, RLS, retention, deletion, or database writes;
- authentication, roles, permissions, OAuth, or MCP auth;
- secrets, environment variables, production configuration, or third-party credentials;
- payments, financial webhooks, refunds, or billing;
- material deletion, destructive Git operations, or legacy removal;
- external publication, production deploys, scientific deliverables, or customer-facing sends.

These high-risk areas are Leo-only per `CONTRIBUTING.md` unless he explicitly directs otherwise.

## Verification

Run checks proportional to the change and record exact results in the PR handoff.

- Default code checks: `npm test`, `npm run typecheck`, `npm run build`.
- Documentation/instruction-only changes: validate relevant formats plus `git diff --check`; run broader checks when the changed docs affect operational contracts or when requested.
- If a check cannot run, record the reason and residual risk.
- Before changing `.codex/config.toml`, run `npm test`; a contract protects local MCP availability.

## Handoff

Every pause, agent switch, or completion must update the Issue or Draft PR with:

- delivery ID, branch, worktree path, current writer, next writer;
- current state and objective;
- decisions and assumptions;
- files changed and behavior affected;
- commits and push status;
- checks run and results;
- risks, blockers, pending approvals, and next action.

Do not mark the delivery ready until acceptance criteria are met, the backlog is updated, and the PR is reviewable.

## Merge and Production

Before merge, confirm restricted diff, green CI, required review, no accidental scratch files, and rollback plan. Never push directly to `main`.

After merge, follow the deployment in the hosting provider, run a smoke test, check logs/errors, and update the backlog or PR with production verification. If production publication is high risk, get Leo's explicit approval before the action.
