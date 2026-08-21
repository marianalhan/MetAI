import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RoleSwitcher from "@/components/RoleSwitcher";

export const metadata: Metadata = {
  title: "MetAI | Meta-Análises Científicas Prontas em até 7 Dias",
  description: "Plataforma líder para médicos e pesquisadores contratarem a produção ponta a ponta de meta-análises e revisões sistemáticas com metodologia PRISMA 2020 e entrega em 7 dias.",
  keywords: ["meta-análise", "revisão sistemática", "PRISMA", "Forest Plot", "bioestatística", "PubMed", "artigo científico"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
        <AppProvider>
          <Header />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
          {process.env.NODE_ENV === 'development' ? <RoleSwitcher /> : null}
        </AppProvider>
      </body>
    </html>
  );
}
