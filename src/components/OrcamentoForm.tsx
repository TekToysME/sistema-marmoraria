"use client";

import { useState, useTransition } from "react";
import { salvarOrcamento, type OrcamentoPayload } from "@/actions/orcamentos";
import ItensEditor, { itemVazio, type ProdutoOpcao } from "@/components/ItensEditor";
import { brl } from "@/lib/format";
import { STATUS_ORCAMENTO, type ItemDocumento } from "@/lib/tipos";

export type ClienteOpcao = { id: number; nome: string };

export default function OrcamentoForm({
  clientes,
  produtos,
  inicial,
}: {
  clientes: ClienteOpcao[];
  produtos: ProdutoOpcao[];
  inicial?: OrcamentoPayload;
}) {
  const [clienteId, setClienteId] = useState<number>(inicial?.clienteId ?? 0);
  const [status, setStatus] = useState(inicial?.status ?? "RASCUNHO");
  const [validadeDias, setValidadeDias] = useState(inicial?.validadeDias ?? 15);
  const [desconto, setDesconto] = useState(inicial?.desconto ?? 0);
  const [observacoes, setObservacoes] = useState(inicial?.observacoes ?? "");
  const [itens, setItens] = useState<ItemDocumento[]>(inicial?.itens ?? [itemVazio()]);
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();

  const subtotal = itens.reduce((acc, item) => acc + (item.total || 0), 0);
  const total = subtotal - desconto;

  function enviar() {
    setErro("");
    startTransition(async () => {
      const resposta = await salvarOrcamento({
        id: inicial?.id,
        clienteId,
        status,
        validadeDias,
        desconto,
        observacoes,
        itens,
      });
      if (resposta?.erro) setErro(resposta.erro);
    });
  }

  return (
    <div className="space-y-4">
      {erro ? <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{erro}</div> : null}

      <div className="card grid gap-4 md:grid-cols-4">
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
        <div>
          <label className="label" htmlFor="status">
            Status
          </label>
          <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_ORCAMENTO.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="validade">
            Validade (dias)
          </label>
          <input
            id="validade"
            type="number"
            className="input"
            value={validadeDias}
            onChange={(e) => setValidadeDias(Number(e.target.value))}
          />
        </div>
      </div>

      <ItensEditor produtos={produtos} itens={itens} onChange={setItens} />

      <div className="card grid gap-4 md:grid-cols-3">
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
        <div className="md:col-span-2">
          <label className="label" htmlFor="obs">
            Observações
          </label>
          <textarea
            id="obs"
            className="input"
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
          />
        </div>
        <div className="md:col-span-3 flex items-center justify-between border-t border-slate-200 pt-4">
          <div className="text-sm text-slate-600">
            Subtotal {brl(subtotal)} &middot; Desconto {brl(desconto)}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-lg font-semibold">Total {brl(total)}</div>
            <button type="button" className="btn" onClick={enviar} disabled={pendente}>
              {pendente ? "Salvando..." : "Salvar orçamento"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
