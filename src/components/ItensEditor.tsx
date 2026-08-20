"use client";

import { brl } from "@/lib/format";
import { totalItem, UNIDADES, type ItemDocumento } from "@/lib/tipos";

export type ProdutoOpcao = {
  id: number;
  descricao: string;
  unidade: string;
  precoVenda: number;
  tipo: string;
};

export function itemVazio(): ItemDocumento {
  return {
    produtoId: null,
    descricao: "",
    unidade: "M2",
    largura: 0,
    altura: 0,
    quantidade: 1,
    precoUnit: 0,
    total: 0,
  };
}

export default function ItensEditor({
  produtos,
  itens,
  onChange,
}: {
  produtos: ProdutoOpcao[];
  itens: ItemDocumento[];
  onChange: (itens: ItemDocumento[]) => void;
}) {
  function atualizar(indice: number, mudanca: Partial<ItemDocumento>) {
    const novos = itens.map((item, i) => {
      if (i !== indice) return item;
      const atualizado = { ...item, ...mudanca };
      return { ...atualizado, total: totalItem(atualizado) };
    });
    onChange(novos);
  }

  function selecionarProduto(indice: number, produtoId: number) {
    const produto = produtos.find((p) => p.id === produtoId);
    if (!produto) {
      atualizar(indice, { produtoId: null });
      return;
    }
    atualizar(indice, {
      produtoId: produto.id,
      descricao: produto.descricao,
      unidade: produto.unidade,
      precoUnit: produto.precoVenda,
    });
  }

  const total = itens.reduce((acc, item) => acc + (item.total || 0), 0);

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Itens</h2>
        <button type="button" className="btn-sec" onClick={() => onChange([...itens, itemVazio()])}>
          Adicionar item
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="tabela min-w-[900px]">
          <thead>
            <tr>
              <th className="w-56">Produto / serviço</th>
              <th>Descrição</th>
              <th className="w-20">Un.</th>
              <th className="w-24">Largura (m)</th>
              <th className="w-24">Altura (m)</th>
              <th className="w-20">Qtd.</th>
              <th className="w-28">Preço unit.</th>
              <th className="w-28">Total</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item, indice) => (
              <tr key={indice}>
                <td>
                  <select
                    className="input"
                    value={item.produtoId ?? ""}
                    onChange={(e) => selecionarProduto(indice, Number(e.target.value))}
                    aria-label="Produto"
                  >
                    <option value="">Item avulso</option>
                    {produtos.map((produto) => (
                      <option key={produto.id} value={produto.id}>
                        {produto.descricao}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    className="input"
                    value={item.descricao}
                    placeholder="Ex.: Bancada em granito preto"
                    onChange={(e) => atualizar(indice, { descricao: e.target.value })}
                    aria-label="Descrição do item"
                  />
                </td>
                <td>
                  <select
                    className="input"
                    value={item.unidade}
                    onChange={(e) => atualizar(indice, { unidade: e.target.value })}
                    aria-label="Unidade"
                  >
                    {UNIDADES.map((unidade) => (
                      <option key={unidade} value={unidade}>
                        {unidade}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    disabled={item.unidade !== "M2"}
                    value={item.largura}
                    onChange={(e) => atualizar(indice, { largura: Number(e.target.value) })}
                    aria-label="Largura"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    disabled={item.unidade !== "M2"}
                    value={item.altura}
                    onChange={(e) => atualizar(indice, { altura: Number(e.target.value) })}
                    aria-label="Altura"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={item.quantidade}
                    onChange={(e) => atualizar(indice, { quantidade: Number(e.target.value) })}
                    aria-label="Quantidade"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={item.precoUnit}
                    onChange={(e) => atualizar(indice, { precoUnit: Number(e.target.value) })}
                    aria-label="Preço unitário"
                  />
                </td>
                <td className="font-medium">{brl(item.total)}</td>
                <td>
                  <button
                    type="button"
                    className="btn-xs"
                    onClick={() => onChange(itens.filter((_, i) => i !== indice))}
                    aria-label="Remover item"
                  >
                    x
                  </button>
                </td>
              </tr>
            ))}
            {itens.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-6 text-center text-slate-500">
                  Nenhum item adicionado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-3 text-right text-sm">
        Subtotal dos itens: <span className="text-base font-semibold">{brl(total)}</span>
      </div>
    </div>
  );
}
