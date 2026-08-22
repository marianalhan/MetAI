import { ShieldCheck } from 'lucide-react';
import AdminModulePlaceholder from '@/components/admin/AdminModulePlaceholder';

export default function AdminEquipePage() {
  return (
    <AdminModulePlaceholder
      eyebrow="Governança"
      title="Equipe e acessos"
      description="Papéis separados para operação científica, revisão, comercial, financeiro, marketing, suporte e auditoria."
      source="O modelo atual de acesso ainda não oferece a granularidade aprovada. A visibilidade ampla inicial será substituída por permissões por domínio."
      nextGate="Leo deve aprovar a matriz de papéis, recursos, ações e gates de alto risco antes da migration/RLS."
      icon={ShieldCheck}
    />
  );
}
