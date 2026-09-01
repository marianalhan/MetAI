'use client';

import type { FormEvent, ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, LoaderCircle, LockKeyhole, LogOut, Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { createAdminBrowserSupabase } from '@/lib/supabase/admin-browser';
import {
  adminAccessMessage,
  parseAdminAccessResponse,
  type AdminBrowserAccessState,
  type AuthorizedAdminBrowserAccess,
} from '@/lib/admin/browser-access';

type LoginMode = 'password' | 'magic_link';

export default function AdminAccessBoundary({
  initialAccess,
  hasServerContent,
  children,
}: {
  initialAccess: AdminBrowserAccessState;
  hasServerContent: boolean;
  children(access: AuthorizedAdminBrowserAccess, signOut: () => Promise<void>): ReactNode;
}) {
  const router = useRouter();
  const clientRef = useRef<SupabaseClient | null>(null);
  const verificationIdRef = useRef(0);
  const [access, setAccess] = useState<AdminBrowserAccessState>(initialAccess);
  const [mode, setMode] = useState<LoginMode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const verifyAccess = useCallback(async (accessToken: string | null) => {
    const verificationId = ++verificationIdRef.current;
    if (!accessToken) {
      setAccess({ state: 'signed_out' });
      return;
    }

    setAccess({ state: 'checking' });
    try {
      const response = await fetch('/api/admin/access', {
        method: 'GET',
        headers: { authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      });
      const payload = await response.json().catch(() => null);
      if (verificationId === verificationIdRef.current) {
        const verifiedAccess = parseAdminAccessResponse(response.status, payload);
        if (verifiedAccess.state === 'authorized' && !hasServerContent) {
          setAccess({ state: 'checking' });
          router.refresh();
        } else {
          setAccess(verifiedAccess);
        }
      }
    } catch {
      if (verificationId === verificationIdRef.current) setAccess({ state: 'unavailable' });
    }
  }, [hasServerContent, router]);

  const retry = useCallback(async () => {
    const { data } = await clientRef.current?.auth.getSession() ?? { data: { session: null } };
    await verifyAccess(data.session?.access_token ?? null);
  }, [verifyAccess]);

  const signOut = useCallback(async () => {
    verificationIdRef.current += 1;
    await clientRef.current?.auth.signOut();
    setAccess({ state: 'signed_out' });
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAccess({ state: 'unavailable' });
      return;
    }

    const client = createAdminBrowserSupabase();
    clientRef.current = client;
    void client.auth.getSession().then(({ data }) => verifyAccess(data.session?.access_token ?? null));
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      void verifyAccess(session?.access_token ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, [verifyAccess]);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = clientRef.current;
    if (!client || submitting) return;

    setSubmitting(true);
    setFormMessage(null);
    if (mode === 'password') {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.session) {
        setFormMessage('Email ou senha inválidos.');
      } else {
        await verifyAccess(data.session.access_token);
      }
    } else {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/confirm?next=/admin`, shouldCreateUser: false },
      });
      setFormMessage(error ? 'Não foi possível enviar o link de acesso.' : 'Link de acesso enviado para seu email.');
    }
    setSubmitting(false);
  }

  if (access.state === 'authorized') return <>{children(access, signOut)}</>;
  if (access.state === 'signed_out') {
    return (
      <AdminAccessScreen icon={<LockKeyhole className="h-5 w-5" aria-hidden="true" />} title="Acesso administrativo">
        <div className="mb-5 grid grid-cols-2 border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Método de acesso">
          <button type="button" onClick={() => setMode('password')} className={modeButton(mode === 'password')}>
            <KeyRound className="h-4 w-4" aria-hidden="true" /> Senha
          </button>
          <button type="button" onClick={() => setMode('magic_link')} className={modeButton(mode === 'magic_link')}>
            <Mail className="h-4 w-4" aria-hidden="true" /> Link por email
          </button>
        </div>
        <form onSubmit={submitLogin} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 h-11 w-full border border-slate-300 bg-white px-3 text-slate-950 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </label>
          {mode === 'password' ? (
            <label className="block text-sm font-medium text-slate-700">
              Senha
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 h-11 w-full border border-slate-300 bg-white px-3 text-slate-950 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </label>
          ) : null}
          {formMessage ? <p className="text-sm text-slate-600" role="status">{formMessage}</p> : null}
          <button type="submit" disabled={submitting} className="inline-flex h-11 w-full items-center justify-center gap-2 bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : mode === 'password' ? <KeyRound className="h-4 w-4" aria-hidden="true" /> : <Mail className="h-4 w-4" aria-hidden="true" />}
            {mode === 'password' ? 'Entrar' : 'Enviar link'}
          </button>
        </form>
      </AdminAccessScreen>
    );
  }

  const message = adminAccessMessage(access);
  return (
    <AdminAccessScreen
      icon={access.state === 'checking'
        ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
        : <ShieldAlert className="h-5 w-5" aria-hidden="true" />}
      title={message.title}
      description={message.description}
    >
      {access.state !== 'checking' ? (
        <div className="flex gap-3">
          <button type="button" onClick={() => void retry()} className="inline-flex h-10 items-center gap-2 border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Tentar novamente
          </button>
          <button type="button" onClick={() => void signOut()} className="inline-flex h-10 items-center gap-2 px-3 text-sm font-medium text-slate-600 hover:text-slate-950">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sair
          </button>
        </div>
      ) : null}
    </AdminAccessScreen>
  );
}

function AdminAccessScreen({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md border border-slate-200 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="admin-access-title">
        <div className="flex h-10 w-10 items-center justify-center bg-sky-50 text-sky-700">{icon}</div>
        <p className="mt-5 text-sm font-semibold text-sky-700">MetAI Administração</p>
        <h1 id="admin-access-title" className="mt-1 text-2xl font-semibold text-slate-950">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p> : null}
        <div className="mt-6">{children}</div>
      </section>
    </main>
  );
}

function modeButton(active: boolean): string {
  return `inline-flex h-9 items-center justify-center gap-2 px-3 text-sm font-medium transition ${
    active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
  }`;
}
