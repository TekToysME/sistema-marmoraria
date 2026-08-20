import { notFound } from "next/navigation";
import OsForm from "@/components/OsForm";
import PageHeader from "@/components/PageHeader";
import { inputDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditarOsPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [os, clientes, produtos] = await Promise.all([
    prisma.ordemServico.findUnique({ where: { id }, include: { itens: true } }),
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } }),
  ]);
  if (!os) notFound();

  return (
    <div>
      <PageHeader titulo={`Editar OS ${os.numero}`} />
      <OsForm
        clientes={clientes}
        produtos={produtos}
        inicial={{
          id: os.id,
          clienteId: os.clienteId,
          status: os.status,
          dataPrevisao: inputDate(os.dataPrevisao),
          responsavel: os.responsavel ?? "",
          enderecoObra: os.enderecoObra ?? "",
          descricao: os.descricao ?? "",
          observacoes: os.observacoes ?? "",
          itens: os.itens.map((item) => ({
            produtoId: item.produtoId,
            descricao: item.descricao,
            unidade: item.unidade,
            largura: 0,
            altura: 0,
            quantidade: item.quantidade,
            precoUnit: item.precoUnit,
            total: item.total,
          })),
        }}
      />
    </div>
  );
}
