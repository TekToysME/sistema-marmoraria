import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { brl, dataBR } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { STATUS_ORCAMENTO } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function OrcamentosPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status ?? "";
  const orcamentos = await prisma.orcamento.findMany({
    where: status ? { status } : {},
    include: { cliente: true },
    orderBy: { id: "desc" },
  });

  return (
    <div>
      <PageHeader
        titulo="Orçamentos"
        descricao="Propostas enviadas aos clientes"
        acao={{ href: "/orcamentos/novo", label: "Novo orçamento" }}
      />

      <div className="card">
        <form className="mb-4 flex items-end gap-2">
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={status}>
              <option value="">Todos</option>
              {STATUS_ORCAMENTO.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button className="btn-sec" type="submit">
            Filtrar
          </button>
        </form>

        <table className="tabela">
          <thead>
            <tr>
              <th>Número</th>
              <th>Cliente</th>
              <th>Data</th>
              <th>Status</th>
              <th className="text-right">Total</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {orcamentos.map((orcamento) => (
              <tr key={orcamento.id}>
                <td>{orcamento.numero}</td>
                <td>{orcamento.cliente.nome}</td>
                <td>{dataBR(orcamento.data)}</td>
                <td>
                  <span className="badge">{orcamento.status}</span>
                </td>
                <td className="text-right">{brl(orcamento.total)}</td>
                <td className="text-right">
                  <Link href={`/orcamentos/${orcamento.id}`} className="btn-xs">
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
            {orcamentos.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500">
                  Nenhum orçamento encontrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
