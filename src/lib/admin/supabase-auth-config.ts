export const SUPABASE_AUTH_CONFIG_VERSION = '1.1.0';

export type AdminLoginMethod = 'password';

export interface SupabaseAdminAuthConfig {
  provider: 'supabase';
  version: typeof SUPABASE_AUTH_CONFIG_VERSION;
  loginMethods: [AdminLoginMethod];
  productionUrl: string | null;
  failClosed: true;
}

export function validateSupabaseAdminAuthConfig(config: SupabaseAdminAuthConfig): string[] {
  const errors: string[] = [];
  if (config.provider !== 'supabase') errors.push('supabase_provider_required');
  if (config.version !== SUPABASE_AUTH_CONFIG_VERSION) errors.push('config_version_unsupported');
  if (config.loginMethods.length !== 1 || config.loginMethods[0] !== 'password') errors.push('password_login_required');
  if (config.productionUrl !== null && !isSafeOriginUrl(config.productionUrl)) errors.push('unsafe_production_url');
  if (config.failClosed !== true) errors.push('fail_closed_required');
  return errors;
}

function isSafeOriginUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function createDefaultSupabaseAdminAuthConfig(input: {
  productionUrl: string | null;
}): SupabaseAdminAuthConfig {
  return {
    provider: 'supabase',
    version: SUPABASE_AUTH_CONFIG_VERSION,
    loginMethods: ['password'],
    productionUrl: input.productionUrl,
    failClosed: true,
  };
}
