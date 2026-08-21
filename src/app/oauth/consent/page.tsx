'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createBrowserSupabase } from '@/lib/supabase';

type Details = {
  authorization_id: string;
  redirect_uri: string;
  client: { name: string; uri: string; logo_uri?: string };
  user: { email: string };
  scope: string;
};

export default function OAuthConsentPage() {
  return <Suspense fallback={<main className="min-h-[70vh] flex items-center justify-center text-sm text-slate-600">Carregando autorização…</main>}><OAuthConsentForm /></Suspense>;
}

function OAuthConsentForm() {
  const searchParams = useSearchParams();
  const authorizationId = searchParams.get('authorization_id');
  const [details, setDetails] = useState<Details | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authorizationId) { setError('Solicitação OAuth sem authorization_id.'); return; }
    const supabase = createBrowserSupabase();
    supabase.auth.oauth.getAuthorizationDetails(authorizationId).then(({ data, error: authError }) => {
      if (authError || !data) { setError(authError?.message || 'Não foi possível carregar a autorização.'); return; }
      if ('redirect_url' in data) { window.location.assign(data.redirect_url); return; }
      setDetails(data as Details);
    });
  }, [authorizationId]);

  async function decide(approved: boolean) {
    if (!authorizationId) return;
    setBusy(true); setError('');
    const supabase = createBrowserSupabase();
    const result = approved
      ? await supabase.auth.oauth.approveAuthorization(authorizationId, { skipBrowserRedirect: true })
      : await supabase.auth.oauth.denyAuthorization(authorizationId, { skipBrowserRedirect: true });
    if (result.error || !result.data) { setError(result.error?.message || 'Falha ao registrar sua decisão.'); setBusy(false); return; }
    window.location.assign(result.data.redirect_url);
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Autorização MCP</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950">Conectar o Codex ao MetAI</h1>
        {error ? <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {!details && !error ? <p className="mt-5 text-sm text-slate-600">Carregando solicitação…</p> : null}
        {details ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <p><strong>Cliente:</strong> {details.client.name}</p>
              <p><strong>Conta:</strong> {details.user.email}</p>
              <p><strong>Escopos:</strong> {details.scope}</p>
              <p className="mt-2 text-xs text-slate-500">A conexão permite reservar pedidos e registrar produção. Aprovação de etapa, liberação e entrega continuam exigindo confirmação explícita.</p>
            </div>
            <div className="flex gap-3">
              <button disabled={busy} onClick={() => decide(false)} className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 disabled:opacity-50">Negar</button>
              <button disabled={busy} onClick={() => decide(true)} className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">Autorizar Codex</button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
