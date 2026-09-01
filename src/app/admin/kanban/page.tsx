import AdminKanbanClient from './AdminKanbanClient';
import { readScientificOperations } from '@/lib/admin/scientific-operations-reader';

export default async function AdminKanbanPage() {
  const readModel = await readScientificOperations();
  return <AdminKanbanClient readModel={readModel} />;
}
