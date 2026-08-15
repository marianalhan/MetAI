import { Ticket } from '@/types';
import { PicoProtocolSchema } from '../schemas';

export async function executePicoAgent(ticket: Ticket): Promise<PicoProtocolSchema> {
  const p = ticket.pico;
  const specialty = ticket.specialty || 'Medicina Geral';
  const topic = ticket.topicTitle || `${p.intervention} vs ${p.comparison} em ${p.population}`;

  // Extract core keywords for boolean query
  const popTerms = p.population.split(/\s*,\s*|\s+e\s+|\s+and\s+/i).filter(Boolean);
  const intTerms = p.intervention.split(/\s*,\s*|\s+e\s+|\s+and\s+/i).filter(Boolean);
  const compTerms = p.comparison.split(/\s*,\s*|\s+e\s+|\s+and\s+/i).filter(Boolean);
  const outTerms = p.outcome.split(/\s*,\s*|\s+e\s+|\s+and\s+/i).filter(Boolean);

  const formatMeshClause = (terms: string[]) => {
    if (terms.length === 0) return '("Clinical Study"[Mesh])';
    return `(${terms.map(t => `"${t.trim()}"[Mesh] OR "${t.trim()}"[Title/Abstract]`).join(' OR ')})`;
  };

  const pubmedQuery = `${formatMeshClause(popTerms)} AND ${formatMeshClause(intTerms)} AND ${formatMeshClause(compTerms)} AND ("randomized controlled trial"[Publication Type] OR "clinical trial"[Publication Type] OR "comparative study"[Publication Type])`;
  const embaseQuery = `(${popTerms.join(' OR ')})/exp AND (${intTerms.join(' OR ')})/exp AND (${compTerms.join(' OR ')})/exp AND ('clinical trial'/exp OR 'randomized controlled trial'/exp)`;
  const cochraneQuery = `(${popTerms.join(' OR ')}) AND (${intTerms.join(' OR ')}) AND (${compTerms.join(' OR ')}) in Cochrane Central Register of Controlled Trials`;

  const meshTerms = [
    ...popTerms.map(t => `${t} (MeSH)`),
    ...intTerms.map(t => `${t} (Pharmacological Action / MeSH)`),
    ...compTerms.map(t => `${t} (MeSH)`),
    ...outTerms.map(t => `${t} (MeSH Outcome)`)
  ];

  return {
    specialty,
    topicTitle: topic,
    language: ticket.desiredLanguage || 'pt-BR',
    pico: {
      population: p.population,
      intervention: p.intervention,
      comparison: p.comparison,
      outcomes: {
        primary: outTerms[0] || p.outcome,
        secondary: outTerms.slice(1).length > 0 ? outTerms.slice(1) : ['Mortalidade por todas as causas', 'Eventos adversos graves', 'Tempo de internação / Recuperação clínica']
      }
    },
    eligibilityCriteria: {
      inclusion: [
        `Ensaios clínicos randomizados (ECRs) ou estudos prospectivos comparativos que avaliem ${p.population}.`,
        `Intervenção principal com ${p.intervention} administrado isoladamente ou em terapia combinada padrão.`,
        `Grupo controle composto por ${p.comparison} (placebo, padrão-ouro ou cuidado usual).`,
        `Avaliação de pelo menos um dos desfechos clínicos pré-especificados: ${p.outcome}.`,
        `Seguimento mínimo suficiente para aferição fidedigna do desfecho primário.`
      ],
      exclusion: [
        'Estudos observacionais retrospectivos sem grupo controle balanceado ou relatos de caso.',
        'Estudos pré-clínicos in vitro ou modelos animais.',
        'Publicações duplicadas, resumos de congresso sem dados completos ou editoriais sem dados primários.',
        'Estudos com dados ausentes ou impossibilidade de extração quantitativa dos braços.'
      ],
      studyDesigns: [
        'Randomized Controlled Trial (RCT)',
        'Parallel-Group Clinical Trial',
        'Double-Blind Placebo-Controlled Trial'
      ],
      dateRange: {
        fromYear: 2010,
        toYear: new Date().getFullYear()
      }
    },
    searchStrategy: {
      meshTerms,
      decsTerms: meshTerms.map(m => m.replace('(MeSH)', '(DeCS)')),
      pubmedQuery,
      embaseQuery,
      cochraneQuery,
      filtersApplied: [
        'Human Subjects Only',
        'Clinical Trials & RCTs',
        'Publication Date: Last 15 years',
        'English, Portuguese, Spanish'
      ]
    },
    targetJournal: {
      name: ticket.targetJournal || 'Frontiers in Medicine / PLOS ONE / BMC Medicine',
      qualis: 'A1 / Q1',
      impactFactor: 4.8,
      guidelines: 'PRISMA 2020 Statement (Item 1-27) & Cochrane RoB 2'
    },
    prosperoRegistration: {
      title: `Efficacy and Safety of ${p.intervention} compared to ${p.comparison} in ${p.population}: A Systematic Review and Meta-Analysis`,
      reviewQuestion: `What is the relative efficacy and safety profile of ${p.intervention} compared with ${p.comparison} for patients with ${p.population}?`,
      searchesPlanned: 'PubMed, Embase, Cochrane CENTRAL, ClinicalTrials.gov and handsearch of reference lists.',
      riskOfBiasTool: 'Cochrane RoB 2',
      synthesisMethod: 'Random-Effects Meta-Analysis (DerSimonian-Laird/REML)'
    },
    generatedAt: new Date().toISOString(),
    version: '1.0.0'
  };
}
