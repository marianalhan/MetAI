export type AdminPasswordAuthMode = 'sign_in' | 'sign_up';

export interface AdminPasswordSignupInput {
  email: string;
  password: string;
  passwordConfirmation: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAdminAuthEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateAdminPasswordSignup(input: AdminPasswordSignupInput): string | null {
  const email = normalizeAdminAuthEmail(input.email);
  if (!EMAIL_PATTERN.test(email)) return 'Informe um email válido.';
  if (input.password.length < 12) return 'A senha deve ter pelo menos 12 caracteres.';
  if (!/[a-z]/.test(input.password) || !/[A-Z]/.test(input.password) || !/\d/.test(input.password) || !/[^A-Za-z0-9]/.test(input.password)) {
    return 'Use letras maiúsculas e minúsculas, número e símbolo na senha.';
  }
  if (input.password !== input.passwordConfirmation) return 'As senhas não coincidem.';
  return null;
}
