import Link from "next/link";
import { excluirProduto, salvarProduto } from "@/actions/cadastros";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { brl } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { UNIDADES } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function ProdutosPage({ searchParams }: { searchParams: { editar?: string } }) {
  const produtos = await prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } });
  const editando = searchParams.editar
    ? await prisma.produto.findUnique({ where: { id: Number(searchParams.editar) } })
    : null;

  return (
    <div>
      <PageHeader titulo="Produtos e serviços" descricao="Chapas, materiais e serviços de instalação" />

      <form action={salvarProduto} className="card mb-4 grid gap-4 md:grid-cols-4">
        <input type="hidden" name="id" value={editando?.id ?? 0} />
        <div>
          <label className="label" htmlFor="codigo">
            Código
          </label>
          <input id="codigo" name="codigo" className="input" defaultValue={editando?.codigo ?? ""} />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="descricao">
            Descrição
          </label>
          <input id="descricao" name="descricao" className="input" required defaultValue={editando?.descricao ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="tipo">
            Tipo
          </label>
          <select id="tipo" name="tipo" className="input" defaultValue={editando?.tipo ?? "PRODUTO"}>
            <option value="PRODUTO">Produto</option>
            <option value="SERVICO">Serviço</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="unidade">
            Unidade
          </label>
          <select id="unidade" name="unidade" className="input" defaultValue={editando?.unidade ?? "M2"}>
            {UNIDADES.map((unidade) => (
              <option key={unidade} value={unidade}>
                {unidade}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="precoVenda">
            Preço de venda
          </label>
          <input
            id="precoVenda"
            name="precoVenda"
            type="number"
            step="0.01"
            className="input"
            defaultValue={editando?.precoVenda ?? 0}
          />
        </div>
        <div>
          <label className="label" htmlFor="precoCusto">
            Preço de custo
          </label>
          <input
            id="precoCusto"
            name="precoCusto"
            type="number"
            step="0.01"
            className="input"
            defaultValue={editando?.precoCusto ?? 0}
          />
        </div>
        <div>
          <label className="label" htmlFor="estoque">
            Estoque
          </label>
          <input
            id="estoque"
            name="estoque"
            type="number"
            step="0.01"
            className="input"
            defaultValue={editando?.estoque ?? 0}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="material">
            Material
          </label>
          <input
            id="material"
            name="material"
            className="input"
            placeholder="Granito, mármore, quartzo..."
            defaultValue={editando?.material ?? ""}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="observacoes">
            Observações
          </label>
          <input id="observacoes" name="observacoes" className="input" defaultValue={editando?.observacoes ?? ""} />
        </div>
        <div className="md:col-span-4 flex gap-2">
          <SubmitButton>{editando ? "Atualizar item" : "Cadastrar item"}</SubmitButton>
          {editando ? (
            <Link href="/produtos" className="btn-sec">
              Cancelar edição
            </Link>
          ) : null}
        </div>
      </form>

      <div className="card">
        <table className="tabela">
          <thead>
            <tr>
              <th>Código</th>
              <th>Descrição</th>
              <th>Tipo</th>
              <th>Un.</th>
              <th className="text-right">Venda</th>
              <th className="text-right">Estoque</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((produto) => (
              <tr key={produto.id}>
                <td>{produto.codigo ?? "-"}</td>
                <td>{produto.descricao}</td>
                <td>
                  <span className="badge">{produto.tipo}</span>
                </td>
                <td>{produto.unidade}</td>
                <td className="text-right">{brl(produto.precoVenda)}</td>
                <td className="text-right">{produto.tipo === "SERVICO" ? "-" : produto.estoque}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/produtos?editar=${produto.id}`} className="btn-xs">
                      Editar
                    </Link>
                    <form action={excluirProduto}>
                      <input type="hidden" name="id" value={produto.id} />
                      <button className="btn-xs" type="submit">
                        Excluir
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {produtos.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  Nenhum produto ou serviço cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
