'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MEDICAL_SPECIALTIES, BASE_META_ANALYSIS_PRICE } from '@/data/specialties';
import { useApp } from '@/lib/store';
import { 
  Search, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  HelpCircle, 
  PlusCircle, 
  Clock,
  ExternalLink 
} from 'lucide-react';

export default function EspecialidadesPage() {
  const router = useRouter();
  const { addToCart } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredSpecialties = MEDICAL_SPECIALTIES.filter((spec) => {
    const matchesCategory = activeCategory === 'all' || spec.id === activeCategory;
    const matchesSearch = 
      spec.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spec.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spec.suggestedTopics.some(
        (t) =>
          t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return matchesCategory && matchesSearch;
  });

  const handleSelectTopic = (spec: typeof MEDICAL_SPECIALTIES[0], topic: typeof MEDICAL_SPECIALTIES[0]['suggestedTopics'][0]) => {
    addToCart({
      id: `cart-${Date.now()}`,
      specialtyId: spec.id,
      specialtyName: spec.name,
      topicTitle: topic.title,
      pico: topic.pico,
      price: BASE_META_ANALYSIS_PRICE,
      turnaroundDays: 7,
      desiredLanguage: 'pt-BR',
    });
    router.push('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-navy-900 rounded-3xl p-8 sm:p-12 text-white border border-slate-800 shadow-lg space-y-6">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
            Catálogo Completo
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading">
            Especialidades Médicas & Temas de Alto Impacto
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Explore nossa seleção de temas pré-estruturados com evidências maduras em PubMed/Embase, prontos para produção imediata em até 7 dias corridos.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="md:col-span-2 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por patologia, medicamento, intervenção ou especialidade..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <Link
            href="/novo-projeto"
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm transition-all shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Criar Pergunta PICO do Zero</span>
          </Link>
        </div>
      </div>

      {/* Specialties & Topics List */}
      <div className="space-y-12">
        {filteredSpecialties.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
            <p className="text-slate-600 text-base">Nenhuma especialidade ou tema encontrado para a busca "{searchTerm}".</p>
            <Link
              href="/novo-projeto"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Configurar Meta-Análise Personalizada</span>
            </Link>
          </div>
        ) : (
          filteredSpecialties.map((spec) => (
            <div key={spec.id} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              
              {/* Specialty Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: spec.color || '#0284c7' }}
                  >
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 font-heading">
                      {spec.name}
                    </h2>
                    <p className="text-xs text-slate-500">{spec.description}</p>
                  </div>
                </div>

                <Link
                  href={`/novo-projeto?especialidade=${spec.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 self-start sm:self-auto"
                >
                  <span>Propor outro tema em {spec.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Topics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {spec.suggestedTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          {topic.badge || 'Tema Sugerido'}
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                          {topic.impactScore}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                        {topic.title}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {topic.description}
                      </p>

                      {/* Micro PICO summary */}
                      <div className="bg-white rounded-xl p-3 border border-slate-200 text-[11px] space-y-1">
                        <p><strong className="text-slate-700">P:</strong> {topic.pico.population}</p>
                        <p><strong className="text-slate-700">I:</strong> {topic.pico.intervention}</p>
                        <p><strong className="text-slate-700">C:</strong> {topic.pico.comparison}</p>
                        <p><strong className="text-slate-700">O:</strong> {topic.pico.outcome}</p>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block font-semibold">Entrega 7 Dias</span>
                        <span className="text-sm font-bold text-slate-900">
                          R$ {BASE_META_ANALYSIS_PRICE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectTopic(spec, topic)}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                      >
                        <span>Contratar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
