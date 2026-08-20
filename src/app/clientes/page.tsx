import Link from "next/link";
import { excluirCliente, salvarCliente } from "@/actions/cadastros";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: { editar?: string; busca?: string };
}) {
  const busca = searchParams.busca?.trim() ?? "";
  const clientes = await prisma.cliente.findMany({
    where: {
      ativo: true,
      ...(busca ? { nome: { contains: busca } } : {}),
    },
    orderBy: { nome: "asc" },
  });
  const editando = searchParams.editar
    ? await prisma.cliente.findUnique({ where: { id: Number(searchParams.editar) } })
    : null;

  return (
    <div>
      <PageHeader titulo="Clientes" descricao="Cadastro de clientes da marmoraria" />

      <form action={salvarCliente} className="card mb-4 grid gap-4 md:grid-cols-4">
        <input type="hidden" name="id" value={editando?.id ?? 0} />
        <div className="md:col-span-2">
          <label className="label" htmlFor="nome">
            Nome / razão social
          </label>
          <input id="nome" name="nome" className="input" required defaultValue={editando?.nome ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="tipoPessoa">
            Tipo
          </label>
          <select id="tipoPessoa" name="tipoPessoa" className="input" defaultValue={editando?.tipoPessoa ?? "F"}>
            <option value="F">Pessoa física</option>
            <option value="J">Pessoa jurídica</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="documento">
            CPF / CNPJ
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
        <div>
          <label className="label" htmlFor="cep">
            CEP
          </label>
          <input id="cep" name="cep" className="input" defaultValue={editando?.cep ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="logradouro">
            Logradouro
          </label>
          <input id="logradouro" name="logradouro" className="input" defaultValue={editando?.logradouro ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="numero">
            Número
          </label>
          <input id="numero" name="numero" className="input" defaultValue={editando?.numero ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="bairro">
            Bairro
          </label>
          <input id="bairro" name="bairro" className="input" defaultValue={editando?.bairro ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="cidade">
            Cidade
          </label>
          <input id="cidade" name="cidade" className="input" defaultValue={editando?.cidade ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="uf">
            UF
          </label>
          <input id="uf" name="uf" className="input" defaultValue={editando?.uf ?? ""} />
        </div>
        <div className="md:col-span-3">
          <label className="label" htmlFor="observacoes">
            Observações
          </label>
          <input id="observacoes" name="observacoes" className="input" defaultValue={editando?.observacoes ?? ""} />
        </div>
        <div className="md:col-span-4 flex gap-2">
          <SubmitButton>{editando ? "Atualizar cliente" : "Cadastrar cliente"}</SubmitButton>
          {editando ? (
            <Link href="/clientes" className="btn-sec">
              Cancelar edição
            </Link>
          ) : null}
        </div>
      </form>

      <div className="card">
        <form className="mb-4 flex gap-2">
          <input name="busca" className="input max-w-xs" placeholder="Buscar por nome" defaultValue={busca} />
          <button className="btn-sec" type="submit">
            Buscar
          </button>
        </form>
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Documento</th>
              <th>Telefone</th>
              <th>Cidade</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr key={cliente.id}>
                <td>{cliente.nome}</td>
                <td>{cliente.documento ?? "-"}</td>
                <td>{cliente.telefone ?? "-"}</td>
                <td>{cliente.cidade ?? "-"}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/clientes?editar=${cliente.id}`} className="btn-xs">
                      Editar
                    </Link>
                    <form action={excluirCliente}>
                      <input type="hidden" name="id" value={cliente.id} />
                      <button className="btn-xs" type="submit">
                        Excluir
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {clientes.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  Nenhum cliente cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
