import { CircleAlert, WalletCards } from 'lucide-react';
import { readAdminFinance } from '@/lib/admin/finance-reader';
import type { AdminFinanceReadModel, FinancePaymentStatus } from '@/lib/admin/finance-read-model';

const statusLabels: Record<FinancePaymentStatus, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  overdue: 'Vencido',
  failed: 'Falhou',
  refunded: 'Reembolsado',
  disputed: 'Em disputa',
  chargeback: 'Chargeback',
};

export default async function AdminFinanceiroPage() {
  const readModel = await readAdminFinance();

  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">Comercial</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Financeiro</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Valores e estados de pagamento dos pedidos, sem identificadores do provedor ou controles de alteração.
        </p>
      </section>

      <FinanceContent readModel={readModel} />
    </div>
  );
}

function FinanceContent({ readModel }: { readModel: AdminFinanceReadModel }) {
  if (readModel.state === 'denied' || readModel.state === 'offline') {
    return (
      <section className="border border-slate-200 bg-white p-6" aria-live="polite">
        <CircleAlert className="h-6 w-6 text-sky-700" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-slate-950">
          {readModel.state === 'denied' ? 'Permissão financeira necessária' : 'Financeiro temporariamente indisponível'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {readModel.state === 'denied'
            ? 'A leitura exige Leo, finance operator ou auditor com membership ativa.'
            : 'A fonte financeira não pôde ser validada. Nenhum valor parcial foi exibido.'}
        </p>
      </section>
    );
  }

  const { summary } = readModel;
  return (
    <>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Resumo financeiro">
        <Metric label="Recebido" value={formatCurrency(summary.paidAmount)} />
        <Metric label="A receber" value={formatCurrency(summary.pendingAmount)} />
        <Metric label="Revertido ou disputado" value={formatCurrency(summary.reversedAmount)} />
        <Metric label="Exigem atenção" value={String(summary.attentionCount)} />
      </section>

      {readModel.state === 'empty' ? (
        <section className="border border-slate-200 bg-white p-6" aria-live="polite">
          <WalletCards className="h-6 w-6 text-sky-700" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-slate-950">Nenhum pedido financeiro</h2>
          <p className="mt-2 text-sm text-slate-600">A leitura está ativa, mas não retornou pagamentos.</p>
        </section>
      ) : (
        <section aria-labelledby="finance-records-title">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="finance-records-title" className="text-lg font-semibold text-slate-950">Pedidos</h2>
            <span className="text-xs text-slate-500">{readModel.records.length} registro(s)</span>
          </div>
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Pedido</th>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Valor</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 font-semibold">Pagamento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {readModel.records.map((record) => (
                  <tr key={record.id}>
                    <td className="px-5 py-4"><p className="font-semibold text-slate-950">{record.orderNumber}</p><p className="mt-1 text-xs text-slate-500">{record.specialty}</p></td>
                    <td className="px-5 py-4 text-slate-700">{record.clientName}</td>
                    <td className="px-5 py-4 font-medium text-slate-950">{formatCurrency(record.amount)}</td>
                    <td className="px-5 py-4 text-slate-700">{statusLabels[record.status]}</td>
                    <td className="px-5 py-4 text-slate-600">{paymentDescription(record.method, record.installments, record.paidAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="border border-slate-200 bg-white p-5"><p className="text-xl font-semibold text-slate-950">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function paymentDescription(method: 'pix' | 'credit_card' | null, installments: number | null, paidAt: string | null): string {
  const methodLabel = method === 'credit_card' ? `Cartão${installments && installments > 1 ? `, ${installments}x` : ''}` : method === 'pix' ? 'Pix' : 'Não definido';
  if (!paidAt) return methodLabel;
  const parsed = Date.parse(paidAt);
  return Number.isFinite(parsed) ? `${methodLabel} · ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(parsed)}` : methodLabel;
}
