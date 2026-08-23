---
name: metai-delivery-ops
description: Operate MetAI delivery work across Claude, Codex, and Gemini sessions with backlog, Git worktrees, Draft PRs, handoffs, checks, and deployment gates.
---

# MetAI Delivery Ops

Use this skill for versioned MetAI deliveries that may continue across Claude, Codex, Gemini/Antigravity, or different accounts. Load and obey `CLAUDE.md`, `CONTRIBUTING.md`, `docs/ai/operating-protocol.md`, and `docs/backlog.md` before editing.

## Fixed Repository Context

- Main branch: `main`; branch new work from updated `origin/main`.
- Backlog/roadmap: `docs/backlog.md`.
- Shared protocol: `docs/ai/operating-protocol.md`.
- Stack/checks: Next.js 15, React 19, TypeScript; `npm test`, `npm run typecheck`, `npm run build`; no lint script currently exists.
- Agent directories: `.codex/`, `.claude/`, `.gemini/`, and `.metai-work/worktrees/` for local worktrees.
- Customer/order material stays in `.metai-work/` and must not be committed.

## Required Flow

1. Identify the delivery ID from the request, Issue, PR, or backlog. If none exists, create a short ID and register it in `docs/backlog.md`.
2. Check branch, status, worktrees, `origin/main`, and related PRs before editing.
3. For a new delivery, fetch remotes and create a branch from updated `origin/main`.
4. For the same delivery, continue the existing branch only if the PR/Issue handoff shows no active writer.
5. Use a dedicated worktree, usually `.metai-work/worktrees/<ID-or-slug>/`.
6. Do not edit `main`, another delivery's worktree, unrelated files, secrets, or customer data.
7. Commit, push, and update the PR or Issue handoff before another agent takes over.
8. Open a Draft PR early once there is a reviewable slice.
9. Run applicable checks and record exact results.

Start the conversation with only:

`Vou trabalhar na entrega <ID>, na branch <branch>, usando uma worktree exclusiva. Próxima ação: <ação>.`

The user does not need to provide a fresh operational template in every session.

## Handoff Contract

Use the Issue or Draft PR as the shared lock and source of truth. Each handoff must state delivery ID, branch, worktree, current writer, next writer, current state, decisions, files changed, commits, push status, checks, risks, pending approvals, and next action. Do not paste raw AI transcripts or hidden reasoning.

## Approval Gates

Ask explicit approval before migrations, RLS, auth, roles, secrets, production config, payments, deletion, destructive Git operations, legacy removal, external publication, deploys, or scientific deliverable sends. These areas are Leo-only unless he explicitly authorizes the work.

## Completion

A delivery is ready only when acceptance criteria are met, checks are recorded, backlog is updated, the PR is reviewable, and the next action is clear. After merge, follow deploy, run smoke tests, check logs/errors, and record production verification.
