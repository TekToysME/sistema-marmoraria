import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistema Marmoraria",
  description: "Gestão completa para marmorarias: orçamentos, ordens de serviço, vendas e financeiro",
};

const menu = [
  { href: "/", label: "Painel" },
  { href: "/orcamentos", label: "Orçamentos" },
  { href: "/os", label: "Ordens de serviço" },
  { href: "/vendas/nova", label: "Nova venda" },
  { href: "/vendas", label: "Gerenciador de vendas" },
  { href: "/financeiro/receber", label: "Contas a receber" },
  { href: "/financeiro/pagar", label: "Contas a pagar" },
  { href: "/produtos", label: "Produtos e serviços" },
  { href: "/clientes", label: "Clientes" },
  { href: "/fornecedores", label: "Fornecedores" },
  { href: "/emitente", label: "Emitente" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-100 text-slate-800">
        <div className="flex min-h-screen">
          <aside className="no-print w-60 shrink-0 bg-slate-900 text-slate-200">
            <div className="px-5 py-6 text-lg font-semibold text-white">Marmoraria</div>
            <nav className="flex flex-col gap-1 px-3 pb-8">
              {menu.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm hover:bg-slate-800 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="flex-1 p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
