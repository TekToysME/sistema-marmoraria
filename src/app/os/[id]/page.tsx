import Link from "next/link";
import { notFound } from "next/navigation";
import { alterarStatusOs, excluirOs } from "@/actions/os";
import BotaoImprimir from "@/components/BotaoImprimir";
import DocumentoPrint from "@/components/DocumentoPrint";
import PageHeader from "@/components/PageHeader";
import { brl, dataBR } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { STATUS_OS } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function OsPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [os, emitente] = await Promise.all([
    prisma.ordemServico.findUnique({
      where: { id },
      include: { cliente: true, itens: true, orcamento: true, venda: true },
    }),
    prisma.emitente.findUnique({ where: { id: 1 } }),
  ]);
  if (!os) notFound();

  return (
    <div>
      <PageHeader titulo={`Ordem de serviço ${os.numero}`} descricao={os.cliente.nome} />

      <div className="no-print mb-4 flex flex-wrap items-end gap-2">
        <form action={alterarStatusOs} className="flex items-end gap-2">
          <input type="hidden" name="id" value={os.id} />
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={os.status}>
              {STATUS_OS.map((s) => (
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
        <Link href={`/os/${os.id}/editar`} className="btn-sec">
          Editar
        </Link>
        {os.orcamento ? (
          <Link href={`/orcamentos/${os.orcamentoId}`} className="btn-sec">
            Ver orçamento {os.orcamento.numero}
          </Link>
        ) : null}
        {os.venda ? (
          <Link href={`/vendas/${os.vendaId}`} className="btn-sec">
            Ver venda {os.venda.numero}
          </Link>
        ) : null}
        <BotaoImprimir />
        <form action={excluirOs}>
          <input type="hidden" name="id" value={os.id} />
          <button className="btn-sec" type="submit">
            Excluir
          </button>
        </form>
      </div>

      <DocumentoPrint
        emitente={emitente}
        titulo="Ordem de serviço"
        numero={os.numero}
        data={os.dataAbertura}
        cliente={os.cliente}
        itens={os.itens}
        totais={[{ rotulo: "Total", valor: brl(os.total) }]}
        extras={[
          { rotulo: "Status", valor: os.status },
          { rotulo: "Previsão", valor: dataBR(os.dataPrevisao) },
          { rotulo: "Responsável", valor: os.responsavel ?? "-" },
          { rotulo: "Endereço da obra", valor: os.enderecoObra ?? "-" },
        ]}
        observacoes={[os.descricao, os.observacoes].filter(Boolean).join(" | ") || null}
      />
    </div>
  );
}
