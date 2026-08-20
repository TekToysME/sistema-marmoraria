import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { brl, dataBR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PainelPage() {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const [vendasMes, aReceber, aPagar, osAbertas, orcamentosAbertos, ultimasVendas, proximosVencimentos] =
    await Promise.all([
      prisma.venda.aggregate({
        _sum: { total: true },
        _count: true,
        where: { status: "FINALIZADA", data: { gte: inicioMes } },
      }),
      prisma.contaReceber.aggregate({ _sum: { valor: true }, where: { status: "PENDENTE" } }),
      prisma.contaPagar.aggregate({ _sum: { valor: true }, where: { status: "PENDENTE" } }),
      prisma.ordemServico.count({ where: { status: { in: ["ABERTA", "EM_PRODUCAO"] } } }),
      prisma.orcamento.count({ where: { status: { in: ["RASCUNHO", "ENVIADO"] } } }),
      prisma.venda.findMany({ take: 5, orderBy: { id: "desc" }, include: { cliente: true } }),
      prisma.contaReceber.findMany({
        take: 5,
        where: { status: "PENDENTE" },
        orderBy: { vencimento: "asc" },
      }),
    ]);

  const cards = [
    { titulo: "Vendas do mês", valor: brl(vendasMes._sum.total ?? 0), detalhe: `${vendasMes._count} venda(s)` },
    { titulo: "A receber", valor: brl(aReceber._sum.valor ?? 0), detalhe: "parcelas pendentes" },
    { titulo: "A pagar", valor: brl(aPagar._sum.valor ?? 0), detalhe: "contas pendentes" },
    { titulo: "OS em andamento", valor: String(osAbertas), detalhe: `${orcamentosAbertos} orçamento(s) aberto(s)` },
  ];

  return (
    <div>
      <h1 className="titulo mb-1">Painel</h1>
      <p className="mb-5 text-sm text-slate-500">Visão geral da marmoraria</p>

      <div className="grid gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <div key={card.titulo} className="card">
            <div className="text-xs uppercase tracking-wide text-slate-500">{card.titulo}</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900">{card.valor}</div>
            <div className="text-xs text-slate-500">{card.detalhe}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold">Últimas vendas</h2>
          <table className="tabela">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Data</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {ultimasVendas.map((venda) => (
                <tr key={venda.id}>
                  <td>
                    <Link className="text-slate-900 underline" href={`/vendas/${venda.id}`}>
                      {venda.numero}
                    </Link>
                  </td>
                  <td>{venda.cliente.nome}</td>
                  <td>{dataBR(venda.data)}</td>
                  <td className="text-right">{brl(venda.total)}</td>
                </tr>
              ))}
              {ultimasVendas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-500">
                    Nenhuma venda registrada.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold">Próximos recebimentos</h2>
          <table className="tabela">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Cliente</th>
                <th>Vencimento</th>
                <th className="text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {proximosVencimentos.map((conta) => (
                <tr key={conta.id}>
                  <td>{conta.descricao}</td>
                  <td>{conta.clienteNome ?? "-"}</td>
                  <td>{dataBR(conta.vencimento)}</td>
                  <td className="text-right">{brl(conta.valor)}</td>
                </tr>
              ))}
              {proximosVencimentos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-500">
                    Nada a receber no momento.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
