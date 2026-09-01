import { z } from 'zod';
import { isAdminRole } from './access-control.ts';
import type { AdminBrowserAccessState } from './browser-access.ts';
import { canViewAdminRoute } from './route-access.ts';

export const ADMIN_LEADS_READ_MODEL_VERSION = '1.0.0';
export const ADMIN_LEADS_SELECT = 'lead_id,full_name,contact_email,contact_phone,specialty,topic_summary,source,stage,whatsapp_consent_state,whatsapp_consented_at,last_contact_at,created_at,updated_at';

export type LeadStage = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
export interface AdminLeadRecord {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  specialty: string | null;
  topicSummary: string | null;
  source: 'website' | 'referral' | 'whatsapp' | 'organic' | 'other';
  stage: LeadStage;
  whatsappConsent: 'unknown' | 'granted' | 'revoked';
  whatsappConsentedAt: string | null;
  lastContactAt: string | null;
  createdAt: string;
  updatedAt: string;
}

type LeadsBase = { schemaVersion: typeof ADMIN_LEADS_READ_MODEL_VERSION; generatedAt: string; source: 'supabase' };
export type AdminLeadsReadModel =
  | (LeadsBase & { state: 'ready'; leads: AdminLeadRecord[]; counts: Record<LeadStage, number> })
  | (LeadsBase & { state: 'empty'; leads: []; counts: Record<LeadStage, number> })
  | (LeadsBase & { state: 'denied'; reason: 'admin_access_required' | 'leads_permission_required' })
  | (LeadsBase & { state: 'offline'; reason: 'admin_access_source_unavailable' | 'leads_source_unavailable' });

export interface AdminLeadsReadDependencies {
  readAccess(): Promise<AdminBrowserAccessState>;
  readDatabasePermission(): Promise<boolean>;
  readLeadRows(): Promise<unknown>;
  now(): Date;
}

const stageSchema = z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']);
const leadRowsSchema = z.array(z.object({
  lead_id: z.string(),
  full_name: z.string(),
  contact_email: z.string().nullable(),
  contact_phone: z.string().nullable(),
  specialty: z.string().nullable(),
  topic_summary: z.string().nullable(),
  source: z.enum(['website', 'referral', 'whatsapp', 'organic', 'other']),
  stage: stageSchema,
  whatsapp_consent_state: z.enum(['unknown', 'granted', 'revoked']),
  whatsapp_consented_at: z.string().nullable(),
  last_contact_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
}));

function emptyCounts(): Record<LeadStage, number> {
  return { new: 0, contacted: 0, qualified: 0, proposal: 0, won: 0, lost: 0 };
}

export function mapAdminLeadRows(value: unknown): AdminLeadRecord[] {
  return leadRowsSchema.parse(value).map((row) => ({
    id: row.lead_id,
    fullName: row.full_name,
    email: row.contact_email,
    phone: row.contact_phone,
    specialty: row.specialty,
    topicSummary: row.topic_summary,
    source: row.source,
    stage: row.stage,
    whatsappConsent: row.whatsapp_consent_state,
    whatsappConsentedAt: row.whatsapp_consented_at,
    lastContactAt: row.last_contact_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

function countStages(leads: readonly AdminLeadRecord[]): Record<LeadStage, number> {
  return leads.reduce((counts, lead) => ({ ...counts, [lead.stage]: counts[lead.stage] + 1 }), emptyCounts());
}

export async function loadAdminLeadsReadModel(dependencies: AdminLeadsReadDependencies): Promise<AdminLeadsReadModel> {
  const base: LeadsBase = { schemaVersion: ADMIN_LEADS_READ_MODEL_VERSION, generatedAt: dependencies.now().toISOString(), source: 'supabase' };
  let access: AdminBrowserAccessState;
  try { access = await dependencies.readAccess(); } catch { return { ...base, state: 'offline', reason: 'admin_access_source_unavailable' }; }
  if (access.state === 'unavailable') return { ...base, state: 'offline', reason: 'admin_access_source_unavailable' };
  if (access.state !== 'authorized') return { ...base, state: 'denied', reason: 'admin_access_required' };
  if (!access.membership.roles.every(isAdminRole) || !canViewAdminRoute('/admin/leads', access.membership.roles).allowed) {
    return { ...base, state: 'denied', reason: 'leads_permission_required' };
  }
  try {
    if (!await dependencies.readDatabasePermission()) return { ...base, state: 'denied', reason: 'leads_permission_required' };
    const leads = mapAdminLeadRows(await dependencies.readLeadRows());
    const counts = countStages(leads);
    return leads.length ? { ...base, state: 'ready', leads, counts } : { ...base, state: 'empty', leads: [], counts };
  } catch {
    return { ...base, state: 'offline', reason: 'leads_source_unavailable' };
  }
}
