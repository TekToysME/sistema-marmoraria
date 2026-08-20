"use client";

import { useState, useTransition } from "react";
import { registrarVenda, type PagamentoPayload } from "@/actions/vendas";
import ItensEditor, { itemVazio, type ProdutoOpcao } from "@/components/ItensEditor";
import type { ClienteOpcao } from "@/components/OrcamentoForm";
import { brl } from "@/lib/format";
import { FORMAS_PAGAMENTO, type ItemDocumento } from "@/lib/tipos";

function hoje(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function VendaForm({
  clientes,
  produtos,
  orcamento,
}: {
  clientes: ClienteOpcao[];
  produtos: ProdutoOpcao[];
  orcamento?: { id: number; numero: string; clienteId: number; desconto: number; itens: ItemDocumento[] };
}) {
  const [clienteId, setClienteId] = useState<number>(orcamento?.clienteId ?? 0);
  const [desconto, setDesconto] = useState(orcamento?.desconto ?? 0);
  const [acrescimo, setAcrescimo] = useState(0);
  const [observacoes, setObservacoes] = useState("");
  const [gerarOs, setGerarOs] = useState(true);
  const [itens, setItens] = useState<ItemDocumento[]>(orcamento?.itens ?? [itemVazio()]);
  const [pagamentos, setPagamentos] = useState<PagamentoPayload[]>([
    { forma: "PIX", parcelas: 1, valor: 0, primeiroVenc: hoje() },
  ]);
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();

  const subtotal = itens.reduce((acc, item) => acc + (item.total || 0), 0);
  const total = Number((subtotal - desconto + acrescimo).toFixed(2));
  const totalPagamentos = Number(pagamentos.reduce((acc, p) => acc + (p.valor || 0), 0).toFixed(2));
  const restante = Number((total - totalPagamentos).toFixed(2));

  function atualizarPagamento(indice: number, mudanca: Partial<PagamentoPayload>) {
    setPagamentos(pagamentos.map((p, i) => (i === indice ? { ...p, ...mudanca } : p)));
  }

  function enviar() {
    setErro("");
    startTransition(async () => {
      const resposta = await registrarVenda({
        clienteId,
        orcamentoId: orcamento?.id ?? null,
        desconto,
        acrescimo,
        observacoes,
        itens,
        pagamentos,
        gerarOs,
      });
      if (resposta?.erro) setErro(resposta.erro);
    });
  }

  return (
    <div className="space-y-4">
      {erro ? <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{erro}</div> : null}
      {orcamento ? (
        <div className="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          Venda gerada a partir do orçamento {orcamento.numero}.
        </div>
      ) : null}

      <div className="card grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="label" htmlFor="cliente">
            Cliente
          </label>
          <select
            id="cliente"
            className="input"
            value={clienteId}
            onChange={(e) => setClienteId(Number(e.target.value))}
          >
            <option value={0}>Selecione...</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm" htmlFor="gerarOs">
          <input
            id="gerarOs"
            type="checkbox"
            checked={gerarOs}
            onChange={(e) => setGerarOs(e.target.checked)}
          />
          Gerar ordem de serviço
        </label>
      </div>

      <ItensEditor produtos={produtos} itens={itens} onChange={setItens} />

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Pagamento</h2>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-sec"
              onClick={() =>
                atualizarPagamento(pagamentos.length - 1, {
                  valor: Number((pagamentos[pagamentos.length - 1].valor + restante).toFixed(2)),
                })
              }
            >
              Lançar restante
            </button>
            <button
              type="button"
              className="btn-sec"
              onClick={() =>
                setPagamentos([
                  ...pagamentos,
                  { forma: "DINHEIRO", parcelas: 1, valor: 0, primeiroVenc: hoje() },
                ])
              }
            >
              Adicionar forma
            </button>
          </div>
        </div>

        <table className="tabela">
          <thead>
            <tr>
              <th className="w-48">Forma</th>
              <th className="w-24">Parcelas</th>
              <th className="w-32">Valor</th>
              <th className="w-40">1º vencimento</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {pagamentos.map((pagamento, indice) => (
              <tr key={indice}>
                <td>
                  <select
                    className="input"
                    value={pagamento.forma}
                    onChange={(e) => atualizarPagamento(indice, { forma: e.target.value })}
                    aria-label="Forma de pagamento"
                  >
                    {FORMAS_PAGAMENTO.map((forma) => (
                      <option key={forma} value={forma}>
                        {forma}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    min={1}
                    className="input"
                    value={pagamento.parcelas}
                    onChange={(e) => atualizarPagamento(indice, { parcelas: Number(e.target.value) })}
                    aria-label="Parcelas"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={pagamento.valor}
                    onChange={(e) => atualizarPagamento(indice, { valor: Number(e.target.value) })}
                    aria-label="Valor do pagamento"
                  />
                </td>
                <td>
                  <input
                    type="date"
                    className="input"
                    value={pagamento.primeiroVenc}
                    onChange={(e) => atualizarPagamento(indice, { primeiroVenc: e.target.value })}
                    aria-label="Primeiro vencimento"
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="btn-xs"
                    onClick={() => setPagamentos(pagamentos.filter((_, i) => i !== indice))}
                    aria-label="Remover pagamento"
                  >
                    x
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card grid gap-4 md:grid-cols-4">
        <div>
          <label className="label" htmlFor="desconto">
            Desconto (R$)
          </label>
          <input
            id="desconto"
            type="number"
            step="0.01"
            className="input"
            value={desconto}
            onChange={(e) => setDesconto(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label" htmlFor="acrescimo">
            Acréscimo (R$)
          </label>
          <input
            id="acrescimo"
            type="number"
            step="0.01"
            className="input"
            value={acrescimo}
            onChange={(e) => setAcrescimo(Number(e.target.value))}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="obs">
            Observações
          </label>
          <input id="obs" className="input" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
        </div>

        <div className="md:col-span-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <div className="text-sm text-slate-600">
            Subtotal {brl(subtotal)} &middot; Pagamentos {brl(totalPagamentos)} &middot;{" "}
            <span className={restante === 0 ? "text-emerald-700" : "text-red-600"}>Restante {brl(restante)}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xl font-semibold">Total {brl(total)}</div>
            <button type="button" className="btn" onClick={enviar} disabled={pendente}>
              {pendente ? "Registrando..." : "Finalizar venda"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
