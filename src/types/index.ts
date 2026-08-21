export type Role = 'client' | 'staff' | 'admin';
export type WorkStatus = 'awaiting_payment' | 'ready_for_assignment' | 'in_progress' | 'awaiting_review' | 'ready_for_delivery' | 'delivered' | 'blocked' | 'cancelled';
export type ScientificStageKey = 'pico_search' | 'harvest_dedup' | 'screening' | 'extraction_rob' | 'statistical' | 'manuscript';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  crm?: string;
  institution?: string;
  phone?: string;
  role: Role;
}

export interface SuggestedTopic {
  id: string;
  specialtyId: string;
  title: string;
  pico: {
    population: string;
    intervention: string;
    comparison: string;
    outcome: string;
  };
  impactScore: string;
  estimatedStudies: string;
  description: string;
  badge?: string;
}

export interface Specialty {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  popularTopicsCount: number;
  color: string;
  suggestedTopics: SuggestedTopic[];
}

export type StageId = 
  | 'triagem_pico'
  | 'protocolo_busca'
  | 'extracao_dados'
  | 'estatistica_forest'
  | 'redacao_revisao'
  | 'entregue'
  | string;

export interface PipelineStage {
  id: StageId;
  name: string;
  description: string;
  dayEstimated: number; // e.g. 1 to 7
  color: string;
  bgLight: string;
  isCustom?: boolean;
}

export interface Deliverable {
  id: string;
  name: string;
  type: 'protocol' | 'extraction_sheet' | 'forest_plot' | 'manuscript_docx' | 'manuscript_pdf' | 'prisma_flowchart';
  fileUrl: string;
  fileSize: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface TicketComment {
  id: string;
  authorName: string;
  authorRole: Role;
  content: string;
  createdAt: string;
  isInternalOnly?: boolean;
}

export interface TicketTimelineEvent {
  id: string;
  title: string;
  description: string;
  stageId: StageId;
  timestamp: string;
  author: string;
}

export interface Ticket {
  id: string;
  orderNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientCrm?: string;
  clientPhone?: string;
  specialty: string;
  topicTitle: string;
  pico: {
    population: string;
    intervention: string;
    comparison: string;
    outcome: string;
    additionalNotes?: string;
  };
  targetJournal?: string;
  desiredLanguage: 'pt-BR' | 'en-US' | 'es-ES';
  price: number;
  paymentStatus: 'pending' | 'paid' | 'overdue' | 'failed' | 'refunded' | 'disputed' | 'chargeback';
  paymentMethod: 'pix' | 'credit_card';
  installments?: number;
  currentStageId: StageId;
  assignedStaff?: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
  };
  createdAt: string;
  paidAt?: string;
  slaDeadline: string; // ISO Date 7 days after payment
  deliverables: Deliverable[];
  comments: TicketComment[];
  timeline: TicketTimelineEvent[];
  priority: 'normal' | 'high' | 'urgent';
  tags: string[];
  workStatus?: WorkStatus;
  currentStageKey?: ScientificStageKey;
  approvedStageKey?: ScientificStageKey;
  assignedAt?: string;
  deliveredAt?: string;
  /** @deprecated Quarantined local shape retained only so legacy files compile. */
  agentPipelineData?: any;
}

export interface CartItem {
  id: string;
  specialtyId: string;
  specialtyName: string;
  topicTitle: string;
  pico: {
    population: string;
    intervention: string;
    comparison: string;
    outcome: string;
    additionalNotes?: string;
  };
  targetJournal?: string;
  desiredLanguage: 'pt-BR' | 'en-US' | 'es-ES';
  price: number;
  turnaroundDays: number;
}
