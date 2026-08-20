import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { brl, dataBR, inputDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { STATUS_VENDA } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function VendasPage({
  searchParams,
}: {
  searchParams: { status?: string; de?: string; ate?: string; cliente?: string };
}) {
  const { status = "", de = "", ate = "", cliente = "" } = searchParams;

  const vendas = await prisma.venda.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(cliente ? { cliente: { nome: { contains: cliente } } } : {}),
      ...(de || ate
        ? {
            data: {
              ...(de ? { gte: new Date(`${de}T00:00:00.000Z`) } : {}),
              ...(ate ? { lte: new Date(`${ate}T23:59:59.999Z`) } : {}),
            },
          }
        : {}),
    },
    include: { cliente: true, pagamentos: true, contasReceber: true },
    orderBy: { id: "desc" },
  });

  const totalPeriodo = vendas
    .filter((venda) => venda.status !== "CANCELADA")
    .reduce((acc, venda) => acc + venda.total, 0);
  const recebido = vendas
    .flatMap((venda) => venda.contasReceber)
    .filter((conta) => conta.status === "RECEBIDO")
    .reduce((acc, conta) => acc + conta.valor, 0);
  const aReceber = vendas
    .flatMap((venda) => venda.contasReceber)
    .filter((conta) => conta.status === "PENDENTE")
    .reduce((acc, conta) => acc + conta.valor, 0);

  return (
    <div>
      <PageHeader
        titulo="Gerenciador de vendas"
        descricao="Consulte, filtre e acompanhe o recebimento das vendas"
        acao={{ href: "/vendas/nova", label: "Nova venda" }}
      />

      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Total no filtro</div>
          <div className="text-2xl font-semibold">{brl(totalPeriodo)}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase text-slate-500">Recebido</div>
          <div className="text-2xl font-semibold text-emerald-700">{brl(recebido)}</div>
        </div>
        <div className="card">
          <div className="text-xs uppercase text-slate-500">A receber</div>
          <div className="text-2xl font-semibold text-amber-600">{brl(aReceber)}</div>
        </div>
      </div>

      <div className="card">
        <form className="mb-4 flex flex-wrap items-end gap-2">
          <div>
            <label className="label" htmlFor="cliente">
              Cliente
            </label>
            <input id="cliente" name="cliente" className="input" defaultValue={cliente} />
          </div>
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={status}>
              <option value="">Todos</option>
              {STATUS_VENDA.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="de">
              De
            </label>
            <input id="de" name="de" type="date" className="input" defaultValue={de || inputDate(undefined)} />
          </div>
          <div>
            <label className="label" htmlFor="ate">
              Até
            </label>
            <input id="ate" name="ate" type="date" className="input" defaultValue={ate} />
          </div>
          <button className="btn-sec" type="submit">
            Filtrar
          </button>
          <Link className="btn-xs" href="/vendas">
            Limpar
          </Link>
        </form>

        <table className="tabela">
          <thead>
            <tr>
              <th>Número</th>
              <th>Cliente</th>
              <th>Data</th>
              <th>Pagamento</th>
              <th>Status</th>
              <th className="text-right">Total</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {vendas.map((venda) => (
              <tr key={venda.id}>
                <td>{venda.numero}</td>
                <td>{venda.cliente.nome}</td>
                <td>{dataBR(venda.data)}</td>
                <td className="text-xs">
                  {venda.pagamentos.map((p) => `${p.forma} ${p.parcelas}x`).join(", ") || "-"}
                </td>
                <td>
                  <span className="badge">{venda.status}</span>
                </td>
                <td className="text-right">{brl(venda.total)}</td>
                <td className="text-right">
                  <Link href={`/vendas/${venda.id}`} className="btn-xs">
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
            {vendas.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  Nenhuma venda encontrada.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
