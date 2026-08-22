import { WalletCards } from 'lucide-react';
import AdminModulePlaceholder from '@/components/admin/AdminModulePlaceholder';

export default function AdminFinanceiroPage() {
  return (
    <AdminModulePlaceholder
      eyebrow="Comercial"
      title="Financeiro"
      description="Consulta de orçamentos, pagamentos integrais, custos editoriais e reembolsos."
      source="Dados financeiros serão tratados como domínio sensível, com fonte operacional no MetaAI/Supabase e autorização granular."
      nextGate="Leo deve aprovar o contrato de pagamentos, webhooks, reembolso e trilha de auditoria antes de qualquer alteração."
      icon={WalletCards}
    />
  );
}
