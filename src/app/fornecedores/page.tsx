import Link from "next/link";
import { excluirFornecedor, salvarFornecedor } from "@/actions/cadastros";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FornecedoresPage({ searchParams }: { searchParams: { editar?: string } }) {
  const fornecedores = await prisma.fornecedor.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } });
  const editando = searchParams.editar
    ? await prisma.fornecedor.findUnique({ where: { id: Number(searchParams.editar) } })
    : null;

  return (
    <div>
      <PageHeader titulo="Fornecedores" descricao="Usados nas contas a pagar" />

      <form action={salvarFornecedor} className="card mb-4 grid gap-4 md:grid-cols-4">
        <input type="hidden" name="id" value={editando?.id ?? 0} />
        <div>
          <label className="label" htmlFor="nome">
            Nome
          </label>
          <input id="nome" name="nome" className="input" required defaultValue={editando?.nome ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="documento">
            CNPJ / CPF
          </label>
          <input id="documento" name="documento" className="input" defaultValue={editando?.documento ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="telefone">
            Telefone
          </label>
          <input id="telefone" name="telefone" className="input" defaultValue={editando?.telefone ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="email">
            E-mail
          </label>
          <input id="email" name="email" className="input" defaultValue={editando?.email ?? ""} />
        </div>
        <div className="md:col-span-3">
          <label className="label" htmlFor="observacoes">
            Observações
          </label>
          <input id="observacoes" name="observacoes" className="input" defaultValue={editando?.observacoes ?? ""} />
        </div>
        <div className="md:col-span-4 flex gap-2">
          <SubmitButton>{editando ? "Atualizar fornecedor" : "Cadastrar fornecedor"}</SubmitButton>
          {editando ? (
            <Link href="/fornecedores" className="btn-sec">
              Cancelar edição
            </Link>
          ) : null}
        </div>
      </form>

      <div className="card">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Documento</th>
              <th>Telefone</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {fornecedores.map((fornecedor) => (
              <tr key={fornecedor.id}>
                <td>{fornecedor.nome}</td>
                <td>{fornecedor.documento ?? "-"}</td>
                <td>{fornecedor.telefone ?? "-"}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/fornecedores?editar=${fornecedor.id}`} className="btn-xs">
                      Editar
                    </Link>
                    <form action={excluirFornecedor}>
                      <input type="hidden" name="id" value={fornecedor.id} />
                      <button className="btn-xs" type="submit">
                        Excluir
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {fornecedores.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-500">
                  Nenhum fornecedor cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
