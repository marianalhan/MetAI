import { Users } from 'lucide-react';
import AdminModulePlaceholder from '@/components/admin/AdminModulePlaceholder';

export default function AdminLeadsPage() {
  return (
    <AdminModulePlaceholder
      eyebrow="Comercial"
      title="Leads e clientes"
      description="Consulta do interesse inicial, contato comercial, orçamento e transição para pedido pago."
      source="A fonte operacional será o MetaAI/Supabase. O cadastro inicial deve conter somente os campos aprovados e o consentimento para contato pelo WhatsApp."
      nextGate="Definir contrato de dados, consentimento e automação de mensagens antes de conectar qualquer provedor."
      icon={Users}
    />
  );
}
