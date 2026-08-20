import Link from "next/link";
import { notFound } from "next/navigation";
import { alterarStatusOrcamento, excluirOrcamento, gerarOsDoOrcamento } from "@/actions/orcamentos";
import BotaoImprimir from "@/components/BotaoImprimir";
import DocumentoPrint from "@/components/DocumentoPrint";
import PageHeader from "@/components/PageHeader";
import { brl } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { quantidadeEfetiva, STATUS_ORCAMENTO } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function OrcamentoPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [orcamento, emitente] = await Promise.all([
    prisma.orcamento.findUnique({ where: { id }, include: { cliente: true, itens: true } }),
    prisma.emitente.findUnique({ where: { id: 1 } }),
  ]);
  if (!orcamento) notFound();

  const subtotal = orcamento.itens.reduce((acc, item) => acc + item.total, 0);

  return (
    <div>
      <PageHeader titulo={`Orçamento ${orcamento.numero}`} descricao={orcamento.cliente.nome} />

      <div className="no-print mb-4 flex flex-wrap items-end gap-2">
        <form action={alterarStatusOrcamento} className="flex items-end gap-2">
          <input type="hidden" name="id" value={orcamento.id} />
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={orcamento.status}>
              {STATUS_ORCAMENTO.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button className="btn-sec" type="submit">
            Atualizar status
          </button>
        </form>
        <Link href={`/orcamentos/${orcamento.id}/editar`} className="btn-sec">
          Editar
        </Link>
        <Link href={`/vendas/nova?orcamento=${orcamento.id}`} className="btn">
          Gerar venda
        </Link>
        <form action={gerarOsDoOrcamento}>
          <input type="hidden" name="id" value={orcamento.id} />
          <button className="btn-sec" type="submit">
            Gerar ordem de serviço
          </button>
        </form>
        <BotaoImprimir />
        <form action={excluirOrcamento}>
          <input type="hidden" name="id" value={orcamento.id} />
          <button className="btn-sec" type="submit">
            Excluir
          </button>
        </form>
      </div>

      <DocumentoPrint
        emitente={emitente}
        titulo="Orçamento"
        numero={orcamento.numero}
        data={orcamento.data}
        cliente={orcamento.cliente}
        itens={orcamento.itens.map((item) => ({
          id: item.id,
          descricao:
            item.unidade === "M2" && item.largura && item.altura
              ? `${item.descricao} (${item.largura}m x ${item.altura}m)`
              : item.descricao,
          unidade: item.unidade,
          quantidade: quantidadeEfetiva(item),
          precoUnit: item.precoUnit,
          total: item.total,
        }))}
        totais={[
          { rotulo: "Subtotal", valor: brl(subtotal) },
          { rotulo: "Desconto", valor: brl(orcamento.desconto) },
          { rotulo: "Total", valor: brl(orcamento.total) },
        ]}
        extras={[
          { rotulo: "Status", valor: orcamento.status },
          { rotulo: "Validade", valor: `${orcamento.validadeDias} dias` },
        ]}
        observacoes={orcamento.observacoes ?? emitente?.observacoes}
      />
    </div>
  );
}
