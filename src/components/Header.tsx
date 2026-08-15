'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/store';
import { 
  FileSpreadsheet, 
  Layers, 
  PlusCircle, 
  ShoppingBag, 
  Kanban, 
  User, 
  Menu, 
  X, 
  Award,
  Zap
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const { cart, currentUser, role } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.length;

  const navLinks = [
    { href: '/', label: 'Início' },
    { href: '/especialidades', label: 'Especialidades & Temas' },
    { href: '/novo-projeto', label: 'Construtor PICO' },
    { href: '/meus-pedidos', label: 'Meus Pedidos' },
    { href: '/admin/kanban', label: 'CRM Kanban (Equipe)', highlight: true },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
      {/* Top micro bar with SLA highlight */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 font-medium px-2 py-0.5 rounded text-[11px]">
              <Zap className="w-3 h-3 text-emerald-400" />
              SLA Garantido: 7 Dias
            </span>
            <span className="hidden md:inline text-slate-400">
              Metodologia PRISMA 2020 • Forest Plots R / RevMan • Rigor Qualis A1/Q1
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-slate-400 hidden sm:inline">
              Conectado como: <strong className="text-slate-200">{currentUser.name}</strong> ({role === 'client' ? 'Médico/Cliente' : 'Equipe Científica'})
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 to-blue-600 flex items-center justify-center text-white shadow-md group-hover:shadow-blue-500/20 transition-all">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold text-slate-900 font-heading tracking-tight">
                    Met<span className="text-blue-600">AI</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                    Scientific
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 -mt-1 font-medium">Meta-Análises de Alto Impacto</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : link.highlight
                      ? 'text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-semibold flex items-center gap-1.5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.highlight && <Kanban className="w-4 h-4 text-blue-600" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Cart Button */}
            <Link
              href="/checkout"
              className="relative p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-all flex items-center gap-2 border border-slate-200"
              title="Carrinho de Compras"
            >
              <ShoppingBag className="w-5 h-5 text-slate-700" />
              <span className="hidden sm:inline text-xs font-semibold text-slate-800">
                Carrinho
              </span>
              {cartCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Quick action: Novo Projeto */}
            <Link
              href="/novo-projeto"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-all hover:shadow-md hover:shadow-blue-500/25"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Iniciar Meta-Análise</span>
            </Link>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                pathname === link.href
                  ? 'bg-blue-50 text-blue-700 font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2">
            <Link
              href="/novo-projeto"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Iniciar Meta-Análise (SLA 7 Dias)</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
