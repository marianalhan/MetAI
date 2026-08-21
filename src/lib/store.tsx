'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Ticket, 
  CartItem, 
  PipelineStage, 
  UserProfile, 
  Role, 
  Deliverable, 
  TicketComment, 
  StageId 
} from '@/types';

export const INITIAL_STAGES: PipelineStage[] = [
  {
    id: 'triagem_pico',
    name: 'Triagem & Escopo PICO',
    description: 'Validação da pergunta científica, critérios de elegibilidade e protocolo preliminar.',
    dayEstimated: 1,
    color: '#3b82f6',
    bgLight: 'bg-blue-50 border-blue-200 text-blue-800',
  },
  {
    id: 'protocolo_busca',
    name: 'Busca & PRISMA',
    description: 'Estratégias de busca no PubMed, Embase, Cochrane e registro no PROSPERO.',
    dayEstimated: 2,
    color: '#8b5cf6',
    bgLight: 'bg-purple-50 border-purple-200 text-purple-800',
  },
  {
    id: 'extracao_dados',
    name: 'Triagem & Extração',
    description: 'Seleção em pares (Rayyan), extração de dados numéricos e avaliação de risco de viés (RoB 2/ROBINS-I).',
    dayEstimated: 4,
    color: '#06b6d4',
    bgLight: 'bg-cyan-50 border-cyan-200 text-cyan-800',
  },
  {
    id: 'estatistica_forest',
    name: 'Estatística & Forest Plots',
    description: 'Modelagem de efeitos aleatórios no R / RevMan, Forest Plots de alta resolução e heterogeneidade (I²).',
    dayEstimated: 5,
    color: '#f59e0b',
    bgLight: 'bg-amber-50 border-amber-200 text-amber-800',
  },
  {
    id: 'redacao_revisao',
    name: 'Redação & Revisão',
    description: 'Escrita do manuscrito completo (Introdução, Métodos, Resultados, Discussão) e avaliação GRADE.',
    dayEstimated: 6,
    color: '#10b981',
    bgLight: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  },
  {
    id: 'entregue',
    name: 'Concluído & Entregue',
    description: 'Entrega do pacote completo (.DOCX, .PDF, Forest Plots em TIFF/SVG e base de dados).',
    dayEstimated: 7,
    color: '#059669',
    bgLight: 'bg-teal-50 border-teal-200 text-teal-800',
  },
];

const INITIAL_CLIENT_PROFILE: UserProfile = {
  id: 'usr-client-1',
  name: 'Dr. Lucas Albuquerque',
  email: 'lucas.albuquerque@cardio.med.br',
  crm: 'CRM/SP 184.920',
  institution: 'InCor - Instituto do Coração / USP',
  phone: '(11) 98452-9910',
  role: 'client',
};

