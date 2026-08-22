export const SUPABASE_AUTH_CONFIG_VERSION = '1.0.0';

export type AdminLoginMethod = 'magic_link' | 'password';

export interface SupabaseAdminAuthConfig {
  provider: 'supabase';
  version: typeof SUPABASE_AUTH_CONFIG_VERSION;
  loginMethods: AdminLoginMethod[];
  callbackUrls: string[];
  productionUrl: string | null;
  failClosed: true;
}

export function validateSupabaseAdminAuthConfig(config: SupabaseAdminAuthConfig): string[] {
  const errors: string[] = [];
  if (config.provider !== 'supabase') errors.push('supabase_provider_required');
  if (config.version !== SUPABASE_AUTH_CONFIG_VERSION) errors.push('config_version_unsupported');
  if (config.loginMethods.length === 0) errors.push('login_method_required');
  if (config.callbackUrls.length === 0) errors.push('callback_url_required');
  if (config.callbackUrls.some((url) => !isSafeCallbackUrl(url))) errors.push('unsafe_callback_url');
  if (config.productionUrl !== null && !isSafeCallbackUrl(config.productionUrl)) errors.push('unsafe_production_url');
  if (config.failClosed !== true) errors.push('fail_closed_required');
  return errors;
}

function isSafeCallbackUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function createDefaultSupabaseAdminAuthConfig(input: {
  loginMethods: AdminLoginMethod[];
  callbackUrls: string[];
  productionUrl: string | null;
}): SupabaseAdminAuthConfig {
  return {
    provider: 'supabase',
    version: SUPABASE_AUTH_CONFIG_VERSION,
    loginMethods: [...new Set(input.loginMethods)],
    callbackUrls: [...new Set(input.callbackUrls)],
    productionUrl: input.productionUrl,
    failClosed: true,
  };
}
