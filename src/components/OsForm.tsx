"use client";

import { useState, useTransition } from "react";
import { salvarOs, type OsPayload } from "@/actions/os";
import ItensEditor, { itemVazio, type ProdutoOpcao } from "@/components/ItensEditor";
import type { ClienteOpcao } from "@/components/OrcamentoForm";
import { brl } from "@/lib/format";
import { STATUS_OS, type ItemDocumento } from "@/lib/tipos";

export default function OsForm({
  clientes,
  produtos,
  inicial,
}: {
  clientes: ClienteOpcao[];
  produtos: ProdutoOpcao[];
  inicial?: OsPayload;
}) {
  const [clienteId, setClienteId] = useState<number>(inicial?.clienteId ?? 0);
  const [status, setStatus] = useState(inicial?.status ?? "ABERTA");
  const [dataPrevisao, setDataPrevisao] = useState(inicial?.dataPrevisao ?? "");
  const [responsavel, setResponsavel] = useState(inicial?.responsavel ?? "");
  const [enderecoObra, setEnderecoObra] = useState(inicial?.enderecoObra ?? "");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [observacoes, setObservacoes] = useState(inicial?.observacoes ?? "");
  const [itens, setItens] = useState<ItemDocumento[]>(inicial?.itens ?? [itemVazio()]);
  const [erro, setErro] = useState("");
  const [pendente, startTransition] = useTransition();

  const total = itens.reduce((acc, item) => acc + (item.total || 0), 0);

  function enviar() {
    setErro("");
    startTransition(async () => {
      const resposta = await salvarOs({
        id: inicial?.id,
        clienteId,
        status,
        dataPrevisao,
        responsavel,
        enderecoObra,
        descricao,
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
            {STATUS_OS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="previsao">
            Previsão de entrega
          </label>
          <input
            id="previsao"
            type="date"
            className="input"
            value={dataPrevisao}
            onChange={(e) => setDataPrevisao(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="responsavel">
            Responsável
          </label>
          <input
            id="responsavel"
            className="input"
            value={responsavel}
            onChange={(e) => setResponsavel(e.target.value)}
          />
        </div>
        <div className="md:col-span-3">
          <label className="label" htmlFor="endereco">
            Endereço da obra
          </label>
          <input
            id="endereco"
            className="input"
            value={enderecoObra}
            onChange={(e) => setEnderecoObra(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="descricao">
            Descrição do serviço
          </label>
          <textarea
            id="descricao"
            className="input"
            rows={2}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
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
      </div>

      <ItensEditor produtos={produtos} itens={itens} onChange={setItens} />

      <div className="card flex items-center justify-between">
        <div className="text-lg font-semibold">Total {brl(total)}</div>
        <button type="button" className="btn" onClick={enviar} disabled={pendente}>
          {pendente ? "Salvando..." : "Salvar ordem de serviço"}
        </button>
      </div>
    </div>
  );
}