const INITIAL_STAFF_PROFILE: UserProfile = {
  id: 'usr-staff-1',
  name: 'Dra. Mariana Santos (Ph.D.)',
  email: 'mariana.santos@metai.com.br',
  role: 'staff',
  institution: 'MetAI Scientific Lead & Biostatistician',
};

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'meta-2026-0891',
    orderNumber: 'MT-0891',
    clientId: 'usr-client-1',
    clientName: 'Dr. Lucas Albuquerque',
    clientEmail: 'lucas.albuquerque@cardio.med.br',
    clientCrm: 'CRM/SP 184.920',
    clientPhone: '(11) 98452-9910',
    specialty: 'Cardiologia',
    topicTitle: 'Eficácia dos Inibidores de SGLT2 na Redução de Mortalidade em Pacientes com ICpFE',
    pico: {
      population: 'Adultos com Insuficiência Cardíaca com Fração de Ejeção Preservada (FEVE > 50%)',
      intervention: 'Inibidores de SGLT2 (Empagliflozina / Dapagliflozina)',
      comparison: 'Placebo ou Tratamento Padrão',
      outcome: 'Mortalidade por todas as causas, hospitalização por IC e melhora do escore KCCQ',
      additionalNotes: 'Priorizar ensaios clínicos randomizados multicêntricos de 2020 a 2026.',
    },
    targetJournal: 'Journal of the American College of Cardiology (JACC) ou European Heart Journal',
    desiredLanguage: 'en-US',
    price: 4890.00,
    paymentStatus: 'paid',
    paymentMethod: 'pix',
    currentStageId: 'estatistica_forest',
    assignedStaff: {
      id: 'usr-staff-1',
      name: 'Dra. Mariana Santos (Ph.D.)',
      role: 'Bioestatística Chefe',
    },
    createdAt: '2026-08-11T10:00:00Z',
    paidAt: '2026-08-11T10:05:00Z',
    slaDeadline: '2026-08-18T10:05:00Z',
    priority: 'high',
    tags: ['SGLT2', 'ICpFE', 'Forest Plot Pronto', 'SLA Dia 5'],
    deliverables: [
      {
        id: 'del-1',
        name: 'Protocolo_PRISMA-P_Registrado_PROSPERO.pdf',
        type: 'protocol',
        fileUrl: '#',
        fileSize: '1.2 MB',
        uploadedAt: '2026-08-12T14:30:00Z',
        uploadedBy: 'Dra. Mariana Santos',
      },
      {
        id: 'del-2',
        name: 'Planilha_Extracao_Dados_18_RCTs.xlsx',
        type: 'extraction_sheet',
        fileUrl: '#',
        fileSize: '3.4 MB',
        uploadedAt: '2026-08-14T11:00:00Z',
        uploadedBy: 'Equipe de Triagem MetAI',
      },
      {
        id: 'del-3',
        name: 'Forest_Plot_Mortalidade_Geral_300dpi.png',
        type: 'forest_plot',
        fileUrl: '#',
        fileSize: '2.8 MB',
        uploadedAt: '2026-08-15T09:15:00Z',
        uploadedBy: 'Dra. Mariana Santos',
      },
    ],
    comments: [
      {
        id: 'com-1',
        authorName: 'Dra. Mariana Santos',
        authorRole: 'staff',
        content: 'Olá Dr. Lucas! A busca no PubMed e Embase retornou 1.482 registros. Após remoção de duplicatas e triagem em pares no Rayyan, incluímos 18 ensaios clínicos randomizados com baixo risco de viés.',
        createdAt: '2026-08-13T16:20:00Z',
      },
      {
        id: 'com-2',
        authorName: 'Dr. Lucas Albuquerque',
        authorRole: 'client',
        content: 'Excelente progresso, Mariana! A análise de subgrupo por faixa etária (>65 anos) também será incluída?',
        createdAt: '2026-08-13T17:05:00Z',
      },
      {
        id: 'com-3',
        authorName: 'Dra. Mariana Santos',
        authorRole: 'staff',
        content: 'Sim, exatamente! Já rodamos o modelo de efeitos aleatórios em R (pacote `metafor`) e geramos os Forest Plots tanto para o desfecho primário quanto para os subgrupos etários.',
        createdAt: '2026-08-14T09:30:00Z',
      },
    ],
    timeline: [
      {
        id: 'time-1',
        title: 'Pedido Criado e Pagamento Confirmado',
        description: 'Pagamento de R$ 4.890,00 via PIX confirmado. Cronômetro de SLA de 7 dias ativado.',
        stageId: 'triagem_pico',
        timestamp: '2026-08-11T10:05:00Z',
        author: 'Sistema MetAI',
      },
      {
        id: 'time-2',
        title: 'Validação PICO e Busca Indexada',
        description: 'Estratégia MeSH/DeCS executada no PubMed, Cochrane Library e Embase.',
        stageId: 'protocolo_busca',
        timestamp: '2026-08-12T14:30:00Z',
        author: 'Dra. Mariana Santos',
      },
      {
        id: 'time-3',
        title: 'Extração Concluída (18 RCTs)',
        description: 'Planilha estruturada de extração e escores RoB 2 finalizados.',
        stageId: 'extracao_dados',
        timestamp: '2026-08-14T11:00:00Z',
        author: 'Equipe de Triagem MetAI',
      },
      {
        id: 'time-4',
        title: 'Análise Estatística & Forest Plots Gerados',
        description: 'Modelagem estatística de efeitos aleatórios e gráficos em alta definição concluídos.',
        stageId: 'estatistica_forest',
        timestamp: '2026-08-15T09:15:00Z',
        author: 'Dra. Mariana Santos',
      },
    ],
  },
  {
    id: 'meta-2026-0895',
    orderNumber: 'MT-0895',
    clientId: 'usr-client-2',
    clientName: 'Dra. Camila Nogueira',
    clientEmail: 'camila.onco@hc.ufmg.br',
    clientCrm: 'CRM/MG 62.119',
    specialty: 'Oncologia & Hematologia',
    topicTitle: 'Anticorpos Conjugados a Drogas (ADCs) de 3ª Geração no Câncer de Mama HER2-Low',
    pico: {
      population: 'Mulheres com Câncer de Mama metastático HER2-low',
      intervention: 'Trastuzumab Deruxtecan (T-DXd)',
      comparison: 'Quimioterapia de escolha do investigador',
      outcome: 'Sobrevida Livre de Progressão (PFS) e Sobrevida Global (OS)',
    },
    targetJournal: 'The Lancet Oncology / Annals of Oncology',
    desiredLanguage: 'en-US',
    price: 4890.00,
    paymentStatus: 'paid',
    paymentMethod: 'credit_card',
    installments: 6,
    currentStageId: 'protocolo_busca',
    assignedStaff: {
      id: 'usr-staff-1',
      name: 'Dra. Mariana Santos (Ph.D.)',
      role: 'Bioestatística Chefe',
    },
    createdAt: '2026-08-14T15:30:00Z',
    paidAt: '2026-08-14T15:32:00Z',
    slaDeadline: '2026-08-21T15:32:00Z',
    priority: 'normal',
    tags: ['Oncologia', 'ADCs', 'HER2-Low', 'SLA Dia 2'],
    deliverables: [
      {
        id: 'del-201',
        name: 'Estrategia_Busca_PubMed_Embase.pdf',
        type: 'protocol',
        fileUrl: '#',
        fileSize: '840 KB',
        uploadedAt: '2026-08-15T11:00:00Z',
        uploadedBy: 'Equipe MetAI',
      },
    ],
    comments: [],
    timeline: [
      {
        id: 'time-201',
        title: 'Pedido Confirmado',
        description: 'Cartão de crédito em 6x aprovado. SLA de 7 dias iniciado.',
        stageId: 'triagem_pico',
        timestamp: '2026-08-14T15:32:00Z',
        author: 'Sistema MetAI',
      },
    ],
  },
  {
    id: 'meta-2026-0888',
    orderNumber: 'MT-0888',
    clientId: 'usr-client-3',
    clientName: 'Dr. Roberto Ferraz',
    clientEmail: 'roberto.ferraz@neuro.unifesp.br',
    clientCrm: 'CRM/SP 142.308',
    specialty: 'Neurologia & Psiquiatria',
    topicTitle: 'Trombectomia Mecânica na Janela Estendida (6-24h) em Oclusões de Grande Vaso',
    pico: {
      population: 'Pacientes com AVC isquêmico agudo por oclusão de grande vaso entre 6 e 24h',
      intervention: 'Trombectomia Mecânica + Tratamento Clínico',
      comparison: 'Tratamento Clínico Isolado',
      outcome: 'Escore mRS 0-2 aos 90 dias e taxa de hemorragia intracraniana sintomática',
    },
    targetJournal: 'Stroke / Neurology',
    desiredLanguage: 'en-US',
    price: 4890.00,
    paymentStatus: 'paid',
    paymentMethod: 'pix',
    currentStageId: 'entregue',
    assignedStaff: {
      id: 'usr-staff-1',
      name: 'Dra. Mariana Santos (Ph.D.)',
      role: 'Bioestatística Chefe',
    },
    createdAt: '2026-08-08T08:00:00Z',
    paidAt: '2026-08-08T08:02:00Z',
    slaDeadline: '2026-08-15T08:02:00Z',
    priority: 'normal',
    tags: ['AVC', 'Trombectomia', 'Entregue no Prazo (6 dias)', 'Manuscrito Pronto'],
    deliverables: [
      {
        id: 'del-301',
        name: 'Manuscrito_Final_Formatado_Revista_Stroke.docx',
        type: 'manuscript_docx',
        fileUrl: '#',
        fileSize: '4.8 MB',
        uploadedAt: '2026-08-14T17:00:00Z',
        uploadedBy: 'Dra. Mariana Santos',
      },
      {
        id: 'del-302',
        name: 'Relatorio_Completo_PRISMA_ForestPlots_GRADE.pdf',
        type: 'manuscript_pdf',
        fileUrl: '#',
        fileSize: '6.2 MB',
        uploadedAt: '2026-08-14T17:05:00Z',
        uploadedBy: 'Dra. Mariana Santos',
      },
    ],
    comments: [
      {
        id: 'com-301',
        authorName: 'Dr. Roberto Ferraz',
        authorRole: 'client',
        content: 'Trabalho primoroso! A qualidade dos Forest Plots e da discussão metodológica superou todas as expectativas. Enviando para submissão hoje.',
        createdAt: '2026-08-14T19:00:00Z',
      },
    ],
    timeline: [
      {
        id: 'time-301',
        title: 'Manuscrito Final e Pacote Entregue',
        description: 'Entrega realizada com 24 horas de antecedência ao prazo limite de 7 dias.',
        stageId: 'entregue',
        timestamp: '2026-08-14T17:05:00Z',
        author: 'Dra. Mariana Santos',
      },
    ],
  },
];

