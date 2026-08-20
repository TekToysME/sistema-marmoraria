import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelarVenda, excluirVenda } from "@/actions/vendas";
import BotaoImprimir from "@/components/BotaoImprimir";
import DocumentoPrint from "@/components/DocumentoPrint";
import PageHeader from "@/components/PageHeader";
import { brl, dataBR } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VendaPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [venda, emitente] = await Promise.all([
    prisma.venda.findUnique({
      where: { id },
      include: {
        cliente: true,
        itens: true,
        pagamentos: true,
        contasReceber: { orderBy: { vencimento: "asc" } },
        ordensServico: true,
      },
    }),
    prisma.emitente.findUnique({ where: { id: 1 } }),
  ]);
  if (!venda) notFound();

  return (
    <div>
      <PageHeader titulo={`Venda ${venda.numero}`} descricao={venda.cliente.nome} />

      <div className="no-print mb-4 flex flex-wrap gap-2">
        <BotaoImprimir />
        {venda.ordensServico.map((os) => (
          <Link key={os.id} href={`/os/${os.id}`} className="btn-sec">
            Ver OS {os.numero}
          </Link>
        ))}
        {venda.status !== "CANCELADA" ? (
          <form action={cancelarVenda}>
            <input type="hidden" name="id" value={venda.id} />
            <button className="btn-sec" type="submit">
              Cancelar venda
            </button>
          </form>
        ) : null}
        <form action={excluirVenda}>
          <input type="hidden" name="id" value={venda.id} />
          <button className="btn-sec" type="submit">
            Excluir
          </button>
        </form>
      </div>

      <DocumentoPrint
        emitente={emitente}
        titulo="Comprovante de venda"
        numero={venda.numero}
        data={venda.data}
        cliente={venda.cliente}
        itens={venda.itens}
        totais={[
          { rotulo: "Subtotal", valor: brl(venda.subtotal) },
          { rotulo: "Desconto", valor: brl(venda.desconto) },
          { rotulo: "Acréscimo", valor: brl(venda.acrescimo) },
          { rotulo: "Total", valor: brl(venda.total) },
        ]}
        extras={[{ rotulo: "Status", valor: venda.status }]}
        observacoes={venda.observacoes}
      />

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold">Formas de pagamento</h2>
          <table className="tabela">
            <thead>
              <tr>
                <th>Forma</th>
                <th>Parcelas</th>
                <th className="text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {venda.pagamentos.map((pagamento) => (
                <tr key={pagamento.id}>
                  <td>{pagamento.forma}</td>
                  <td>{pagamento.parcelas}x</td>
                  <td className="text-right">{brl(pagamento.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold">Contas a receber geradas</h2>
          <table className="tabela">
            <thead>
              <tr>
                <th>Parcela</th>
                <th>Vencimento</th>
                <th>Status</th>
                <th className="text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {venda.contasReceber.map((conta) => (
                <tr key={conta.id}>
                  <td>
                    {conta.parcela}/{conta.totalParcelas}
                  </td>
                  <td>{dataBR(conta.vencimento)}</td>
                  <td>
                    <span className="badge">{conta.status}</span>
                  </td>
                  <td className="text-right">{brl(conta.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/financeiro/receber" className="btn-xs no-print mt-3 inline-flex">
            Ir para contas a receber
          </Link>
        </div>
      </div>
    </div>
  );
}
