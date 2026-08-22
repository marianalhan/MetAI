import { FileSearch } from 'lucide-react';
import AdminModulePlaceholder from '@/components/admin/AdminModulePlaceholder';

export default function AdminAuditoriaPage() {
  return (
    <AdminModulePlaceholder
      eyebrow="Governança"
      title="Auditoria"
      description="Registro de decisões, alterações, sincronizações, aprovações humanas, handoffs e eventos de risco."
      source="A auditoria deverá registrar ator humano ou IA, origem, estado anterior, estado novo, evidência e timestamp, sem armazenar conversas brutas."
      nextGate="Definir o esquema de eventos e a política de retenção antes de expor registros reais no painel."
      icon={FileSearch}
    />
  );
}
