import { notFound } from "next/navigation";
import OrcamentoForm from "@/components/OrcamentoForm";
import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditarOrcamentoPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [orcamento, clientes, produtos] = await Promise.all([
    prisma.orcamento.findUnique({ where: { id }, include: { itens: true } }),
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } }),
  ]);
  if (!orcamento) notFound();

  return (
    <div>
      <PageHeader titulo={`Editar orçamento ${orcamento.numero}`} />
      <OrcamentoForm
        clientes={clientes}
        produtos={produtos}
        inicial={{
          id: orcamento.id,
          clienteId: orcamento.clienteId,
          status: orcamento.status,
          validadeDias: orcamento.validadeDias,
          desconto: orcamento.desconto,
          observacoes: orcamento.observacoes ?? "",
          itens: orcamento.itens.map((item) => ({
            produtoId: item.produtoId,
            descricao: item.descricao,
            unidade: item.unidade,
            largura: item.largura,
            altura: item.altura,
            quantidade: item.quantidade,
            precoUnit: item.precoUnit,
            total: item.total,
          })),
        }}
      />
    </div>
  );
}
