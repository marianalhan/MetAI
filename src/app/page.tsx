'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MEDICAL_SPECIALTIES, BASE_META_ANALYSIS_PRICE } from '@/data/specialties';
import { useApp } from '@/lib/store';
import { 
  Sparkles, 
  Clock, 
  FileSpreadsheet, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  BarChart3, 
  Layers, 
  Award, 
  ChevronRight, 
  Search, 
  TrendingUp, 
  FileText,
  Star,
  Zap,
  BookOpen
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { addToCart } = useApp();
  const [selectedSpecialty, setSelectedSpecialty] = useState(MEDICAL_SPECIALTIES[0]);

  // Calculate delivery date 7 days from today
  const today = new Date();
  const deliveryDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formattedDelivery = deliveryDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const handleSelectTopic = (topic: typeof MEDICAL_SPECIALTIES[0]['suggestedTopics'][0]) => {
    addToCart({
      id: `cart-${Date.now()}`,
      specialtyId: selectedSpecialty.id,
      specialtyName: selectedSpecialty.name,
      topicTitle: topic.title,
      pico: topic.pico,
      price: BASE_META_ANALYSIS_PRICE,
      turnaroundDays: 7,
      desiredLanguage: 'pt-BR',
    });
    router.push('/checkout');
  };

  return (
    <div className="space-y-20 pb-20">
      
      {/* 🌟 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-navy-900 to-slate-900 text-white pt-20 pb-24 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10 text-center space-y-8">
          
          {/* Badge: SLA 7 Dias */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-emerald-400 text-xs font-semibold shadow-inner">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Produção Científica Acelerada • Entrega Rigorosa em 7 Dias</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-heading tracking-tight leading-[1.15] text-white">
            Sua <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-300 to-emerald-400">Meta-Análise Completa</span> <br className="hidden sm:inline" />
            Pronta para Submissão em até 7 Dias
          </h1>

          {/* Subtitle */}
          <p className="max-w-3xl mx-auto text-lg sm:text-xl text-slate-300 font-normal leading-relaxed">
            Do protocolo PRISMA à modelagem estatística em R com Forest Plots e redação do manuscrito. Qualidade metodológica para publicação em revistas de alto impacto (Qualis A1 / Q1).
          </p>

          {/* Interactive SLA Delivery Counter Box */}
          <div className="max-w-xl mx-auto p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 shadow-2xl backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <Clock className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                  Garantia de Prazo
                </span>
                <p className="text-sm font-semibold text-slate-100">
                  Pedindo hoje, entrega garantida até:
                </p>
                <p className="text-emerald-400 font-bold text-base capitalize">
                  {formattedDelivery}
                </p>
              </div>
            </div>

            <Link
              href="/novo-projeto"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Começar Agora</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trust Highlights */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-slate-400 text-xs font-medium">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>Diretrizes PRISMA 2020</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>Busca PubMed & Embase</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>Forest Plots em R (metafor)</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>Avaliação GRADE & RoB 2</span>
            </div>
          </div>

        </div>
      </section>


      {/* 🔬 2. EXPLORADOR INTERATIVO DE ESPECIALIDADES E TEMAS SUGERIDOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs uppercase font-bold tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Catálogo Científico
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-heading">
            Escolha sua Especialidade ou Defina seu Tema PICO
          </h2>
          <p className="max-w-2xl mx-auto text-slate-600 text-base">
            Selecione uma das especialidades abaixo para ver temas de alto impacto com evidências prontas para sintetizar, ou monte sua pergunta personalizada.
          </p>
        </div>

        {/* Specialty Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none justify-start lg:justify-center">
          {MEDICAL_SPECIALTIES.map((spec) => {
            const isSelected = selectedSpecialty.id === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{spec.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  isSelected ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600'
                }`}>
                  {spec.suggestedTopics.length} temas
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Specialty Content Grid */}
        <div className="mt-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-bold text-slate-900 font-heading">
                  {selectedSpecialty.name}
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  Disponível Imediato
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">{selectedSpecialty.description}</p>
            </div>

            <Link
              href={`/novo-projeto?especialidade=${selectedSpecialty.id}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-all border border-blue-200"
            >
              <span>Submeter Pergunta PICO Própria nesta Área</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Topics list for this specialty */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {selectedSpecialty.suggestedTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-100 text-blue-800">
                      {topic.badge || 'Tema Sugerido'}
                    </span>
                    <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {topic.impactScore}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {topic.title}
                  </h4>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {topic.description}
                  </p>

                  {/* PICO structured preview */}
                  <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex gap-1.5">
                      <strong className="text-slate-800 w-5 flex-shrink-0">P:</strong>
                      <span className="text-slate-600 line-clamp-1">{topic.pico.population}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <strong className="text-slate-800 w-5 flex-shrink-0">I:</strong>
                      <span className="text-slate-600 line-clamp-1">{topic.pico.intervention}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <strong className="text-slate-800 w-5 flex-shrink-0">C:</strong>
                      <span className="text-slate-600 line-clamp-1">{topic.pico.comparison}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <strong className="text-slate-800 w-5 flex-shrink-0">O:</strong>
                      <span className="text-slate-600 line-clamp-1">{topic.pico.outcome}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action */}
                <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Investimento Total</span>
                    <span className="text-base font-bold text-slate-900">
                      R$ {BASE_META_ANALYSIS_PRICE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-1 block sm:inline">em até 6x</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTopic(topic)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <span>Contratar em 7 Dias</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/especialidades"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>Ver todas as especialidades e temas cadastrados</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>


      {/* 📊 3. COMO FUNCIONA: A ESTEIRA CIENTÍFICA DE 7 DIAS */}
      <section className="bg-slate-900 text-white py-20 px-4 sm:px-6 lg:px-8 border-y border-slate-800">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800">
              Cronograma Rigoroso
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-white">
              Como Entregamos sua Meta-Análise em 7 Dias
            </h2>
            <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base">
              Nossa equipe sênior segue uma esteira científica com etapas padronizadas, revisadas por pares e automatizadas com rigor estatístico.
            </p>
          </div>

          {/* 7 Days Timeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-sm font-mono border border-blue-500/30">
                01
              </div>
              <h3 className="font-bold text-sm text-slate-100">Triagem & PICO</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Refinamento do escopo, critérios de inclusão/exclusão e registro do protocolo no PROSPERO.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 font-bold flex items-center justify-center text-sm font-mono border border-purple-500/30">
                02
              </div>
              <h3 className="font-bold text-sm text-slate-100">Busca & PRISMA</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Consultas em PubMed, Embase, Cochrane e Web of Science com estratégia MeSH/DeCS completa.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-sm font-mono border border-cyan-500/30">
                03-04
              </div>
              <h3 className="font-bold text-sm text-slate-100">Triagem & Extração</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seleção cega em pares no Rayyan, extração numérica de dados e cálculo de risco de viés (RoB 2).
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-sm font-mono border border-amber-500/30">
                05
              </div>
              <h3 className="font-bold text-sm text-slate-100">Estatística & Plots</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Modelos de efeitos aleatórios no R, testes de heterogeneidade (I²), Forest Plots e Funnel Plots.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-sm font-mono border border-emerald-500/30">
                06
              </div>
              <h3 className="font-bold text-sm text-slate-100">Redação & GRADE</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Escrita completa do artigo (Introdução, Métodos, Resultados, Discussão) e tabela GRADE de certeza.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 font-bold flex items-center justify-center text-sm font-mono border border-teal-500/30">
                07
              </div>
              <h3 className="font-bold text-sm text-slate-100">Entrega do Pacote</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Disponibilização do .DOCX, PDFs, figuras em 300 DPI e base de dados no seu painel.
              </p>
            </div>

          </div>

          {/* Interactive Forest Plot Sample */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                  Demonstração: Forest Plot Gerado (Efeitos Aleatórios)
                </span>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                Heterogeneidade I² = 24.3% (p = 0.28)
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-400 text-[11px] pb-1 border-b border-slate-700/50">
                <span className="w-1/3">Estudo / Ano</span>
                <span className="w-1/3 text-center">Risco Relativo (IC 95%)</span>
                <span className="w-1/3 text-right">Peso (%)</span>
              </div>

              <div className="flex items-center justify-between text-slate-200">
                <span className="w-1/3 truncate">EMPEROR-Preserved (2021)</span>
                <span className="w-1/3 text-center text-blue-400 font-bold">0.79 [0.69, 0.90]</span>
                <span className="w-1/3 text-right text-slate-400">32.4%</span>
              </div>

              <div className="flex items-center justify-between text-slate-200">
                <span className="w-1/3 truncate">DELIVER Trial (2022)</span>
                <span className="w-1/3 text-center text-blue-400 font-bold">0.82 [0.73, 0.92]</span>
                <span className="w-1/3 text-right text-slate-400">38.1%</span>
              </div>

              <div className="flex items-center justify-between text-slate-200">
                <span className="w-1/3 truncate">PRESERVED-HF (2023)</span>
                <span className="w-1/3 text-center text-blue-400 font-bold">0.76 [0.61, 0.95]</span>
                <span className="w-1/3 text-right text-slate-400">29.5%</span>
              </div>

              <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-emerald-400 font-bold">
                <span className="w-1/3">Efeito Combinado (Overall)</span>
                <span className="w-1/3 text-center text-sm">RR 0.80 [0.74, 0.87] (p &lt; 0.001)</span>
                <span className="w-1/3 text-right">100.0%</span>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 🏆 4. O QUE ESTÁ INCLUSO NO PACOTE DE 7 DIAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-tr from-blue-900 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-4xl space-y-8">
            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-widest text-emerald-300">
                Pacote Tudo-Incluso
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-heading">
                O que você recebe no final dos 7 dias:
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Manuscrito Completo (.DOCX e .PDF)</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Estruturado segundo as normas da revista alvo escolhida, com referências em formato Vancouver ou APA.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Forest Plots em Alta Resolução (300 DPI)</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Gráficos vetoriais e em formatos PNG/TIFF prontos para submissão editorial sem perda de qualidade.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Fluxograma PRISMA 2020 & Tabela RoB 2</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Diagrama de fluxo oficial da busca e matriz completa de risco de viés de todos os artigos incluídos.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Base de Dados & Scripts R de Reprodutibilidade</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Planilha Excel com todos os dados brutos extraídos e código R para garantia de reprodutibilidade aberta.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
              <Link
                href="/novo-projeto"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg transition-all text-center flex items-center justify-center gap-2"
              >
                <span>Configurar Minha Meta-Análise Agora</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/admin/kanban"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 text-center transition-all"
              >
                Ver Demonstração do Kanban da Equipe
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 💬 5. DEPOIMENTOS E PROVA SOCIAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs uppercase font-bold tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Avaliações de Pesquisadores
          </span>
          <h2 className="text-3xl font-bold text-slate-900 font-heading">
            O que médicos e pós-graduandos dizem
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "Precisava de uma revisão sistemática urgente para minha tese de doutorado. Em exatamente 6 dias recebi os Forest Plots e o manuscrito todo formatado. Artigo aceito no JACC em primeira revisão."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <strong className="text-sm text-slate-900 block">Dr. Roberto Ferraz</strong>
              <span className="text-xs text-slate-500">Cardiologista Intervencionista • InCor/USP</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "A transparência do pipeline foi incrível. Conseguia acompanhar dia a dia em qual etapa a busca e a extração estavam. A modelagem em R no pacote metafor foi impecável."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <strong className="text-sm text-slate-900 block">Dra. Camila Nogueira</strong>
              <span className="text-xs text-slate-500">Oncologista Clínica • HC/UFMG</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "Economizei meses de trabalho braçal de busca no PubMed e extração no Rayyan. O suporte dos bioestatísticos para esclarecer dúvidas de subgrupo foi nota 10."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <strong className="text-sm text-slate-900 block">Dr. Marcelo Tavares</strong>
              <span className="text-xs text-slate-500">Médico Intensivista • Unifesp</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
