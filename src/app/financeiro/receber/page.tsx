import Link from "next/link";
import {
  baixarContaReceber,
  estornarContaReceber,
  excluirContaReceber,
  salvarContaReceber,
} from "@/actions/financeiro";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { brl, dataBR, inputDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { FORMAS_PAGAMENTO } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function ContasReceberPage({
  searchParams,
}: {
  searchParams: { status?: string; editar?: string };
}) {
  const status = searchParams.status ?? "PENDENTE";
  const contas = await prisma.contaReceber.findMany({
    where: status ? { status } : {},
    orderBy: { vencimento: "asc" },
    include: { venda: true },
  });
  const editando = searchParams.editar
    ? await prisma.contaReceber.findUnique({ where: { id: Number(searchParams.editar) } })
    : null;

  const total = contas.reduce((acc, conta) => acc + conta.valor, 0);
  const hoje = new Date();

  return (
    <div>
      <PageHeader titulo="Contas a receber" descricao="Parcelas geradas pelas vendas e lançamentos manuais" />

      <form action={salvarContaReceber} className="card mb-4 grid gap-4 md:grid-cols-5">
        <input type="hidden" name="id" value={editando?.id ?? 0} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="descricao">
            Descrição
          </label>
          <input id="descricao" name="descricao" className="input" required defaultValue={editando?.descricao ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="clienteNome">
            Cliente
          </label>
          <input id="clienteNome" name="clienteNome" className="input" defaultValue={editando?.clienteNome ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="forma">
            Forma
          </label>
          <select id="forma" name="forma" className="input" defaultValue={editando?.forma ?? "PIX"}>
            {FORMAS_PAGAMENTO.map((forma) => (
              <option key={forma} value={forma}>
                {forma}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="valor">
            Valor
          </label>
          <input
            id="valor"
            name="valor"
            type="number"
            step="0.01"
            className="input"
            defaultValue={editando?.valor ?? 0}
          />
        </div>
        <div>
          <label className="label" htmlFor="vencimento">
            Vencimento
          </label>
          <input
            id="vencimento"
            name="vencimento"
            type="date"
            className="input"
            defaultValue={inputDate(editando?.vencimento ?? new Date())}
          />
        </div>
        <div className="md:col-span-3">
          <label className="label" htmlFor="observacoes">
            Observações
          </label>
          <input id="observacoes" name="observacoes" className="input" defaultValue={editando?.observacoes ?? ""} />
        </div>
        <div className="md:col-span-5 flex gap-2">
          <SubmitButton>{editando ? "Atualizar lançamento" : "Lançar conta a receber"}</SubmitButton>
          {editando ? (
            <Link href="/financeiro/receber" className="btn-sec">
              Cancelar edição
            </Link>
          ) : null}
        </div>
      </form>

      <div className="card">
        <form className="mb-4 flex items-end gap-2">
          <div>
            <label className="label" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" className="input" defaultValue={status}>
              <option value="">Todos</option>
              <option value="PENDENTE">PENDENTE</option>
              <option value="RECEBIDO">RECEBIDO</option>
              <option value="CANCELADO">CANCELADO</option>
            </select>
          </div>
          <button className="btn-sec" type="submit">
            Filtrar
          </button>
          <div className="ml-auto text-sm">
            Total listado: <span className="text-base font-semibold">{brl(total)}</span>
          </div>
        </form>

        <table className="tabela">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Cliente</th>
              <th>Venda</th>
              <th>Vencimento</th>
              <th>Status</th>
              <th className="text-right">Valor</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {contas.map((conta) => {
              const atrasada = conta.status === "PENDENTE" && conta.vencimento < hoje;
              return (
                <tr key={conta.id}>
                  <td>{conta.descricao}</td>
                  <td>{conta.clienteNome ?? "-"}</td>
                  <td>
                    {conta.venda ? (
                      <Link href={`/vendas/${conta.vendaId}`} className="underline">
                        {conta.venda.numero}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className={atrasada ? "font-medium text-red-600" : ""}>{dataBR(conta.vencimento)}</td>
                  <td>
                    <span className="badge">{conta.status}</span>
                  </td>
                  <td className="text-right">{brl(conta.valor)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {conta.status === "PENDENTE" ? (
                        <form action={baixarContaReceber}>
                          <input type="hidden" name="id" value={conta.id} />
                          <button className="btn-xs" type="submit">
                            Receber
                          </button>
                        </form>
                      ) : (
                        <form action={estornarContaReceber}>
                          <input type="hidden" name="id" value={conta.id} />
                          <button className="btn-xs" type="submit">
                            Estornar
                          </button>
                        </form>
                      )}
                      <Link href={`/financeiro/receber?editar=${conta.id}&status=${status}`} className="btn-xs">
                        Editar
                      </Link>
                      <form action={excluirContaReceber}>
                        <input type="hidden" name="id" value={conta.id} />
                        <button className="btn-xs" type="submit">
                          Excluir
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
            {contas.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  Nenhuma conta encontrada.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
