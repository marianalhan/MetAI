import { Settings2 } from 'lucide-react';
import AdminModulePlaceholder from '@/components/admin/AdminModulePlaceholder';

export default function AdminConfiguracoesPage() {
  return (
    <AdminModulePlaceholder
      eyebrow="Governança"
      title="Configurações"
      description="Políticas operacionais, notificações, fontes de integração e parâmetros que não devem ser alterados sem autorização."
      source="Configurações sensíveis incluem autenticação, permissões, retenção, segredos, produção e integrações externas."
      nextGate="Leo deve aprovar os contratos e os limites de cada configuração antes de disponibilizar controles de edição."
      icon={Settings2}
    />
  );
}
