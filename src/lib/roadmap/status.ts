export const TECHNICAL_STATUSES = [
  'planned',
  'in_progress',
  'ready_for_review',
  'blocked',
  'completed',
  'reopened',
] as const;

export type TechnicalStatus = (typeof TECHNICAL_STATUSES)[number];
export type RoadmapSyncState = 'synced' | 'stale' | 'offline' | 'conflict';
export type GitHubIssueState = 'open' | 'closed';
export type PullRequestState = 'open' | 'closed';
export type CheckState = 'pending' | 'passed' | 'failed';

export type RoadmapWorkKind = 'technical' | 'non_technical';
export type RoadmapRisk = 'low' | 'medium' | 'high';
export type NonTechnicalStatus = 'planned' | 'in_progress' | 'blocked' | 'completed';

export interface RoadmapItemIdentity {
  stableId: string;
  title: string;
  kind: RoadmapWorkKind;
  sourceSystem: 'github' | 'metai';
  priority: number;
  risk: RoadmapRisk;
  ownerId: string | null;
  dependencyIds: string[];
  acceptanceCriteria: string[];
}

export interface GitHubIssueSnapshot {
  number: number;
  state: GitHubIssueState;
  startedAt: string | null;
  updatedAt: string;
}

export interface PullRequestSnapshot {
  number: number;
  state: PullRequestState;
  mergedAt: string | null;
  requiredChecks: CheckState;
  isRollback: boolean;
  updatedAt: string;
}

export interface TechnicalRoadmapSnapshot {
  issue: GitHubIssueSnapshot;
  pullRequests: PullRequestSnapshot[];
  dependencyBlocked: boolean;
  rollbackDetected: boolean;
  syncState: RoadmapSyncState;
  lastSyncedAt: string | null;
}

export interface NonTechnicalWorkflowSnapshot {
  status: NonTechnicalStatus;
  evidenceCount: number;
  approvalRequired: boolean;
  approvedAt: string | null;
}

export function deriveTechnicalStatus(snapshot: TechnicalRoadmapSnapshot): TechnicalStatus {
  if (snapshot.dependencyBlocked) return 'blocked';
  if (snapshot.rollbackDetected || snapshot.pullRequests.some((pullRequest) => pullRequest.isRollback)) {
    return 'reopened';
  }

  const mergedPullRequests = snapshot.pullRequests.filter((pullRequest) => pullRequest.mergedAt !== null);
  if (mergedPullRequests.length > 0) {
    if (mergedPullRequests.some((pullRequest) => pullRequest.requiredChecks === 'passed')) return 'completed';
    if (mergedPullRequests.some((pullRequest) => pullRequest.requiredChecks === 'failed')) return 'blocked';
    return 'ready_for_review';
  }

  const openPullRequest = snapshot.pullRequests.some((pullRequest) => pullRequest.state === 'open');
  const hasPullRequest = snapshot.pullRequests.length > 0;

  if (snapshot.pullRequests.some((pullRequest) => pullRequest.requiredChecks === 'failed')) return 'blocked';
  if (openPullRequest && snapshot.pullRequests.some((pullRequest) => pullRequest.requiredChecks === 'passed')) {
    return 'ready_for_review';
  }
  if (openPullRequest || hasPullRequest || snapshot.issue.startedAt !== null) return 'in_progress';
  if (snapshot.issue.state === 'closed') return 'reopened';
  return 'planned';
}

export function deriveSyncState(input: {
  now: string;
  lastSyncedAt: string | null;
  unavailable: boolean;
  conflict: boolean;
  staleAfterMs?: number;
}): RoadmapSyncState {
  if (input.conflict) return 'conflict';
  if (input.unavailable) return 'offline';
  if (!input.lastSyncedAt) return 'stale';

  const staleAfterMs = input.staleAfterMs ?? 15 * 60 * 1000;
  const age = Date.parse(input.now) - Date.parse(input.lastSyncedAt);
  return age > staleAfterMs ? 'stale' : 'synced';
}

export function reconcileTechnicalSnapshot(
  previous: TechnicalRoadmapSnapshot | null,
  incoming: TechnicalRoadmapSnapshot,
): TechnicalRoadmapSnapshot {
  if (!previous) return incoming;

  // The incoming normalized snapshot replaces the same source record wholesale.
  // This keeps retries idempotent and prevents stale PR arrays from being merged.
  return {
    ...incoming,
    pullRequests: [...incoming.pullRequests].sort((left, right) => left.number - right.number),
  };
}
