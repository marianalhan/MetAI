export type AccessUiState = 'registration_pending' | 'awaiting_leo' | 'active' | 'revoked';

export interface AccessUiModel {
  displayName: string;
  state: AccessUiState;
  roles: string[];
  canOpenAdmin: boolean;
  nextAction: 'verify_identity' | 'request_leo_grant' | 'open_admin' | 'contact_leo';
}

export function deriveAccessUiModel(input: {
  displayName: string;
  identityVerified: boolean;
  membershipState: 'none' | 'active' | 'revoked';
  roles: string[];
}): AccessUiModel {
  if (!input.identityVerified) return { displayName: input.displayName, state: 'registration_pending', roles: [], canOpenAdmin: false, nextAction: 'verify_identity' };
  if (input.membershipState === 'none') return { displayName: input.displayName, state: 'awaiting_leo', roles: [], canOpenAdmin: false, nextAction: 'request_leo_grant' };
  if (input.membershipState === 'revoked') return { displayName: input.displayName, state: 'revoked', roles: [], canOpenAdmin: false, nextAction: 'contact_leo' };
  return { displayName: input.displayName, state: 'active', roles: [...input.roles].sort(), canOpenAdmin: true, nextAction: 'open_admin' };
}
