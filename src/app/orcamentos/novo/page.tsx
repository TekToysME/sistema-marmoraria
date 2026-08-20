import Link from "next/link";
import OrcamentoForm from "@/components/OrcamentoForm";
import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NovoOrcamentoPage() {
  const [clientes, produtos] = await Promise.all([
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } }),
  ]);

  if (clientes.length === 0) {
    return (
      <div>
        <PageHeader titulo="Novo orçamento" />
        <div className="card">
          Cadastre um cliente antes de criar orçamentos.{" "}
          <Link href="/clientes" className="underline">
            Ir para clientes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader titulo="Novo orçamento" descricao="Monte a proposta com medidas em m² ou quantidade" />
      <OrcamentoForm clientes={clientes} produtos={produtos} />
    </div>
  );
}
