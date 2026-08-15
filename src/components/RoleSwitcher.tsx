'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { UserCheck, Shield, Sparkles } from 'lucide-react';

export default function RoleSwitcher() {
  const { role, setRole, currentUser } = useApp();

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="bg-slate-900 text-white rounded-full shadow-2xl p-1.5 border border-slate-700 flex items-center gap-2 backdrop-blur-md">
        <span className="text-xs font-semibold pl-3 pr-1 text-slate-400 flex items-center gap-1.5 hidden sm:flex">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          Perfil de Teste:
        </span>
        
        <button
          type="button"
          onClick={() => setRole('client')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
            role === 'client'
              ? 'bg-emerald-500 text-white shadow-md font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Médico / Cliente</span>
        </button>

        <button
          type="button"
          onClick={() => setRole('staff')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
            role === 'staff' || role === 'admin'
              ? 'bg-blue-600 text-white shadow-md font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Equipe / CRM Kanban</span>
        </button>
      </div>
    </div>
  );
}
