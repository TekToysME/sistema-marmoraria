import { salvarEmitente } from "@/actions/cadastros";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const campos: { nome: string; label: string; span?: string }[] = [
  { nome: "razaoSocial", label: "Razão social", span: "md:col-span-2" },
  { nome: "nomeFantasia", label: "Nome fantasia", span: "md:col-span-2" },
  { nome: "cnpj", label: "CNPJ" },
  { nome: "inscEstadual", label: "Inscrição estadual" },
  { nome: "inscMunicipal", label: "Inscrição municipal" },
  { nome: "regimeTributario", label: "Regime tributário" },
  { nome: "telefone", label: "Telefone" },
  { nome: "email", label: "E-mail" },
  { nome: "site", label: "Site" },
  { nome: "logoUrl", label: "URL do logotipo" },
  { nome: "cep", label: "CEP" },
  { nome: "logradouro", label: "Logradouro", span: "md:col-span-2" },
  { nome: "numero", label: "Número" },
  { nome: "complemento", label: "Complemento" },
  { nome: "bairro", label: "Bairro" },
  { nome: "cidade", label: "Cidade" },
  { nome: "uf", label: "UF" },
];

export default async function EmitentePage() {
  const emitente = await prisma.emitente.findUnique({ where: { id: 1 } });
  const valores = emitente as unknown as Record<string, string | null> | null;

  return (
    <div>
      <PageHeader titulo="Emitente" descricao="Dados da empresa usados em orçamentos, OS e vendas" />
      <form action={salvarEmitente} className="card grid gap-4 md:grid-cols-4">
        {campos.map((campo) => (
          <div key={campo.nome} className={campo.span ?? ""}>
            <label className="label" htmlFor={campo.nome}>
              {campo.label}
            </label>
            <input
              id={campo.nome}
              name={campo.nome}
              className="input"
              defaultValue={valores?.[campo.nome] ?? ""}
              required={campo.nome === "razaoSocial"}
            />
          </div>
        ))}
        <div className="md:col-span-4">
          <label className="label" htmlFor="observacoes">
            Observações padrão
          </label>
          <textarea
            id="observacoes"
            name="observacoes"
            rows={3}
            className="input"
            defaultValue={emitente?.observacoes ?? ""}
          />
        </div>
        <div className="md:col-span-4">
          <SubmitButton>Salvar emitente</SubmitButton>
        </div>
      </form>
    </div>
  );
}