interface AppContextType {
  role: Role;
  setRole: (role: Role) => void;
  clientProfile: UserProfile;
  staffProfile: UserProfile;
  currentUser: UserProfile;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  tickets: Ticket[];
  stages: PipelineStage[];
  createTicketFromCart: (paymentDetails: {
    method: 'pix' | 'credit_card';
    installments?: number;
    clientName: string;
    clientEmail: string;
    clientCrm?: string;
    clientPhone?: string;
  }) => Ticket;
  updateTicketStage: (ticketId: string, newStageId: StageId) => void;
  assignStaff: (ticketId: string, staffName: string) => void;
  addDeliverable: (ticketId: string, deliverable: Omit<Deliverable, 'id' | 'uploadedAt'>) => void;
  addComment: (ticketId: string, content: string, isInternalOnly?: boolean) => void;
  addCustomStage: (stage: Omit<PipelineStage, 'id'>) => void;
  updateStage: (id: StageId, data: Partial<PipelineStage>) => void;
  deleteStage: (id: StageId) => void;
  updateTicketAgentPipeline: (ticketId: string, pipelineData: any) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>('client');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>(() => process.env.NODE_ENV === 'development' ? INITIAL_TICKETS : []);
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const storedRole = localStorage.getItem('metai_role') as Role;
      if (storedRole) setRole(storedRole);

