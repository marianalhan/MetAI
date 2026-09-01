export const ADMIN_SERVER_SESSION_VERSION = '1.0.0';

export function shouldRefreshAdminSession(enabled: boolean, configured: boolean): boolean {
  return enabled && configured;
}

export function safeAdminNextPath(value: string | null): string {
  if (value === '/admin' || value?.startsWith('/admin/')) return value;
  return '/admin';
}
