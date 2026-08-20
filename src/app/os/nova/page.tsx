import Link from "next/link";
import OsForm from "@/components/OsForm";
import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NovaOsPage() {
  const [clientes, produtos] = await Promise.all([
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } }),
  ]);

  if (clientes.length === 0) {
    return (
      <div>
        <PageHeader titulo="Nova ordem de serviço" />
        <div className="card">
          Cadastre um cliente antes de abrir uma OS.{" "}
          <Link href="/clientes" className="underline">
            Ir para clientes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader titulo="Nova ordem de serviço" descricao="Controle de produção e instalação" />
      <OsForm clientes={clientes} produtos={produtos} />
    </div>
  );
}
