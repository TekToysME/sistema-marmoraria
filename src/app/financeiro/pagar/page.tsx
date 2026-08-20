import Link from "next/link";
import { baixarContaPagar, estornarContaPagar, excluirContaPagar, salvarContaPagar } from "@/actions/financeiro";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { brl, dataBR, inputDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ContasPagarPage({
  searchParams,
}: {
  searchParams: { status?: string; editar?: string };
}) {
  const status = searchParams.status ?? "PENDENTE";
  const [contas, fornecedores] = await Promise.all([
    prisma.contaPagar.findMany({
      where: status ? { status } : {},
      orderBy: { vencimento: "asc" },
      include: { fornecedor: true },
    }),
    prisma.fornecedor.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
  ]);
  const editando = searchParams.editar
    ? await prisma.contaPagar.findUnique({ where: { id: Number(searchParams.editar) } })
    : null;

  const total = contas.reduce((acc, conta) => acc + conta.valor, 0);
  const hoje = new Date();

  return (
    <div>
      <PageHeader titulo="Contas a pagar" descricao="Fornecedores, despesas fixas e custos de obra" />

      <form action={salvarContaPagar} className="card mb-4 grid gap-4 md:grid-cols-5">
        <input type="hidden" name="id" value={editando?.id ?? 0} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="descricao">
            Descrição
          </label>
          <input id="descricao" name="descricao" className="input" required defaultValue={editando?.descricao ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="fornecedorId">
            Fornecedor
          </label>
          <select
            id="fornecedorId"
            name="fornecedorId"
            className="input"
            defaultValue={editando?.fornecedorId ?? 0}
          >
            <option value={0}>Sem fornecedor</option>
            {fornecedores.map((fornecedor) => (
              <option key={fornecedor.id} value={fornecedor.id}>
                {fornecedor.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="categoria">
            Categoria
          </label>
          <input
            id="categoria"
            name="categoria"
            className="input"
            placeholder="Matéria-prima, energia, salários..."
            defaultValue={editando?.categoria ?? ""}
          />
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
          <SubmitButton>{editando ? "Atualizar conta" : "Lançar conta a pagar"}</SubmitButton>
          {editando ? (
            <Link href="/financeiro/pagar" className="btn-sec">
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
              <option value="PAGO">PAGO</option>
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
              <th>Fornecedor</th>
              <th>Categoria</th>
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
                  <td>{conta.fornecedor?.nome ?? "-"}</td>
                  <td>{conta.categoria ?? "-"}</td>
                  <td className={atrasada ? "font-medium text-red-600" : ""}>{dataBR(conta.vencimento)}</td>
                  <td>
                    <span className="badge">{conta.status}</span>
                  </td>
                  <td className="text-right">{brl(conta.valor)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {conta.status === "PENDENTE" ? (
                        <form action={baixarContaPagar}>
                          <input type="hidden" name="id" value={conta.id} />
                          <button className="btn-xs" type="submit">
                            Pagar
                          </button>
                        </form>
                      ) : (
                        <form action={estornarContaPagar}>
                          <input type="hidden" name="id" value={conta.id} />
                          <button className="btn-xs" type="submit">
                            Estornar
                          </button>
                        </form>
                      )}
                      <Link href={`/financeiro/pagar?editar=${conta.id}&status=${status}`} className="btn-xs">
                        Editar
                      </Link>
                      <form action={excluirContaPagar}>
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
