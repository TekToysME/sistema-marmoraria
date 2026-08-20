import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { brl, dataBR } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { STATUS_OS } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function OsListaPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status ?? "";
  const ordens = await prisma.ordemServico.findMany({
    where: status ? { status } : {},
    include: { cliente: true },
    orderBy: { id: "desc" },
  });

  return (
    <div>
      <PageHeader
        titulo="Ordens de serviço"
        descricao="Produção, medição e instalação"
        acao={{ href: "/os/nova", label: "Nova OS" }}
      />

      <div className="card">
        <form className="mb-4 flex items-end gap-2">
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={status}>
              <option value="">Todos</option>
              {STATUS_OS.map((s) => (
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
              <th>Abertura</th>
              <th>Previsão</th>
              <th>Status</th>
              <th className="text-right">Total</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ordens.map((os) => (
              <tr key={os.id}>
                <td>{os.numero}</td>
                <td>{os.cliente.nome}</td>
                <td>{dataBR(os.dataAbertura)}</td>
                <td>{dataBR(os.dataPrevisao)}</td>
                <td>
                  <span className="badge">{os.status}</span>
                </td>
                <td className="text-right">{brl(os.total)}</td>
                <td className="text-right">
                  <Link href={`/os/${os.id}`} className="btn-xs">
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
            {ordens.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  Nenhuma ordem de serviço encontrada.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
