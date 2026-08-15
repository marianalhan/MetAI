import React from 'react';
import Link from 'next/link';
import { 
  FileSpreadsheet, 
  ShieldCheck, 
  Clock, 
  Award, 
  BookOpen, 
  CheckCircle,
  ExternalLink 
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Col 1: Brand & SLA promise */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-xl font-bold text-white font-heading">
                Met<span className="text-blue-500">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Produção científica ponta a ponta de revisões sistemáticas e meta-análises com garantia de entrega em até 7 dias corridos.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-lg">
              <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>SLA Contratual: 7 Dias Úteis / Corridos</span>
            </div>
          </div>

          {/* Col 2: Padrões Científicos */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider font-heading">
              Rigor Metodológico
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Diretrizes PRISMA 2020
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Busca PubMed, Embase & Cochrane
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Estatística em R (metafor) & RevMan
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Avaliação de Viés (RoB 2 / ROBINS-I)
              </li>
              <li className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Abordagem GRADE para Certeza
              </li>
            </ul>
          </div>

          {/* Col 3: Navegação Rápida */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider font-heading">
              Acesso Rápido
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/especialidades" className="hover:text-white transition-colors">
                  Catálogo de Especialidades
                </Link>
              </li>
              <li>
                <Link href="/novo-projeto" className="hover:text-white transition-colors">
                  Construtor de Pergunta PICO
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white transition-colors">
                  Carrinho & Simulação de Pagamento
                </Link>
              </li>
              <li>
                <Link href="/meus-pedidos" className="hover:text-white transition-colors">
                  Área do Cliente (Acompanhamento)
                </Link>
              </li>
              <li>
                <Link href="/admin/kanban" className="text-blue-400 hover:text-blue-300 transition-colors font-medium">
                  Pipeline CRM Kanban (Equipe)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Garantia e Suporte */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider font-heading">
              Suporte Científico
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dúvidas sobre o escopo PICO ou revistas alvo? Nossa equipe sênior de bioestatística está disponível para suporte direto.
            </p>
            <div className="pt-1">
              <span className="text-xs text-slate-400 block">E-mail de Contato:</span>
              <span className="text-sm font-mono text-slate-200">contato@metai.med.br</span>
            </div>
            <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              <span>Garantia de Revisão e Confidencialidade LGPD</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© 2026 MetAI Scientific Inc. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Termos de Serviço</span>
            <span className="hover:text-slate-400 cursor-pointer">Política de Privacidade</span>
            <span className="hover:text-slate-400 cursor-pointer">Diretrizes de Autoria ICMJE</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
