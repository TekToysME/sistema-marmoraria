import { brl, dataBR } from "@/lib/format";

type Emitente = {
  razaoSocial: string;
  nomeFantasia: string | null;
  cnpj: string | null;
  telefone: string | null;
  email: string | null;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
} | null;

type LinhaItem = {
  id: number;
  descricao: string;
  unidade: string;
  quantidade: number;
  precoUnit: number;
  total: number;
};

export default function DocumentoPrint({
  emitente,
  titulo,
  numero,
  data,
  cliente,
  itens,
  totais,
  observacoes,
  extras,
}: {
  emitente: Emitente;
  titulo: string;
  numero: string;
  data: Date;
  cliente: { nome: string; documento: string | null; telefone: string | null; cidade: string | null };
  itens: LinhaItem[];
  totais: { rotulo: string; valor: string }[];
  observacoes?: string | null;
  extras?: { rotulo: string; valor: string }[];
}) {
  const endereco = [emitente?.logradouro, emitente?.numero, emitente?.bairro, emitente?.cidade, emitente?.uf]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="card">
      <div className="flex items-start justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="text-lg font-semibold text-slate-900">
            {emitente?.nomeFantasia || emitente?.razaoSocial || "Configure o emitente"}
          </div>
          <div className="text-xs text-slate-500">
            {emitente?.cnpj ? `CNPJ ${emitente.cnpj}` : ""} {endereco ? ` - ${endereco}` : ""}
          </div>
          <div className="text-xs text-slate-500">
            {[emitente?.telefone, emitente?.email].filter(Boolean).join(" - ")}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold uppercase text-slate-700">{titulo}</div>
          <div className="text-lg font-bold">{numero}</div>
          <div className="text-xs text-slate-500">{dataBR(data)}</div>
        </div>
      </div>

      <div className="grid gap-2 border-b border-slate-200 py-4 text-sm md:grid-cols-4">
        <div>
          <div className="label">Cliente</div>
          {cliente.nome}
        </div>
        <div>
          <div className="label">Documento</div>
          {cliente.documento ?? "-"}
        </div>
        <div>
          <div className="label">Telefone</div>
          {cliente.telefone ?? "-"}
        </div>
        <div>
          <div className="label">Cidade</div>
          {cliente.cidade ?? "-"}
        </div>
        {extras?.map((extra) => (
          <div key={extra.rotulo}>
            <div className="label">{extra.rotulo}</div>
            {extra.valor}
          </div>
        ))}
      </div>

      <table className="tabela mt-4">
        <thead>
          <tr>
            <th>Descrição</th>
            <th className="w-16">Un.</th>
            <th className="w-24 text-right">Qtd.</th>
            <th className="w-32 text-right">Preço unit.</th>
            <th className="w-32 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.id}>
              <td>{item.descricao}</td>
              <td>{item.unidade}</td>
              <td className="text-right">{item.quantidade}</td>
              <td className="text-right">{brl(item.precoUnit)}</td>
              <td className="text-right">{brl(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        {totais.map((total) => (
          <div key={total.rotulo} className="flex w-64 justify-between">
            <span className="text-slate-500">{total.rotulo}</span>
            <span className="font-medium">{total.valor}</span>
          </div>
        ))}
      </div>

      {observacoes ? (
        <div className="mt-4 border-t border-slate-200 pt-3 text-sm">
          <div className="label">Observações</div>
          {observacoes}
        </div>
      ) : null}
    </div>
  );
}