      const storedCart = localStorage.getItem('metai_cart');
      if (storedCart) setCart(JSON.parse(storedCart));

      const storedTickets = localStorage.getItem('metai_tickets');
      if (process.env.NODE_ENV === 'development' && storedTickets) setTickets(JSON.parse(storedTickets));

      const storedStages = localStorage.getItem('metai_stages');
      if (storedStages) setStages(JSON.parse(storedStages));
    } catch (e) {
      console.warn('LocalStorage error or SSR environment', e);
    }
  }, []);

  // Save changes
  useEffect(() => {
    try {
      localStorage.setItem('metai_role', role);
    } catch (e) {}
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem('metai_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('metai_tickets', JSON.stringify(tickets));
    } catch (e) {}
  }, [tickets]);

  useEffect(() => {
    try {
      localStorage.setItem('metai_stages', JSON.stringify(stages));
    } catch (e) {}
  }, [stages]);

  const currentUser = role === 'client' ? INITIAL_CLIENT_PROFILE : INITIAL_STAFF_PROFILE;

  const addToCart = (item: CartItem) => {
    setCart((prev) => [...prev.filter((i) => i.id !== item.id), item]);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const createTicketFromCart = (paymentDetails: {
    method: 'pix' | 'credit_card';
    installments?: number;
    clientName: string;
    clientEmail: string;
    clientCrm?: string;
    clientPhone?: string;
  }): Ticket => {
    const firstItem = cart[0];
    const now = new Date();
    const deadline = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const orderNum = Math.floor(1000 + Math.random() * 9000);

    const newTicket: Ticket = {
      id: `meta-${now.getFullYear()}-${orderNum}`,
      orderNumber: `MT-${orderNum}`,
      clientId: currentUser.id || 'usr-client-new',
      clientName: paymentDetails.clientName || currentUser.name,
      clientEmail: paymentDetails.clientEmail || currentUser.email,
      clientCrm: paymentDetails.clientCrm || currentUser.crm,
      clientPhone: paymentDetails.clientPhone || currentUser.phone,
      specialty: firstItem ? firstItem.specialtyName : 'Cardiologia',
      topicTitle: firstItem ? firstItem.topicTitle : 'Meta-análise Personalizada',
      pico: firstItem ? firstItem.pico : {
        population: 'População definida pelo pesquisador',
        intervention: 'Intervenção médica',
        comparison: 'Controle ou Placebo',
        outcome: 'Desfecho primário',
      },
      targetJournal: firstItem?.targetJournal || 'Revista Qualis A1/Q1',
      desiredLanguage: firstItem?.desiredLanguage || 'pt-BR',
      price: firstItem ? firstItem.price : 4890.00,
      paymentStatus: 'paid',
      paymentMethod: paymentDetails.method,
      installments: paymentDetails.installments || 1,
      currentStageId: 'triagem_pico',
      assignedStaff: {
        id: 'usr-staff-1',
        name: 'Dra. Mariana Santos (Ph.D.)',
        role: 'Bioestatística Chefe',
      },
      createdAt: now.toISOString(),
      paidAt: now.toISOString(),
      slaDeadline: deadline.toISOString(),
      priority: 'high',
      tags: ['Novo Pedido', 'SLA 7 Dias', firstItem ? firstItem.specialtyName : 'Geral'],
      deliverables: [],
      comments: [
        {
          id: `com-auto-${Date.now()}`,
          authorName: 'Sistema MetAI',
          authorRole: 'staff',
          content: 'Pagamento confirmado com sucesso! O cronômetro de 7 dias foi iniciado. Nossa equipe sênior de bioestatística iniciou a triagem do escopo PICO.',
          createdAt: now.toISOString(),
        }
      ],
      timeline: [
        {
          id: `time-auto-${Date.now()}`,
          title: 'Pedido Criado & Pagamento Confirmado',
          description: `Pagamento de R$ ${(firstItem ? firstItem.price : 4890).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} aprovado. SLA de 7 dias iniciado.`,
          stageId: 'triagem_pico',
          timestamp: now.toISOString(),
          author: 'Sistema MetAI',
        }
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    clearCart();
    return newTicket;
  };

  const updateTicketStage = (ticketId: string, newStageId: StageId) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const targetStage = stages.find((s) => s.id === newStageId);
        const stageName = targetStage ? targetStage.name : newStageId;

        const timelineEvent = {
          id: `time-${Date.now()}`,
          title: `Fase Alterada: ${stageName}`,
          description: `A meta-análise avançou para a etapa "${stageName}".`,
          stageId: newStageId,
          timestamp: new Date().toISOString(),
          author: currentUser.name,
        };

        return {
          ...ticket,
          currentStageId: newStageId,
          timeline: [...ticket.timeline, timelineEvent],
        };
      })
    );
  };

  const assignStaff = (ticketId: string, staffName: string) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          assignedStaff: {
            id: `staff-${Date.now()}`,
            name: staffName,
            role: 'Especialista em Meta-Análise',
          },
        };
      })
    );
  };

  const addDeliverable = (ticketId: string, deliverable: Omit<Deliverable, 'id' | 'uploadedAt'>) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const newDel: Deliverable = {
          ...deliverable,
          id: `del-${Date.now()}`,
          uploadedAt: new Date().toISOString(),
        };
        return {
          ...ticket,
          deliverables: [...ticket.deliverables, newDel],
        };
      })
    );
  };

  const addComment = (ticketId: string, content: string, isInternalOnly = false) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const newCom: TicketComment = {
          id: `com-${Date.now()}`,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          content,
          createdAt: new Date().toISOString(),
          isInternalOnly,
        };
        return {
          ...ticket,
          comments: [...ticket.comments, newCom],
        };
      })
    );
  };

  const addCustomStage = (stage: Omit<PipelineStage, 'id'>) => {
    const newId = `stage_${Date.now()}`;
    const newStage: PipelineStage = {
      ...stage,
      id: newId,
      isCustom: true,
    };
    setStages((prev) => [...prev, newStage]);
  };

  const updateStage = (id: StageId, data: Partial<PipelineStage>) => {
    setStages((prev) =>
      prev.map((st) => (st.id === id ? { ...st, ...data } : st))
    );
  };

  const deleteStage = (id: StageId) => {
    setStages((prev) => prev.filter((st) => st.id !== id));
  };

  const updateTicketAgentPipeline = (ticketId: string, pipelineData: any) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          agentPipelineData: pipelineData,
        };
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        clientProfile: INITIAL_CLIENT_PROFILE,
        staffProfile: INITIAL_STAFF_PROFILE,
        currentUser,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        tickets,
        stages,
        createTicketFromCart,
        updateTicketStage,
        assignStaff,
        addDeliverable,
        addComment,
        addCustomStage,
        updateStage,
        deleteStage,
        updateTicketAgentPipeline,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
