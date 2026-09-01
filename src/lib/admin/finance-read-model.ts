import { z } from 'zod';
import { isAdminRole } from './access-control.ts';
import type { AdminBrowserAccessState } from './browser-access.ts';
import { canViewAdminRoute } from './route-access.ts';

export const ADMIN_FINANCE_READ_MODEL_VERSION = '1.0.0';

export const ADMIN_FINANCE_TICKET_SELECT = `
  id,
  order_number,
  client_name,
  specialty,
  price,
  payment_status,
  payment_method,
  installments,
  created_at,
  paid_at,
  updated_at
`;

export type FinancePaymentStatus = 'pending' | 'paid' | 'overdue' | 'failed' | 'refunded' | 'disputed' | 'chargeback';

export interface AdminFinanceRecord {
  id: string;
  orderNumber: string;
  clientName: string;
  specialty: string;
  amount: number;
  status: FinancePaymentStatus;
  method: 'pix' | 'credit_card' | null;
  installments: number | null;
  createdAt: string;
  paidAt: string | null;
  updatedAt: string;
}

export interface AdminFinanceSummary {
  paidAmount: number;
  pendingAmount: number;
  reversedAmount: number;
  paidCount: number;
  pendingCount: number;
  attentionCount: number;
}

type FinanceBase = {
  schemaVersion: typeof ADMIN_FINANCE_READ_MODEL_VERSION;
  generatedAt: string;
  source: 'supabase';
};

export type AdminFinanceReadModel =
  | (FinanceBase & { state: 'ready'; records: AdminFinanceRecord[]; summary: AdminFinanceSummary })
  | (FinanceBase & { state: 'empty'; records: []; summary: AdminFinanceSummary })
  | (FinanceBase & { state: 'denied'; reason: 'admin_access_required' | 'finance_permission_required' })
  | (FinanceBase & { state: 'offline'; reason: 'admin_access_source_unavailable' | 'finance_source_unavailable' });

export interface AdminFinanceReadDependencies {
  readAccess(): Promise<AdminBrowserAccessState>;
  readDatabasePermission(): Promise<boolean>;
  readTicketRows(): Promise<unknown>;
  now(): Date;
}

const moneySchema = z.union([z.number(), z.string()]).transform((value, context) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    context.addIssue({ code: 'custom', message: 'invalid amount' });
    return z.NEVER;
  }
  return parsed;
});

const paymentStatusSchema = z.enum(['pending', 'paid', 'overdue', 'failed', 'refunded', 'disputed', 'chargeback']);

const financeRowsSchema = z.array(z.object({
  id: z.string(),
  order_number: z.string(),
  client_name: z.string(),
  specialty: z.string(),
  price: moneySchema,
  payment_status: paymentStatusSchema,
  payment_method: z.enum(['pix', 'credit_card']).nullable(),
  installments: z.number().int().positive().nullable(),
  created_at: z.string(),
  paid_at: z.string().nullable(),
  updated_at: z.string(),
}));

function emptySummary(): AdminFinanceSummary {
  return { paidAmount: 0, pendingAmount: 0, reversedAmount: 0, paidCount: 0, pendingCount: 0, attentionCount: 0 };
}

function base(now: Date): FinanceBase {
  return { schemaVersion: ADMIN_FINANCE_READ_MODEL_VERSION, generatedAt: now.toISOString(), source: 'supabase' };
}

export function mapAdminFinanceRows(value: unknown): AdminFinanceRecord[] {
  return financeRowsSchema.parse(value).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    clientName: row.client_name,
    specialty: row.specialty,
    amount: row.price,
    status: row.payment_status,
    method: row.payment_method,
    installments: row.installments,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    updatedAt: row.updated_at,
  }));
}

export function summarizeAdminFinance(records: readonly AdminFinanceRecord[]): AdminFinanceSummary {
  return records.reduce<AdminFinanceSummary>((summary, record) => {
    if (record.status === 'paid') {
      summary.paidAmount += record.amount;
      summary.paidCount += 1;
    } else if (record.status === 'pending' || record.status === 'overdue') {
      summary.pendingAmount += record.amount;
      summary.pendingCount += 1;
    }
    if (record.status === 'refunded' || record.status === 'disputed' || record.status === 'chargeback') {
      summary.reversedAmount += record.amount;
    }
    if (record.status === 'overdue' || record.status === 'failed' || record.status === 'disputed' || record.status === 'chargeback') {
      summary.attentionCount += 1;
    }
    return summary;
  }, emptySummary());
}

export async function loadAdminFinanceReadModel(
  dependencies: AdminFinanceReadDependencies,
): Promise<AdminFinanceReadModel> {
  const readModelBase = base(dependencies.now());
  let access: AdminBrowserAccessState;
  try {
    access = await dependencies.readAccess();
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }
  if (access.state === 'unavailable') {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }
  if (access.state !== 'authorized') {
    return { ...readModelBase, state: 'denied', reason: 'admin_access_required' };
  }
  if (!access.membership.roles.every(isAdminRole) || !canViewAdminRoute('/admin/financeiro', access.membership.roles).allowed) {
    return { ...readModelBase, state: 'denied', reason: 'finance_permission_required' };
  }
  try {
    if (!await dependencies.readDatabasePermission()) {
      return { ...readModelBase, state: 'denied', reason: 'finance_permission_required' };
    }
    const records = mapAdminFinanceRows(await dependencies.readTicketRows());
    const summary = summarizeAdminFinance(records);
    return records.length > 0
      ? { ...readModelBase, state: 'ready', records, summary }
      : { ...readModelBase, state: 'empty', records: [], summary };
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'finance_source_unavailable' };
  }
}
