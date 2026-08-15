'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MEDICAL_SPECIALTIES, BASE_META_ANALYSIS_PRICE } from '@/data/specialties';
import { useApp } from '@/lib/store';
import { 
  Sparkles, 
  Clock, 
  FileText, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  Info,
  ShieldCheck,
  BookOpen
} from 'lucide-react';

function NovoProjetoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSpec = searchParams.get('especialidade') || 'cardiologia';

  const { addToCart } = useApp();

  const [specialtyId, setSpecialtyId] = useState(initialSpec);
  const [topicTitle, setTopicTitle] = useState('');
  const [population, setPopulation] = useState('');
  const [intervention, setIntervention] = useState('');
  const [comparison, setComparison] = useState('');
  const [outcome, setOutcome] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [targetJournal, setTargetJournal] = useState('');
  const [desiredLanguage, setDesiredLanguage] = useState<'pt-BR' | 'en-US' | 'es-ES'>('pt-BR');

  const selectedSpecialtyObj = MEDICAL_SPECIALTIES.find((s) => s.id === specialtyId) || MEDICAL_SPECIALTIES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalTitle = topicTitle.trim() || `Meta-Análise em ${selectedSpecialtyObj.name}: ${intervention} vs ${comparison || 'Controle'}`;
    const finalPopulation = population.trim() || `Pacientes adultos com indicação clínica em ${selectedSpecialtyObj.name}`;
    const finalIntervention = intervention.trim() || 'Intervenção farmacológica ou procedimento';
    const finalComparison = comparison.trim() || 'Placebo ou Tratamento Convencional';
    const finalOutcome = outcome.trim() || 'Mortalidade, desfechos clínicos e segurança';

    addToCart({
      id: `cart-${Date.now()}`,
      specialtyId: selectedSpecialtyObj.id,
      specialtyName: selectedSpecialtyObj.name,
      topicTitle: finalTitle,
      pico: {
        population: finalPopulation,
        intervention: finalIntervention,
        comparison: finalComparison,
        outcome: finalOutcome,
        additionalNotes,
      },
      targetJournal: targetJournal.trim() || 'Revista Qualis A1/Q1',
      desiredLanguage,
      price: BASE_META_ANALYSIS_PRICE,
      turnaroundDays: 7,
    });

    router.push('/checkout');
  };

  // Quick fill helper
  const handleLoadExample = () => {
    setTopicTitle('Eficácia e Segurança da Tirzepatida no Tratamento da Apneia Obstrutiva do Sono em Pacientes com Obesidade');
    setPopulation('Adultos com IMC >= 30 kg/m² e diagnóstico de Apneia Obstrutiva do Sono moderada a grave (IAH >= 15 eventos/hora)');
    setIntervention('Tirzepatida semanal (10 mg ou 15 mg)');
    setComparison('Placebo ou CPAP isolado');
    setOutcome('Redução do Índice de Apneia-Hipopneia (IAH), perda ponderal (%) e melhora da sonolência diurna (ESS)');
    setTargetJournal('The New England Journal of Medicine ou The Lancet Respiratory Medicine');
    setAdditionalNotes('Incluir ensaios randomizados fase III publicados nos últimos 3 anos.');
    setSpecialtyId('endocrinologia');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Estruturação de Escopo Científico</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-slate-900">
          Construtor Guiado de Pergunta PICO
        </h1>
        <p className="max-w-2xl mx-auto text-slate-600 text-sm sm:text-base">
          Preencha os elementos essenciais da sua pesquisa. Nossa equipe sênior formatará a estratégia de busca MeSH/DeCS e executará a síntese em 7 dias.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleLoadExample}
            className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:underline bg-blue-50/60 px-3 py-1 rounded-full border border-blue-100"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Preencher automaticamente com um exemplo científico</span>
          </button>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
        
        {/* Step 1: Especialidade & Título */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
              1
            </span>
            <span>Especialidade & Tema Central</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Especialidade Médica *
              </label>
              <select
                value={specialtyId}
                onChange={(e) => setSpecialtyId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {MEDICAL_SPECIALTIES.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Idioma Principal do Manuscrito
              </label>
              <select
                value={desiredLanguage}
                onChange={(e) => setDesiredLanguage(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en-US">Inglês Internacional (Recomendado p/ Revistas Q1)</option>
                <option value="es-ES">Espanhol</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Título Provisório ou Pergunta Central de Pesquisa
            </label>
            <input
              type="text"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              placeholder="Ex: Eficácia dos inibidores de SGLT2 em pacientes idosos com fração de ejeção preservada"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Step 2: O Framework PICO */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
                2
              </span>
              <span>Estrutura PICO (População, Intervenção, Comparação, Desfecho)</span>
            </h2>
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Padrão PRISMA 2020</span>
          </div>

          {/* P - População */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center font-mono">
                P
              </span>
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                População / Pacientes (Eligibility Criteria) *
              </label>
            </div>
            <textarea
              rows={2}
              value={population}
              onChange={(e) => setPopulation(e.target.value)}
              placeholder="Quem são os pacientes estudados? (Ex: Adultos com diabetes tipo 2 e doença renal crônica estágio 3-4)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              required
            />
          </div>

          {/* I - Intervenção */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center font-mono">
                I
              </span>
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Intervenção / Exposição Principal *
              </label>
            </div>
            <textarea
              rows={2}
              value={intervention}
              onChange={(e) => setIntervention(e.target.value)}
              placeholder="Qual medicamento, cirurgia, dispositivo ou conduta está sendo avaliada? (Ex: Inibidor de SGLT2 - Dapagliflozina 10mg)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              required
            />
          </div>

          {/* C - Comparação */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-cyan-100 text-cyan-800 font-bold text-xs flex items-center justify-center font-mono">
                C
              </span>
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Comparador / Grupo Controle *
              </label>
            </div>
            <textarea
              rows={2}
              value={comparison}
              onChange={(e) => setComparison(e.target.value)}
              placeholder="Qual é o grupo de comparação? (Ex: Placebo ou Tratamento Padrão com IECA/BRA)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              required
            />
          </div>

          {/* O - Desfecho */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center font-mono">
                O
              </span>
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Desfechos Primários e Secundários (Outcomes) *
              </label>
            </div>
            <textarea
              rows={2}
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="Quais desfechos serão analisados no Forest Plot? (Ex: Mortalidade geral, progressão da DRC, eventos adversos graves)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              required
            />
          </div>
        </div>

        {/* Step 3: Alvos Editoriais e Observações */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
              3
            </span>
            <span>Revista Alvo & Detalhes Editoriais</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Revista Científica Alvo (Opcional)
              </label>
              <input
                type="text"
                value={targetJournal}
                onChange={(e) => setTargetJournal(e.target.value)}
                placeholder="Ex: JACC, The Lancet, Frontiers, PLOS ONE..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Observações Específicas
              </label>
              <input
                type="text"
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Ex: Focar em ensaios multicêntricos de 2020 em diante..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Pricing Summary Box */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-navy-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                SLA Contratual Garantido
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                7 Dias Corridos
              </span>
            </div>
            <p className="text-2xl font-bold font-heading">
              R$ {BASE_META_ANALYSIS_PRICE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-slate-400">
              Ou em até 6x sem juros no cartão de crédito / PIX à vista
            </p>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-base transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <span>Prosseguir para o Carrinho</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </form>
    </div>
  );
}

export default function NovoProjetoPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Carregando construtor PICO...</div>}>
      <NovoProjetoContent />
    </Suspense>
  );
}
