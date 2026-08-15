import { Ticket } from '@/types';
import { PicoProtocolSchema, PicoProtocolJsonSchema } from '../schemas';
import { generateLlmJson } from '@/lib/llm';
import { SCIENTIFIC_AGENT_BLUEPRINT } from './blueprint';

export async function executePicoAgent(ticket: Ticket): Promise<PicoProtocolSchema> {
  const p = ticket.pico;
  const specialty = ticket.specialty || 'Medicina Geral';
  const topic = ticket.topicTitle || `${p.intervention} vs ${p.comparison} em ${p.population}`;

  const agentDef = SCIENTIFIC_AGENT_BLUEPRINT.find(a => a.id === 'agent_pico_search');
  const systemPrompt = agentDef?.systemPrompt || 'Você é um especialista em busca sistemática PRISMA 2020 e Cochrane.';

  const userPrompt = `
Formule a estratégia de busca e o protocolo PRISMA/PROSPERO para a seguinte pergunta clínica:
- População: ${p.population}
- Intervenção: ${p.intervention}
- Comparador: ${p.comparison}
- Desfecho: ${p.outcome}
- Especialidade: ${specialty}
- Revista-Alvo: ${ticket.targetJournal || 'Qualis A1 / Q1'}
- Idioma: ${ticket.desiredLanguage || 'pt-BR'}

Retorne os campos conforme o schema PicoProtocolSchema (termos MeSH, queries PubMed/Embase/Cochrane, critérios de inclusão/exclusão e registro PROSPERO).`;

  const result = await generateLlmJson<PicoProtocolSchema>(
    {
      systemPrompt,
      userPrompt,
      jsonSchema: PicoProtocolJsonSchema,
      temperature: 0.2
    },
    () => {
      // Fallback deterministic generator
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
            secondary: outTerms.slice(1).length > 0 ? outTerms.slice(1) : ['Mortalidade por todas as causas', 'Eventos adversos graves', 'Tempo de internação']
          }
        },
        eligibilityCriteria: {
          inclusion: [
            `Ensaios clínicos randomizados (ECRs) que avaliem ${p.population}.`,
            `Intervenção com ${p.intervention}.`,
            `Comparador com ${p.comparison}.`,
            `Reporte do desfecho: ${p.outcome}.`
          ],
          exclusion: [
            'Estudos observacionais retrospectivos sem grupo controle.',
            'Estudos pré-clínicos ou animais.',
            'Duplicatas ou resumos de congresso.'
          ],
          studyDesigns: ['Randomized Controlled Trial (RCT)', 'Double-Blind Trial'],
          dateRange: { fromYear: 2010, toYear: new Date().getFullYear() }
        },
        searchStrategy: {
          meshTerms,
          decsTerms: meshTerms.map(m => m.replace('(MeSH)', '(DeCS)')),
          pubmedQuery,
          embaseQuery,
          cochraneQuery,
          filtersApplied: ['Human Subjects', 'RCTs', 'Last 15 years']
        },
        targetJournal: {
          name: ticket.targetJournal || 'Frontiers in Medicine / PLOS ONE',
          qualis: 'A1 / Q1',
          impactFactor: 4.8,
          guidelines: 'PRISMA 2020 & Cochrane RoB 2'
        },
        prosperoRegistration: {
          title: `Efficacy and Safety of ${p.intervention} compared to ${p.comparison} in ${p.population}: Systematic Review`,
          reviewQuestion: `What is the effect of ${p.intervention} vs ${p.comparison} in ${p.population}?`,
          searchesPlanned: 'PubMed, Embase, Cochrane CENTRAL',
          riskOfBiasTool: 'Cochrane RoB 2',
          synthesisMethod: 'Random-Effects Meta-Analysis (DerSimonian-Laird/REML)'
        },
        generatedAt: new Date().toISOString(),
        version: '1.0.0'
      };
    }
  );

  return result.data;
}
